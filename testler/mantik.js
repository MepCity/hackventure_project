/* Üretici tarafı: veri.js mantık sınaması (node). Sahte localStorage. */
const path = require('path');
const APP = process.argv[2];
const depo = new Map();
global.localStorage = {
  getItem: k => (depo.has(k) ? depo.get(k) : null), setItem: (k, v) => depo.set(k, String(v)),
  removeItem: k => depo.delete(k), key: i => [...depo.keys()][i] || null, get length() { return depo.size; }, clear: () => depo.clear()
};
const { ORTAK, AKIS, VERI } = require(path.join(APP, 'ortak/veri.js'));
const uret = require(path.join(APP, 'veri/ureticiler.json')).ureticiler;
let hata = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'HATA ') + m); if (!c) hata++; };
const yaz = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const tumu12 = harf => Object.fromEntries(VERI.numuneler.map((n, i) => [n.kod, ({ g: 'gecer', k: 'kararsiz', x: 'gecmez' })[harf[i]]]));

// --- senaryo ve gönderim
const talep = AKIS.talep();
const a = AKIS.uygunlar(uret, talep, 250).filter(x => x.icinde);
const s = AKIS.senaryo(a, uret, talep);
const T0 = 1000000;
const g0 = { maxKm: 250, alicilar: a.map(x => x.u.id), olaylar: s.olaylar.filter(o => !o.yonlendiren), iletilen: [], baslangic: T0 };
yaz('ortak.akis.gonderim', g0);
let g = AKIS.gonderim();
ok(g && g.iletilen.length === 0 && g.alicilar.join() === 'U-09,U-10,U-01,U-07,U-02,U-20,U-19,U-14', 'gönderim okunur, alıcılar ' + g.alicilar.join());
let d = AKIS.yanitDurumu(g, T0 + 500);
ok(d.satirlar.every(r => r.yanit.durum === 'bekliyor') && !d.bitti && d.sonrakiMs === 900, 'başta hepsi bekliyor, sıradaki 900 ms');
d = AKIS.yanitDurumu(g, T0 + 10000);
const ozet = r => r.id + ':' + r.yanit.durum + (r.yanit.oneri ? '>' + r.yanit.oneri : '') + (r.yanit.gercek ? '*' : '');
console.log('     senaryo, 10 sn:', d.satirlar.map(ozet).join(' '), '| öneriler', JSON.stringify(d.oneriler));
ok(d.bitti && d.oneriler.length === 1 && d.oneriler[0].id === 'U-03' && d.oneriler[0].yonlendiren === 'U-01', 'senaryo: U-01 U-03\'ü önerir, onay bekler (kendiliğinden eklenmez)');
ok(!d.satirlar.some(r => r.id === 'U-03'), 'U-03 onaysız listede değil');

// --- gerçek yanıt senaryonun yerine geçer
ok(AKIS.ureticiYanitYaz('U-09', { durum: 'yer-yok' }), 'U-09 gerçek yanıt yazıldı');
d = AKIS.yanitDurumu(g, T0 + 100);
ok(d.satirlar.find(r => r.id === 'U-09').yanit.durum === 'yer-yok' && d.satirlar.find(r => r.id === 'U-09').yanit.gercek, 'U-09 gerçek yanıt hemen görünür (senaryo zamanını beklemez)');
ok(d.satirlar.find(r => r.id === 'U-07').yanit.durum === 'bekliyor', 'diğerleri senaryo zamanında');
d = AKIS.yanitDurumu(g, T0 + 10000);
ok(d.satirlar.find(r => r.id === 'U-07').yanit.durum === 'teklif' && !d.satirlar.find(r => r.id === 'U-07').yanit.gercek, 'U-07 senaryo teklifi');

