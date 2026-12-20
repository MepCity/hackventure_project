import json
import re
import threading
import unittest
from unittest.mock import patch
from http.client import HTTPConnection

from canli.sunucu import FONTLAR, ORTAK, SET, Sunucu


class CanliTest(unittest.TestCase):
    def sunucu(self):
        s = Sunucu(('127.0.0.1', 0))
        self.addCleanup(s.server_close)
        threading.Thread(target=s.serve_forever, args=(0.05,), daemon=True).start()
        self.addCleanup(s.shutdown)
        return s

    def istek(self, s, yol, veri=None, durum=200):
        c = HTTPConnection(*s.server_address, timeout=3)
        try:
            if veri is None:
                c.request('GET', yol)
            else:
                c.request('POST', yol, json.dumps(veri), {'Content-Type': 'application/json'})
            r = c.getresponse()
            self.assertEqual(r.status, durum)
            return json.load(r)
        finally:
            c.close()

    def test_kor_oy_ve_tekrar(self):
        s = self.sunucu()
        sonuc = s.sahne + '/sonuc'
        self.assertEqual(self.istek(s, sonuc)['adet'], 0)
        kisi = {'id': 'a'*32}
        self.assertEqual(self.istek(s, s.katil, kisi), {'sira': 0, 'kod': SET[0]})
        for i, kod in enumerate(SET):
            oy = dict(kisi, kod=kod, karar='gecer')
            self.istek(s, s.katil, oy)
            tekrar = self.istek(s, s.katil, dict(oy, karar='gecmez'))
            self.assertEqual(tekrar['sira'], i+1)
        self.istek(s, s.katil, dict(id='b'*32, kod=SET[0], karar='kararsiz'))
        d = self.istek(s, sonuc)
        self.assertEqual((d['adet'], d['biten']), (2, 1))
        self.assertEqual(d['sayim'][SET[0]], [1, 1, 0])
        self.assertNotIn(kisi['id'], json.dumps(d))

    def test_yalitim_ve_gecersiz_oy(self):
        s, diger = self.sunucu(), self.sunucu()
        oy = dict(id='c'*32, kod=SET[0], karar='gecmez')
        self.istek(s, s.katil, oy)
        self.istek(diger, s.katil, oy, 404)
        self.istek(s, s.katil+'/sonuc', durum=404)
        self.istek(diger, diger.katil, dict(oy, karar='bozuk'), 400)
        self.istek(diger, diger.katil, dict(oy, kod=SET[2]), 409)
        self.assertEqual(self.istek(diger, diger.sahne+'/sonuc')['adet'], 0)

    def test_alti_es_zamanli_katilimci(self):
        from concurrent.futures import ThreadPoolExecutor
        s = self.sunucu()
        basla = threading.Barrier(6, timeout=5)

        def katil(i):
            kisi = {'id': '%032x' % i}
            basla.wait()
            self.istek(s, s.katil, kisi)
            for j, kod in enumerate(SET):
                karar = ('gecer', 'kararsiz', 'gecmez')[(i+j) % 3]
                oy = dict(kisi, kod=kod, karar=karar)
                beklenen = {'sira': j+1, 'kod': SET[j+1] if j+1 < len(SET) else None}
                self.assertEqual(self.istek(s, s.katil, oy), beklenen)
                if j == 2:
                    self.assertEqual(self.istek(s, s.katil, kisi), beklenen)
                    self.assertEqual(self.istek(s, s.katil, oy), beklenen)

        with ThreadPoolExecutor(max_workers=6) as havuz:
            list(havuz.map(katil, range(6)))
        sonuc = self.istek(s, s.sahne+'/sonuc')
        self.assertEqual(sonuc['yol'], s.katil)
        self.assertEqual((sonuc['adet'], sonuc['biten']), (6, 6))
        self.assertEqual(sonuc['sayim'], {kod: [2, 2, 2] for kod in SET})

    def test_uygulama_ve_ozel_sahne(self):
        s = self.sunucu()
        sahne_jetonu = s.sahne.split('/')[-1]
        self.assertEqual(s.uygulama, '/ortak/#sahne=' + sahne_jetonu)
        c = HTTPConnection(*s.server_address, timeout=3)
        self.addCleanup(c.close)

        for yol, beklenen_durum, tur in (
            ('/', 302, 'text/html'),
            ('/ortak/', 200, 'text/html'),
            ('/ortak/index.html', 200, 'text/html'),
            ('/ortak/gri-bolge.html?sahne', 200, 'text/html'),
            ('/ortak/talep.html?gonderen=alici', 200, 'text/html'),
            ('/ortak/veri.js', 200, 'text/javascript'),
            ('/ortak/karekod.js', 200, 'text/javascript'),
            ('/ortak/stil.css', 200, 'text/css'),
            ('/veri/ureticiler.json', 200, 'application/json'),
            ('/ortak/NOTLAR.md', 404, 'application/json'),
            ('/ortak/../canli/sunucu.py', 404, 'application/json'),
            ('/ortak/%2e%2e/veri/ureticiler.json', 404, 'application/json'),
            ('/veri/', 404, 'application/json'),
            ('/canli/demo.html', 404, 'application/json'),
            ('/s/gecersiz/sonuc', 404, 'application/json'),
            (s.sahne, 200, 'text/html'),
            (s.katil, 200, 'text/html'),
            (s.sahne + '/sonuc', 200, 'application/json'),
        ):
            with self.subTest(yol=yol):
                c.request('GET', yol)
                r = c.getresponse()
                govde = r.read()
                self.assertEqual(r.status, beklenen_durum)
                self.assertEqual(r.getheader('Content-Type'), tur + '; charset=utf-8')
                self.assertEqual(r.getheader('Cache-Control'), 'no-store')
                self.assertEqual(r.getheader('Referrer-Policy'), 'no-referrer')
                self.assertNotIn(sahne_jetonu.encode(), govde)
                if yol == '/':
                    self.assertEqual(r.getheader('Location'), '/ortak/')

    def test_wifi_istemcisi_yalnizca_katilim_yollarina_erisebilir(self):
        s = self.sunucu()
        adres = s.server_address
        s.server_address = ('192.168.1.20', adres[1])
        get_request = s.get_request

        def erisim(istemci, beklenenler):
            def baglanti():
                soket, (_, port) = get_request()
                return soket, (istemci, port)

            with patch.object(s, 'get_request', side_effect=baglanti):
                c = HTTPConnection(*adres, timeout=3)
                try:
                    for yol, durum in beklenenler:
                        with self.subTest(istemci=istemci, yol=yol):
                            c.request('GET', yol, headers={
                                'X-Forwarded-For': '127.0.0.1',
                                'Forwarded': 'for=192.168.1.20',
                            })
                            r = c.getresponse()
                            r.read()
                            self.assertEqual(r.status, durum)
                    if istemci == '192.168.1.21':
                        c.request('POST', s.katil, json.dumps({'id': 'd'*32}),
                                  {'Content-Type': 'application/json'})
                        r = c.getresponse()
                        self.assertEqual(r.status, 200)
                        self.assertEqual(json.load(r), {'sira': 0, 'kod': SET[0]})
                finally:
                    c.close()

        ozel = {
            '/': 302,
            '/ortak/': 200,
            '/ortak/index.html': 200,
            '/ortak/stil.css': 200,
            '/veri/ureticiler.json': 200,
            '/ortak/fonts/archivo.woff2': 200,
            s.sahne: 200,
            s.sahne + '/sonuc': 200,
        }
        erisim('192.168.1.21', [
            *((yol, 404) for yol in ozel),
            (s.katil, 200),
            ('/stil.css', 200),
            ('/veri.js', 200),
            ('/karekod.js', 200),
            ('/fonts/archivo.woff2', 200),
        ])
        erisim('192.168.1.20', ozel.items())

    def test_fontlar_yalnizca_listelenen_yollardan_sunulur(self):
        s = self.sunucu()
        c = HTTPConnection(*s.server_address, timeout=3)
        self.addCleanup(c.close)
        for kok in ('/fonts/', '/ortak/fonts/'):
            for ad in FONTLAR:
                with self.subTest(yol=kok + ad):
                    c.request('GET', kok + ad)
                    r = c.getresponse()
                    self.assertEqual(r.status, 200)
                    self.assertEqual(r.getheader('Content-Type'), 'font/woff2')
                    self.assertTrue(r.read().startswith(b'wOF2'))
            c.request('GET', kok + '../stil.css')
            r = c.getresponse()
            r.read()
            self.assertEqual(r.status, 404)

    def test_set_juri_setiyle_ayni(self):
        # YENİ: sunucudaki altı kod veri.js içindeki juriSeti ile aynı ve tek serideki numunelerden
        veri = (ORTAK / 'veri.js').read_text(encoding='utf-8')
        juri = re.search(r"juriSeti: \[([^\]]*)\]", veri).group(1)
        self.assertEqual(tuple(re.findall(r"'(N-\d\d)'", juri)), SET)
        for kod in SET:
            self.assertRegex(veri, r"kod: '%s', tur: 'cizik', bolge: 'A'" % kod)
