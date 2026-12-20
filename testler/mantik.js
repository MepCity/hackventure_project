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
ok(t.ureticiGercek && t.ureticiId === 'U-09' && !t.ureticiSinir, 'ticari turda genel sınır yok');
const gr = ORTAK.kusurGruplari(t);
const c = gr[0];
// DEĞİŞTİ: numune seti tek seri (A bölgesinde çizik); 9 grup yerine tek grup
ok(gr.length === 1 && c.ad === 'çizik · A' && c.numuneler.length === 12, 'tek seri: 12 numune tek grupta (çizik · A)');
// DEĞİŞTİ: alıcı ilk dört, üretici ilk altı geçer; sınırlar ölçüden
ok(c.alici.kabul.kod === 'N-04' && c.alici.ret.kod === 'N-05' && c.uretici.kabul.kod === 'N-06' && c.uretici.ret.kod === 'N-07', 'A çizik kabul ve ret ölçüleri (alıcı 1,8/2,2, üretici 2,6/3,0)');
const [bir, iki] = c.numuneler;
// DEĞİŞTİ: grubun ilk iki numunesi artık N-01 ve N-02
const dene = (x,y,n=iki) => ORTAK.grupSiniri([n,bir], { [bir.kod]: x, [iki.kod]: y });
ok(dene('gecer','gecmez').ret === iki, 'ölçü sırası giriş sırasından bağımsız');
ok(dene('gecmez','gecer') === 'Kararlar tutarsız', 'ters karar sınır oluşturmaz');
ok(dene('gecer','gecmez',{...iki,olcu:bir.olcu}) === 'Kararlar tutarsız', 'eşit ölçüde çelişki');
ok(dene('gecer','gecer') === 'Veri yetersiz' && dene('gecmez','gecmez') === 'Veri yetersiz', 'tek yönlü kararlar');
ok(dene('gecer','kararsiz') === 'Karar açık' && dene('gecer') === 'Karar açık', 'eksik veya kararsız karar');
ok(['Ø4 mm','4 cm',''].every(olcu => dene('gecer','gecmez',{...iki,olcu}) === 'Ölçüler karşılaştırılamıyor'), 'ölçüm türü ve birim kontrolü');
ok(['tur','bolge'].every(k => typeof dene('gecer','gecmez',{...iki,[k]:'başka'}) === 'string'), 'farklı grup karşılaştırılmaz');
// DEĞİŞTİ: tek numuneli grup kalmadı; kural doğrudan denenir
ok(ORTAK.grupSiniri([bir], { [bir.kod]: 'gecer' }) === 'Veri yetersiz' && ORTAK.grupSiniri([iki], { [iki.kod]: 'gecmez' }) === 'Veri yetersiz', 'tek numune sınır üretmez');

// YENİ: veri seti tek tür, tek bölge, ölçüye göre artan; siddet bu sıranın numarası
const olculer = VERI.numuneler.map(n => ORTAK.olcuDegeri(n));
ok(VERI.numuneler.every((n, i) => n.tur === 'cizik' && n.bolge === 'A' && n.siddet === i + 1 && n.kod === 'N-' + String(i + 1).padStart(2, '0')) &&
  olculer.every((v, i) => i === 0 || v > olculer[i - 1]) && olculer[0] >= 0.4 && olculer[11] <= 8, 'numuneler: A çizik, N-01…N-12 uzunlukça artan ' + olculer.join(' '));
// YENİ: demo senaryosu (alıcı ilk dört, üretici ilk altı geçer): iki taraf için tek grup sınırı ve gri bölge
let ts = ORTAK.ticariSinirlar(t);
ok(ts.tekGrup && ts.alici.cizgi && ts.alici.sinir === 4 && ts.alici.kabul.kod === 'N-04' && ts.alici.ret.kod === 'N-05', 'demo: alıcı sınırı N-04 (1,8 mm) ile N-05 (2,2 mm) arası');
ok(ts.uretici.cizgi && ts.uretici.sinir === 6 && ts.uretici.kabul.kod === 'N-06' && ts.uretici.ret.kod === 'N-07', 'demo: üretici sınırı N-06 (2,6 mm) ile N-07 (3,0 mm) arası');
ok(ts.gri && ts.gri.adet === 2 && ts.gri.kodlar.join() === 'N-05,N-06' && ts.gri.bas === 4 && ts.gri.son === 6, 'demo: gri bölge N-05, N-06');
ok(ORTAK.sinirCumlesi('Alıcı', ts.alici) === 'Alıcı: 1,8 mm (N-04) geçer, 2,2 mm (N-05) geçmez.', 'demo: alıcı sınır cümlesi');