// gerçek öneri
AKIS.ureticiYanitYaz('U-09', { durum: 'onerdi', oneri: 'U-14', not: 'Kalıbı biliyorlar' });
d = AKIS.yanitDurumu(g, T0 + 10000);
ok(!d.oneriler.some(o => o.id === 'U-14'), 'zaten alıcı olan (U-14) öneri satırı olmaz');
AKIS.ureticiYanitYaz('U-09', { durum: 'onerdi', oneri: 'U-12', not: 'Kalıbı biliyorlar' });
d = AKIS.yanitDurumu(g, T0 + 10000);
const o12 = d.oneriler.find(o => o.id === 'U-12');
ok(o12 && o12.yonlendiren === 'U-09' && o12.gercek && o12.not === 'Kalıbı biliyorlar', 'U-09 gerçek önerisi U-12: onay bekler, not taşınır');
// onay
ok(AKIS.talebiIlet('U-12', 'U-09', T0 + 20000), 'alıcı U-12 için talebi iletti');
ok(!AKIS.talebiIlet('U-12', 'U-09', T0 + 20000), 'ikinci kez iletilmez');
g = AKIS.gonderim();
ok(g.iletilen.length === 1 && g.iletilen[0].ms === 20000, 'iletilen kaydı ms=20000');
d = AKIS.yanitDurumu(g, T0 + 20000);
let r12 = d.satirlar.find(r => r.id === 'U-12');
ok(r12 && r12.iletildi && r12.yonlendiren === 'U-09' && r12.yanit.durum === 'bekliyor' && !d.bitti && d.sonrakiMs === 21400, 'U-12 listede, "U-09 yönlendirdi", bekliyor; sıradaki 21400 ms');
d = AKIS.yanitDurumu(g, T0 + 21300);
ok(d.satirlar.find(r => r.id === 'U-12').yanit.durum === 'bekliyor', 'U-12 1,3 sn sonra hâlâ bekliyor');
d = AKIS.yanitDurumu(g, T0 + 21500);
ok(d.satirlar.find(r => r.id === 'U-12').yanit.durum === 'teklif' && d.bitti, 'U-12 senaryo teklifi onaydan 1,4 sn sonra');
// U-12 için gerçek yanıt (üretici görünümünde U-12 olarak)
AKIS.ureticiYanitYaz('U-12', { durum: 'teklif', termin: '2027-03-15', not: '' });
d = AKIS.yanitDurumu(g, T0 + 20100);
r12 = d.satirlar.find(r => r.id === 'U-12');
ok(r12.yanit.durum === 'teklif' && r12.yanit.gercek && r12.yanit.termin === '2027-03-15' && r12.yonlendiren === 'U-09', 'iletilen U-12\'nin gerçek teklifi, termin ile');
// geri al
AKIS.ureticiYanitSil('U-12');
d = AKIS.yanitDurumu(g, T0 + 20100);
ok(d.satirlar.find(r => r.id === 'U-12').yanit.durum === 'bekliyor', 'geri alınınca U-12 senaryoya döner');
AKIS.ureticiYanitSil('U-09');
d = AKIS.yanitDurumu(g, T0 + 10000);
ok(d.satirlar.find(r => r.id === 'U-09').yanit.durum === 'teklif' && d.satirlar.some(r => r.id === 'U-12'), 'U-09 geri alınca senaryo teklifine döner; iletim geri alınmaz');

// doğrulama: bozuk kayıtlar
yaz('ortak.uretici.yanitlar', { 'U-09': { durum: 'teklif', termin: '2027-02-30', gonderim: T0 }, 'U-01': { durum: 'onerdi', gonderim: T0 }, 'U-02': { durum: 'x', gonderim: T0 }, 'kotu': 1, 'U-07': { durum: 'yer-yok', gonderim: 'a' }, 'U-20': { durum: 'onerdi', oneri: 'U-20', gonderim: T0 } });
ok(Object.keys(AKIS.ureticiYanitlari()).length === 0, 'geçersiz tarih, eksik öneri, bilinmeyen durum, kendini önerme yok sayılır');
localStorage.setItem('ortak.uretici.yanitlar', '{bozuk');
ok(Object.keys(AKIS.ureticiYanitlari()).length === 0, 'bozuk JSON yok sayılır');
// başka gönderime ait yanıt geçersiz
yaz('ortak.uretici.yanitlar', { 'U-09': { durum: 'yer-yok', gonderim: T0 - 1 } });
ok(AKIS.ureticiYaniti('U-09', g) === null, 'eski gönderime ait yanıt geçersiz');
AKIS.ureticiYanitYaz('U-01', { durum: 'yer-yok' });
ok(!AKIS.ureticiYanitlari()['U-09'], 'yeni yazımda eski gönderimin yanıtı atılır');
// iletilen doğrulaması
yaz('ortak.akis.gonderim', Object.assign({}, g0, { iletilen: [{ id: 'U-09', yonlendiren: 'U-01', ms: 1 }, { id: 'U-03', yonlendiren: 'U-01', ms: 5 }, { id: 'U-03', yonlendiren: 'U-01', ms: 9 }, { id: 3 }] }));
g = AKIS.gonderim();
ok(g.iletilen.length === 1 && g.iletilen[0].id === 'U-03', 'iletilen: alıcı olan, tekrarlanan ve bozuk girdi atılır');

