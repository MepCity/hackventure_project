"""Güvenilen yerel ağ için tek oturumlu, geçici jüri sunucusu."""
import argparse
import ipaddress
import json
import re
import secrets
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DIZIN = Path(__file__).resolve().parent
UYGULAMA = DIZIN.parent / 'app'
ORTAK = UYGULAMA / 'ortak'
SAYFALAR = (
    'index.html', 'talep.html', 'ureticiler.html', 'uretici.html',
    'oturum.html', 'degerlendirme.html', 'gri-bolge.html', 'uzlasma.html',
    'protokol.html', 'hafiza.html',
)
ORTAK_DOSYALAR = {
    'veri.js': 'text/javascript',
    'karekod.js': 'text/javascript',
    'stil.css': 'text/css',
}
STATIK = {
    **{'/ortak/' + ad: (ORTAK / ad, 'text/html') for ad in SAYFALAR},
    **{'/ortak/' + ad: (ORTAK / ad, tur) for ad, tur in ORTAK_DOSYALAR.items()},
    **{'/' + ad: (ORTAK / ad, tur) for ad, tur in ORTAK_DOSYALAR.items()},
    '/ortak/': (ORTAK / 'index.html', 'text/html'),
    '/veri/ureticiler.json': (UYGULAMA / 'veri' / 'ureticiler.json', 'application/json'),
}
SET = ('N-02', 'N-04', 'N-05', 'N-07', 'N-09', 'N-11')
KARAR = ('gecer', 'kararsiz', 'gecmez')


class Sunucu(ThreadingHTTPServer):
    def __init__(self, adres):
        super().__init__(adres, Istek)
        self.katil = '/j/' + secrets.token_urlsafe(12)
        self.sahne = '/s/' + secrets.token_urlsafe(24)
        self.uygulama = '/ortak/#sahne=' + self.sahne[3:]
        self.oylar = {}
        self.kilit = threading.Lock()


class Istek(BaseHTTPRequestHandler):
    timeout = 6

    def log_message(self, *args):
        pass  # Katılım ve sahne adreslerini günlüğe yazma.

    def yanit(self, veri, kod=200, tur='application/json', konum=None):
        if not isinstance(veri, bytes):
            veri = json.dumps(veri).encode()
        self.send_response(kod)
        self.send_header('Content-Type', tur + '; charset=utf-8')
        self.send_header('Content-Length', str(len(veri)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Referrer-Policy', 'no-referrer')
        if konum is not None:
            self.send_header('Location', konum)
        self.end_headers()
        self.wfile.write(veri)

    def do_GET(self):
        s = self.server
        if self.path in (s.katil, s.sahne):
            return self.yanit((DIZIN / 'demo.html').read_bytes(), tur='text/html')
        yol = self.path.partition('?')[0]
        if yol == '/':
            return self.yanit(b'', 302, 'text/html', konum='/ortak/')
        if yol in STATIK:
            dosya, tur = STATIK[yol]
            try:
                veri = dosya.read_bytes()
            except FileNotFoundError:
                return self.yanit({}, 404)
            return self.yanit(veri, tur=tur)
        if self.path != s.sahne + '/sonuc':
            return self.yanit({}, 404)
        with s.kilit:
            oylar = list(s.oylar.values())
            sayim = {n: [sum(o.get(n) == k for o in oylar) for k in KARAR] for n in SET}
            biten = sum(len(o) == len(SET) for o in oylar)
        self.yanit(dict(yol=s.katil, adet=len(oylar), biten=biten, sayim=sayim))

    def do_POST(self):
        s = self.server
        if self.path != s.katil:
            return self.yanit({}, 404)
        try:
            boy = int(self.headers['Content-Length'])
            if not 0 < boy <= 256 or self.headers.get_content_type() != 'application/json':
                raise ValueError
            d = json.loads(self.rfile.read(boy))
            if not isinstance(d, dict) or not re.fullmatch('[a-f0-9]{32}', d['id']):
                raise ValueError
            if set(d) != {'id'} and (set(d) != {'id', 'kod', 'karar'} or
                                     d['kod'] not in SET or d['karar'] not in KARAR):
                raise ValueError
        except (KeyError, TypeError, ValueError):
            return self.yanit({}, 400)
        with s.kilit:
            oy = s.oylar.get(d['id'], {})
            kod = d.get('kod')
            if kod and kod not in oy and kod != SET[len(oy)]:
                return self.yanit({}, 409)
            if kod:
                oy.setdefault(kod, d['karar'])  # Yanıt kaybolursa tekrar sayılmaz.
            s.oylar[d['id']] = oy
            sira = len(oy)
        self.yanit(dict(sira=sira, kod=SET[sira] if sira < len(SET) else None))


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--ip', type=ipaddress.IPv4Address, default='127.0.0.1')
    p.add_argument('--port', type=int, default=4180)
    p.add_argument('--ac', action='store_true', help='Özel uygulama adresini tarayıcıda aç.')
    a = p.parse_args()
    if not a.ip.is_private or a.ip.is_unspecified:
        p.error('Bilgisayarın yerel ağ IPv4 adresini girin.')
    with Sunucu((str(a.ip), a.port)) as sunucu:
        kok = 'http://%s:%s' % sunucu.server_address
        uygulama = kok + sunucu.uygulama
        print('Uygulama (özel) ' + uygulama, flush=True)
        print('Sahne (özel) ' + kok + sunucu.sahne, flush=True)
        if a.ac:
            webbrowser.open(uygulama)
        try:
            sunucu.serve_forever()
        except KeyboardInterrupt:
            pass