ok(!t.gri && AKIS.verimlilik(t).baslangic === 2, 'uyuşmazlıklar ayrı sayılır');
ok(!ORTAK.tur(2, false).ureticiGercek && ORTAK.tur(2, false).ureticiSinir.sinir === 6, '2. tur örnek veri (değişmedi)');
const k = AKIS.uzlasmaKumesi();
ok(k.neden === 'gruplar' && k.kume.join() === 'N-05,N-06', 'uzlaşma kümesi gerçek kararlardan: ' + k.kume.join());
let H = ORTAK.protokolHesapla();
// DEĞİŞTİ: Rev A tek grupta iki tarafın sınırını ölçüyle söyler
ok(H.tur.ureticiGercek && H.acik.length === 2 && !H.ureticiTutarsiz && /Alıcı 1,8 mm'ye kadar geçer dedi; üretici 2,6 mm'ye kadar geçer dedi; 2 uyuşmazlık \(N-05, N-06\)/.test(H.revizyonlar[0].aciklama), 'protokol (uzlaşmasız): Rev A özeti gerçek turdan: ' + H.revizyonlar[0].aciklama);
ok(/1,8 mm'ye kadar çizik geçer; 3,0 mm ve daha uzunu geçmez\. Arada açık kalan: 2,2 mm, 2,6 mm/.test(H.kosullar[0].metin) && H.kosullar[0].atif.includes('U1'), 'protokol (uzlaşmasız): ortak sınır ve arada açık kalanlar');
// YENİ: demo senaryosu, iki uyuşmazlık GEÇMEZ ile çözülür: protokol dolu
yaz('ortak.akis.uzlasma', { kume: ['N-05', 'N-06'], kararlar: { 'N-05': { karar: 'gecmez', kosullar: [] }, 'N-06': { karar: 'gecmez', kosullar: [] } }, tarih: '20.12.2026', tamam: true });
H = ORTAK.protokolHesapla();
ok(H.gecer.map(o => o.no + o.n.kod).join() === 'R1N-02,R2N-03,R3N-04' && H.gecmez.map(o => o.no + o.n.kod).join() === 'R4N-05,R5N-06,R6N-07' && H.acik.length === 0,
  'demo protokol: GEÇER R1–R3 (en uzun ortak geçer N-04), GEÇMEZ R4–R6 (en kısa ortak geçmez N-05), açık yok');
ok(H.kosullar[0].metin === "A bölgesinde (görünen ön yüz) 1,8 mm'ye kadar çizik geçer; 2,2 mm ve daha uzunu geçmez. 1,8 mm ile 2,2 mm arası denenmedi." &&
  H.kosullar[0].atif.join() === 'R1,R2,R3,R4,R5,R6' && /yalnız A bölgesindeki çiziği kapsar/.test(H.kosullar[1].metin), 'demo protokol: koşullar ' + H.kosullar.map(k => k.metin).join(' | '));
ok(H.revizyonlar.length === 2 && H.revizyon === 'B' && H.revizyonlar[1].aciklama === 'Uzlaşma, 2 numune görüşüldü: geçmez N-05, N-06.' &&
  H.gecer.concat(H.gecmez).every(o => o.maddeler.join() === '1'), 'demo protokol: Rev. A ve B, her referans madde 1');
ok(AKIS.verimlilikMetni() === '12 numune incelendi. Başlangıçta 2 uyuşmazlık · 2 çözüldü · 0 açık · Çözüm oranı %100', 'demo verimlilik satırı');
// YENİ: ortak sınır: açık numune aralıktaysa sınır kalır, dışındaysa yazılmaz
const A12 = c.numuneler;
const ortakDene = h => ORTAK.ortakSinir(A12, Object.fromEntries(A12.map((n, i) => [n.kod, ({ g: 'gecer', a: 'acik', x: 'gecmez' })[h[i]]])));
ok(ortakDene('ggggaxxxxxxx').kabul.kod === 'N-04' && ortakDene('ggggaxxxxxxx').ret.kod === 'N-06', 'açık numune iki sınır arasında: sınır 1,8 / 2,6 mm');
ok(ortakDene('gaggxxxxxxxx') === 'Karar açık', 'açık numune kabul tarafında: sınır yazılmaz');
yaz('ortak.akis.uzlasma', { kume: ['N-05', 'N-06'], kararlar: { 'N-05': { karar: 'gecer', kosullar: [] }, 'N-06': { karar: 'gecmez', kosullar: [] } }, tarih: '20.12.2026', tamam: true });
H = ORTAK.protokolHesapla();
// DEĞİŞTİ: N-05 geçer, N-06 geçmez; tek grupta en uzun üç ortak geçer, en kısa üç ortak geçmez
console.log('     protokol uzlaşma: geçer', H.gecer.map(o => o.n.kod).join(','), 'geçmez', H.gecmez.map(o => o.n.kod).join(','), 'açık', H.acik.length, '| üretici karar N-06:', H.gecmez.find(o => o.n.kod === 'N-06') && H.gecmez.find(o => o.n.kod === 'N-06').uretici);
ok(H.kaynak === 'uzlasma' && H.gecer.map(o => o.n.kod).join() === 'N-03,N-04,N-05' && H.gecmez.map(o=>o.n.kod).join() === 'N-06,N-07,N-08', 'ortak sınır N-05 / N-06, komşularıyla referans');
// DEĞİŞTİ: N-03 ile N-04 artık aynı grupta; üretici tutarsız, çizgisi yok
AKIS.ureticiKaydiYaz('U-09', tutarsizK);
t = ORTAK.tur(1, true);
ok(t.ureticiGercek && !t.gri && ORTAK.kusurGruplari(t)[0].uretici === 'Kararlar tutarsız', 'N-03 geçmez, daha uzun N-04 geçer: tutarsız');
// YENİ: tutarsız taraf için çizgi yok, gri bölge yok, neden çift olarak döner
ts = ORTAK.ticariSinirlar(t);
ok(!ts.uretici.cizgi && ts.uretici.neden === 'tutarsiz' && ts.uretici.gecmez.kod === 'N-03' && ts.uretici.gecer.kod === 'N-04' && ts.alici.cizgi && !ts.gri,
  'tutarsız üretici: çizgi yok, gri bölge yok; alıcının çizgisi kalır');
ok(/N-03 \(1,4 mm\) için geçmez, daha uzun N-04 \(1,8 mm\) için geçer\. Bu kararlardan tek bir sınır çıkmıyor/.test(ORTAK.sinirCumlesi('Üretici', ts.uretici)), 'tutarsızlık düz cümleyle');
const k2 = AKIS.uzlasmaKumesi();
console.log('     sınır yokken küme:', k2.neden, k2.kume.join());
ok(k2.kume.join() === 'N-03,N-05,N-06', 'sınır olmadan da uyuşmazlıklar korunur');
H = ORTAK.protokolHesapla();
// DEĞİŞTİ: tek grupta üreticinin tutarsızlığı protokolde söylenir
ok(H.ureticiTutarsiz && H.gruplar.length === 1, 'protokol tutarsız üreticiyi bildirir');
localStorage.removeItem('ortak.akis.uzlasma');
H = ORTAK.protokolHesapla();
ok(H.ureticiTutarsiz && /üretici kararlarından tek sınır çıkmadı; 3 uyuşmazlık/.test(H.revizyonlar[0].aciklama), 'revizyon ilk uyuşmazlık sayısını gösterir: ' + H.revizyonlar[0].aciklama);
// YENİ: kararsız alıcı için çizgi yok
ORTAK.cihazKararlariYaz(tumu12('ggggkxxxxxxx'));
AKIS.ureticiKaydiYaz('U-09', uretK);
ts = ORTAK.ticariSinirlar(ORTAK.tur(1, true));
ok(!ts.alici.cizgi && ts.alici.neden === 'kararsiz' && ts.alici.numuneler[0].kod === 'N-05' && ts.uretici.cizgi && !ts.gri, 'kararsız alıcı: çizgi yok, neden kararsız N-05');
ORTAK.cihazKararlariYaz(tumu12('ggggxxxxxxxx'));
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
ok(AKIS.verimlilik() === null, 'tek taraf bitince göstergeler gizli');
ok(!ORTAK.protokolHesapla() && !AKIS.uzlasmaKumesi().kume.length, 'yalnız alıcı bitince sonuç açılmaz');
AKIS.ureticiKaydiYaz('U-09', uretK);
t = ORTAK.tur(1, true);
ok(t.katilimcilar.length === 1 && t.sayimlar.filter(s => s.gecer).length === 10 && t.sayimlar.every(s => s.n === 1), 'tek alıcı örnek çoğunluğun sınırını kullanmaz');
const sahne = ORTAK.tur(1, true, true);
ok(!sahne.ureticiGercek && sahne.ureticiSinir.sinir === 8 && sahne.katilimcilar.length === 9 && sahne.katilimcilar[8].kararlar['N-02'] === 'gecmez', 'sahne yalnız jüri ve örnek kararları kullanır');
ok(ORTAK.protokolHesapla(true).kaynak === 'ornek', 'örnek protokol bağımsız');
ok(AKIS.verimlilik(sahne) === null && AKIS.verimlilik(ORTAK.tur(2, false)) === null, 'örnek turlar gerçek gösterge üretmez');
const farklar = AKIS.uzlasmaKumesi().kume;
function gostergeDene(durumlar, beklenen, ad) {
  const kararlar = Object.fromEntries(durumlar.map((karar, i) => [farklar[i], { karar }]));
  AKIS.yaz('uzlasma', { kume: farklar, kararlar, tamam: true });
  const v = AKIS.verimlilik();
  ok(v.incelenen === 12 && v.baslangic === 4 && v.cozulen === beklenen &&
    v.acik === 4 - beklenen && v.oran === 25 * beklenen &&
    ORTAK.protokolHesapla().acik.length === v.acik, ad);
}
gostergeDene([], 0, 'eksik uzlaşma çözüm sayılmaz');
gostergeDene(['kararsiz', 'acik'], 0, 'kararsız ve açık kararlar çözüm sayılmaz');
gostergeDene(['gecer', 'gecmez', 'acik'], 2, 'kısmi uzlaşma %50');
gostergeDene(['gecer', 'gecer', 'gecmez', 'gecmez'], 4, 'tam uzlaşma %100');
ORTAK.cihazKararlariYaz(uretK);
ok(AKIS.verimlilik().oran === null && AKIS.verimlilikMetni().includes('Uzlaşma gerekmedi'), 'sıfır uyuşmazlıkta oran yok');
ok(!ORTAK.protokolHesapla().acik.length && !AKIS.uzlasmaKumesi().kume.length, 'tam uyumda örnek uyuşmazlık yok');
ORTAK.cihazKararlariYaz(tumu12('ggggggkxxxxx'));
ok(AKIS.uzlasmaKumesi().kume.join() === 'N-07', 'aynı sınırda kararsız numune kaybolmaz');
AKIS.yaz('uzlasma', { kume: ['N-07'], kararlar: {} });
const ters = tumu12('xgggggxgxxxx');
ORTAK.cihazKararlariYaz(ters);
AKIS.ureticiKaydiYaz('U-09', ters);
const belge = ORTAK.protokolHesapla();
// DEĞİŞTİ: tek grupta tutarsız ortak kararlar hiç sınır ve referans vermez
ok(belge.gruplar[0].ortak === 'Kararlar tutarsız' && !belge.gecer.length && !belge.gecmez.length &&
  belge.ureticiTutarsiz && belge.tutarsizlar.length === 1, 'tutarsız ortak kararlar sınır ve referans üretmez');
ok(belge.kosullar.some(k => k.metin.includes('1,0 mm geçer')) &&
  !belge.kosullar.some(k => k.metin.includes('kadar')), 'tekil karar korunur, örnek eşik eklenmez');
const oncekiBaglam = AKIS.kararBaglami();
AKIS.yaz('talep', { urun: 'B' });
ok(oncekiBaglam !== AKIS.kararBaglami(), 'aynı üreticiyle yeni talepte eski sekmenin bağlamı geçersiz');
ok(!AKIS.ureticiKaydi() && !AKIS.degerlendirmeBitti() && !AKIS.uzlasma() && ORTAK.cihazKararlariOku(true)['N-02'] === 'gecmez', 'aynı üretici, yeni talep yalnız ticari kayıtları temizler');

AKIS.yaz('gonderim', { baslangic: 1 });
const ilkGonderim = AKIS.kararBaglami();
ORTAK.cihazKararlariYaz(tumu12('ggggggxxxxxx'));
AKIS.ureticiKaydiYaz('U-09', uretK);
AKIS.yaz('gonderim', { baslangic: 1, iletilen: [] });
ok(ilkGonderim === AKIS.kararBaglami() && ORTAK.protokolHesapla(), 'aynı gönderimde güncelleme kararları korur');
AKIS.yaz('gonderim', { baslangic: 2 });
ok(ilkGonderim !== AKIS.kararBaglami() && !AKIS.ureticiKaydi() && !AKIS.degerlendirmeBitti() && !ORTAK.protokolHesapla(), 'yeni gönderimde eski kararlar ve protokol kullanılamaz');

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