// --- üretici kararları ve oturum eşleşmesi
depo.clear();
const uretK = tumu12('ggggggxxxxxx');           // sınır 6
const tutarsizK = tumu12('ggxgggxxxxxx');       // N-03 geçmez, N-04 geçer
ok(AKIS.ureticiKararDurumu().durum === 'bekliyor', 'kayıt yok: bekliyor');
AKIS.ureticiKaydiYaz('U-09', uretK);
ok(AKIS.ureticiKararDurumu().durum === 'bekliyor' && !AKIS.ureticiKararDurumu().kayit, 'oturum yokken: bekliyor (kayıt eşleşmez)');
yaz('ortak.akis.secilen', { id: 'U-09', ad: 'Dorvanta Plastik', varsayilan: true });
ok(AKIS.oturumUreticisi() === null, 'varsayılan seçim ve oturum kaydı yok: oturum açılmamış');
yaz('ortak.akis.oturum', { tarih: 'x', uretici: 'U-09' });
ok(AKIS.oturumUreticisi() === 'U-09', 'oturum kaydıyla oturum açılmış');
ok(AKIS.ureticiKararDurumu().durum === 'bekliyor', 'üretici bitti, alıcı bitmedi: bekliyor');
let t = ORTAK.tur(1, true);
ok(!t.ureticiGercek && t.ureticiDizi.every(v => !v) && !ORTAK.protokolHesapla(), 'beklerken sonuç ve protokol yok');
localStorage.setItem('ortak.kararlar', JSON.stringify(tumu12('ggggxxxxxxxx')));
ok(AKIS.ureticiKararDurumu().durum === 'gercek', 'iki taraf bitti: gerçek');
t = ORTAK.tur(1, true);
ok(t.ureticiGercek && t.ureticiId === 'U-09' && t.ureticiSinir.sinir === 6, 'tur 1 gerçek üretici kararlarıyla: sınır 6');
console.log('     gri bölge:', t.gri && t.gri.kodlar.join(','));
ok(t.gri && t.gri.kodlar.join() === 'N-05,N-06', 'gri bölge N-05,N-06 (tek alıcı 4, üretici 6)');
ok(!ORTAK.tur(2, false).ureticiGercek && ORTAK.tur(2, false).ureticiSinir.sinir === 6, '2. tur örnek veri (değişmedi)');
const k = AKIS.uzlasmaKumesi();
ok(k.neden === 'gri' && k.kume.join() === 'N-05,N-06', 'uzlaşma kümesi gerçek kararlardan: ' + k.kume.join());
let H = ORTAK.protokolHesapla();
ok(H.tur.ureticiGercek && H.acik.length === 2 && !H.ureticiTutarsiz && /Gri bölge N-05…N-06/.test(H.revizyonlar[0].aciklama), 'protokol (uzlaşmasız): Rev A özeti gerçek turdan: ' + H.revizyonlar[0].aciklama);
yaz('ortak.akis.uzlasma', { kume: ['N-05', 'N-06'], kararlar: { 'N-05': { karar: 'gecer', kosullar: [] }, 'N-06': { karar: 'gecmez', kosullar: [] } }, tarih: '20.12.2026', tamam: true });
H = ORTAK.protokolHesapla();
console.log('     protokol uzlaşma: geçer', H.gecer.map(o => o.n.kod).join(','), 'geçmez', H.gecmez.map(o => o.n.kod).join(','), 'açık', H.acik.length, '| üretici karar N-06:', H.gecmez.find(o => o.n.kod === 'N-06') && H.gecmez.find(o => o.n.kod === 'N-06').uretici);
ok(H.kaynak === 'uzlasma' && H.gecer.map(o => o.n.kod).join() === 'N-03,N-04,N-05' && H.gecmez[0].n.kod === 'N-06' && H.gecmez[0].uretici === 'gecer', 'protokol uzlaşmadan, gerçek üretici kararı referansta');
// tutarsız üretici: çizgi yok, gri yok
AKIS.ureticiKaydiYaz('U-09', tutarsizK);
t = ORTAK.tur(1, true);
ok(t.ureticiGercek && !t.ureticiSinir.tutarli && t.gri === null && t.sira[t.ureticiSinir.gecmez].kod === 'N-03' && t.sira[t.ureticiSinir.gecer].kod === 'N-04', 'tutarsız gerçek üretici: sınır yok, gri bölge yok (N-03/N-04)');
const k2 = AKIS.uzlasmaKumesi();
console.log('     sınır yokken küme:', k2.neden, k2.kume.join());
ok(k2.neden === 'sinir-yok', 'uzlaşma kümesi: sınır yok yolu');
H = ORTAK.protokolHesapla();
ok(H.ureticiTutarsiz && H.ureticiTutarsiz.gercek, 'protokol üreticinin tutarsızlığını bildirir');
localStorage.removeItem('ortak.akis.uzlasma');
H = ORTAK.protokolHesapla();
ok(H.ureticiTutarsiz && /tek bir sınır çıkmadı/.test(H.revizyonlar[0].aciklama), 'protokol (uzlaşmasız): Rev A "tek sınır çıkmadı": ' + H.revizyonlar[0].aciklama);
// yarım kayıt
const yarim = tumu12('gggggg'); Object.keys(yarim).forEach(k => yarim[k] === undefined && delete yarim[k]);
AKIS.ureticiKaydiYaz('U-09', yarim);
const ud = AKIS.ureticiKararDurumu();
ok(ud.durum === 'bekliyor' && ud.kayit && ud.kayit.adet === 6 && !ud.kayit.tamam, 'yarım kayıt: bekliyor, ilerleme 6/12');
ok(!ORTAK.tur(1, true).gri && !ORTAK.protokolHesapla(), 'yarım üretici kaydında sonuç yok');
// başka üreticinin kaydı
AKIS.ureticiKaydiYaz('U-02', uretK);
ok(AKIS.ureticiKararDurumu().durum === 'bekliyor' && !AKIS.ureticiKararDurumu().kayit, 'oturum U-09 iken U-02 kaydı kullanılmaz');
// bozuk kayıt
localStorage.setItem('ortak.uretici.kararlar', '[1,2]');
ok(AKIS.ureticiKaydi() === null, 'dizi biçimli kayıt yok sayılır');
yaz('ortak.uretici.kararlar', { uretici: 'U-09', kararlar: Object.assign(tumu12('ggggggxxxxxx'), { 'N-01': 'evet', 'N-99': 'gecer' }) });
ok(AKIS.ureticiKaydi().adet === 11 && !AKIS.ureticiKaydi().tamam, 'geçersiz değer ve bilinmeyen kod sayılmaz');

// 3^12 alıcı birleşimi, gerçek üretici kararıyla: küme ve hata yok
AKIS.ureticiKaydiYaz('U-09', uretK);
const harf = ['gecer', 'kararsiz', 'gecmez'];
const sonuclar = new Map();
let hataSay = 0;
const kodlar = VERI.numuneler.map(n => n.kod);
for (let i = 0; i < 531441; i++) {
  let x = i; const o = {};
  for (const kod of kodlar) { o[kod] = harf[x % 3]; x = Math.floor(x / 3); }
  depo.set('ortak.kararlar', JSON.stringify(o));
  try { const kk = AKIS.uzlasmaKumesi(); const a = kk.neden + ':' + kk.kume.join(','); sonuclar.set(a, (sonuclar.get(a) || 0) + 1); if (!kk.tur.ureticiGercek || kk.kume.join() !== kodlar.filter(k => o[k] !== uretK[k]).join()) hataSay++; } catch (e) { hataSay++; }
}
console.log('     3^12 sonuç:', sonuclar.size, 'farklı küme');
ok(hataSay === 0, '531.441 alıcı birleşiminde hata yok ve hepsinde gerçek üretici kararı kullanıldı');

// Eski jüri kaydını taşı, ticari kararlara ve sahneye ayrı ayrı bak.
depo.clear();
yaz('ortak.kararlar', Object.fromEntries(VERI.juriSeti.map(k => [k, 'gecmez'])));
ok(!Object.keys(ORTAK.cihazKararlariOku()).length && Object.keys(ORTAK.cihazKararlariOku(true)).length === 6, 'eski jüri seti ayrıldı');
AKIS.yaz('talep', { urun: 'A' });
AKIS.yaz('secilen', { id: 'U-09', ad: 'D' });
ORTAK.cihazKararlariYaz(tumu12('ggggggggggxx'));
ok(!ORTAK.protokolHesapla() && !AKIS.uzlasmaKumesi().kume.length, 'yalnız alıcı bitince sonuç açılmaz');
AKIS.ureticiKaydiYaz('U-09', uretK);
t = ORTAK.tur(1, true);
ok(t.katilimcilar.length === 1 && t.aliciSinir.sinir === 10 && t.sayimlar.every(s => s.n === 1), 'tek alıcı örnek çoğunluğun sınırını kullanmaz');
const sahne = ORTAK.tur(1, true, true);
ok(!sahne.ureticiGercek && sahne.ureticiSinir.sinir === 8 && sahne.katilimcilar.length === 9 && sahne.katilimcilar[8].kararlar['N-02'] === 'gecmez', 'sahne yalnız jüri ve örnek kararları kullanır');
ok(ORTAK.protokolHesapla(true).kaynak === 'ornek', 'örnek protokol bağımsız');
ORTAK.cihazKararlariYaz(uretK);
ok(!ORTAK.protokolHesapla().acik.length && !AKIS.uzlasmaKumesi().kume.length, 'tam uyumda örnek uyuşmazlık yok');
ORTAK.cihazKararlariYaz(tumu12('ggggggkxxxxx'));
ok(AKIS.uzlasmaKumesi().kume.join() === 'N-07', 'aynı sınırda kararsız numune kaybolmaz');
AKIS.yaz('uzlasma', { kume: ['N-07'], kararlar: {} });
AKIS.yaz('talep', { urun: 'B' });
ok(!AKIS.ureticiKaydi() && !AKIS.degerlendirmeBitti() && !AKIS.uzlasma() && ORTAK.cihazKararlariOku(true)['N-02'] === 'gecmez', 'aynı üretici, yeni talep yalnız ticari kayıtları temizler');

// Baştan başla yeni anahtarları da siler
depo.clear();
['ortak.uretici.kim', 'ortak.uretici.yanitlar', 'ortak.uretici.kararlar', 'ortak.akis.gonderim', 'ortak.kararlar'].forEach(k => localStorage.setItem(k, '1'));
localStorage.setItem('baska.anahtar', '1');
const silinen = AKIS.hepsiniSil();
ok(silinen === 5 && localStorage.length === 1 && localStorage.getItem('baska.anahtar') === '1', 'hepsiniSil: 5 ortak.* anahtarı (üretici dahil) silindi, başkası kaldı');

// rolHTML ve üretici çizgisi
ok(/aria-current="page">Alıcı görünümü/.test(AKIS.surecHTML('talep')) && /href="uretici.html">Üretici görünümü/.test(AKIS.surecHTML('talep')), 'süreç çizgisinde görünüm anahtarı (alıcı)');
const uc = AKIS.ureticiCizgisi('talep', { kim: 'U-09' });
ok(/aria-current="page">Üretici görünümü/.test(uc) && !/href="degerlendirme.html\?rol=uretici"/.test(uc), 'üretici çizgisi: oturum yokken değerlendirme bağlantısız');
yaz('ortak.akis.secilen', { id: 'U-09', ad: 'D' });
ok(/href="degerlendirme.html\?rol=uretici"/.test(AKIS.ureticiCizgisi('talep', { kim: 'U-09' })), 'oturum açılınca değerlendirme bağlantı');
ok(!/href="degerlendirme.html\?rol=uretici"/.test(AKIS.ureticiCizgisi('talep', { kim: 'U-02' })), 'başka üretici için bağlantı yok');

process.exitCode = hata ? 1 : 0;
console.log(hata ? '\n' + hata + ' HATA' : '\nHATA YOK');
