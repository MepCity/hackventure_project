/* Portal ekranları için yeni denetimler (jsdom). Çalıştırma: node portal.js "<app klasörü>"
 * Kapsam: üretici gönderen (yetiştiremediğim iş), öneriyi iletmeme, örnek talep yanıtları,
 * sıradaki adım, talep formu doğrulama ve canlı sayı, boş durum, Baştan başla. */
const path = require('path'), fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const APP = process.argv[2];
const KOK = 'http://localhost:8000/';
const hatalar = [];
let gecen = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'HATA ') + m); if (c) gecen++; else hatalar.push(m); };
const bekle = ms => new Promise(r => setTimeout(r, ms));
let depo = {};
function ac(sayfa) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/navigation/i.test(e.message)) hatalar.push(sayfa + ': ' + e.message); });
  vc.on('error', e => hatalar.push(sayfa + ' console.error: ' + e));
  const html = fs.readFileSync(path.join(APP, 'ortak', sayfa.split(/[?#]/)[0]), 'utf8')
    .replace(/<script src="([^"]+)"><\/script>/g, (m, f) => '<script>' + fs.readFileSync(path.join(APP, 'ortak', f), 'utf8').replace(/<\/script/g, '<\\/script') + '</script>');
  const dom = new JSDOM(html, { url: KOK + 'ortak/' + sayfa, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      Object.keys(depo).forEach(k => w.localStorage.setItem(k, depo[k]));
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.fetch = u => Promise.resolve({ ok: true, json: () => Promise.resolve(JSON.parse(fs.readFileSync(path.join(APP, 'ortak', u.split('?')[0]), 'utf8'))) });
      w.HTMLElement.prototype.scrollIntoView = function () {};
      w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {};
    } });
  return new Promise(r => dom.window.addEventListener('load', () => setTimeout(() => r(dom), 80)));
}
function kapat(d) { const w = d.window; depo = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); depo[k] = w.localStorage.getItem(k); } w.close(); }
const metin = (d, s) => { const e = d.window.document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; };
const temiz = d => { const b = d.window.document.body.cloneNode(true); b.querySelectorAll('script').forEach(x => x.remove()); return !/undefined|NaN|\[object Object\]/.test(b.innerHTML); };
const yaz = (d, id, v) => { const e = d.window.document.getElementById(id); e.value = v; e.dispatchEvent(new d.window.Event('input', { bubbles: true })); e.dispatchEvent(new d.window.Event('change', { bubbles: true })); e.dispatchEvent(new d.window.Event('blur')); };

(async () => {
  let d, doc;

  // ===== 1. Talep formu: doğrulama, canlı sayı, özet =====
  depo = {};
  d = await ac('talep.html?gonderen=alici'); doc = d.window.document;
  ok(/Örnek Alıcı A\.Ş\./.test(metin(d, '#sahip')) && /alıcı/.test(metin(d, '#sahip')), 'talep: gönderen ve rol başlıkta: ' + metin(d, '#sahip'));
  ok(doc.querySelectorAll('input[name="mesafe"]').length === 5 && doc.querySelector('input[name="mesafe"]:checked').value === '250', 'talep: beş uzaklık seçeneği, 250 km seçili');
  ok(/^8 üretici bu işi 250 km içinde yapabilir/.test(metin(d, '#sayi')), 'talep: canlı sayı 250 km\'de 8: ' + metin(d, '#sayi'));
  doc.querySelector('input[name="mesafe"][value="25"]').click();
  ok(/^2 üretici bu işi 25 km içinde/.test(metin(d, '#sayi')), 'talep: 25 km\'de sayı güncellenir: ' + metin(d, '#sayi'));
  yaz(d, 'urun', ''); yaz(d, 'adet', 'yirmi bin'); yaz(d, 'tarih', '2020-01-01');
  doc.getElementById('form').dispatchEvent(new d.window.Event('submit', { cancelable: true, bubbles: true }));
  ok(!doc.getElementById('urunHata').hidden && /Parçanın adını yazın/.test(metin(d, '#urunHata')) && doc.getElementById('urun').getAttribute('aria-invalid') === 'true', 'talep: ürün alanı altında düz hata, aria-invalid');
  ok(/Adedi rakamla yazın/.test(metin(d, '#adetHata')) && /Bu tarih geçti/.test(metin(d, '#tarihHata')), 'talep: adet ve tarih hataları');
  ok(doc.activeElement === doc.getElementById('urun'), 'talep: odak ilk hatalı alanda');
  ok(/3 alan eksik ya da hatalı: ürün, adet, teslim tarihi/.test(metin(d, '#hata')), 'talep: özet hata satırı: ' + metin(d, '#hata'));
  ok(d.window.location.pathname.endsWith('talep.html') && !d.window.localStorage.getItem('ortak.akis.talep'), 'talep: hatalıyken kaydedilmez');
  yaz(d, 'urun', 'Deneme kapak'); yaz(d, 'adet', '5000');
  ok(/1 alan|Bir alan/.test(metin(d, '#hata')) && /teslim tarihi/.test(metin(d, '#hata')), 'talep: özet hata satırı düzeltildikçe güncellenir: ' + metin(d, '#hata'));
  yaz(d, 'tarih', '2027-05-01');
  ok(doc.getElementById('hata').hidden, 'talep: hepsi düzelince özet hata gizlenir');
  yaz(d, 'malzeme', 'PEEK'); await bekle(400);
  ok(/Hiçbir üretici PEEK beyan etmemiş/.test(metin(d, '#sayi')), 'talep: kimsenin beyan etmediği malzeme açıkça söylenir');
  yaz(d, 'malzeme', 'ABS'); await bekle(400);
  ok(/Deneme kapak/.test(metin(d, '#ozet')) && /5\.000/.test(metin(d, '#ozet')) && /25 km/.test(metin(d, '#ozet')), 'talep: özet alanlarla güncel');
  ok(/yüklenmez/.test(metin(d, '#ekNot')), 'talep: ek yüklenmez diyor');
  ok(temiz(d), 'talep: undefined/NaN yok');
  doc.getElementById('form').dispatchEvent(new d.window.Event('submit', { cancelable: true, bubbles: true }));
  const t1 = JSON.parse(d.window.localStorage.getItem('ortak.akis.talep'));
  ok(t1 && t1.maxKm === 25 && t1.gonderen.rol === 'alici' && t1.urun === 'Deneme kapak', 'talep: kaydedildi, maxKm 25, gönderen alıcı');
  kapat(d);

  // ===== 2. Alıcı: 25 km'de PBT yok → boş durum ve genişletme =====
  const t2 = JSON.parse(depo['ortak.akis.talep']); t2.malzeme = 'PBT'; depo['ortak.akis.talep'] = JSON.stringify(t2);
  d = await ac('ureticiler.html'); doc = d.window.document; await bekle(50);
  ok(!doc.getElementById('bosListe').hidden && /25 km içinde PBT beyan eden plastik enjeksiyon üreticisi yok/.test(metin(d, '#bosListe')) && /En yakını U-\d+, \d+ km/.test(metin(d, '#bosListe')), 'boş durum: neden ve en yakını: ' + metin(d, '#bosListe'));
  const gen = doc.getElementById('genislet');
  ok(gen && /km'ye çıkar \(\d+ üretici\)|Sınırı kaldır/.test(gen.textContent), 'boş durum: genişlet düğmesi sayıyla: ' + (gen && gen.textContent));
  gen.click(); await bekle(20);
  ok(doc.querySelectorAll('#liste > li').length > 0 && JSON.parse(d.window.localStorage.getItem('ortak.akis.talep')).maxKm === Number(gen.dataset.km), 'genişletince liste doldu ve talebe yazıldı');
  kapat(d);

  // ===== 3. Üretici gönderen: yetiştiremediğim iş =====
  depo = {};
  d = await ac('talep.html?gonderen=U-09'); doc = d.window.document; await bekle(50);
  ok(/Yetiştiremediğim iş/.test(metin(d, '#baslik')) && /U-09 Dorvanta Plastik/.test(metin(d, '#sahip')) && /üretici/.test(metin(d, '#sahip')), 'üretici kipi: başlık ve gönderen');
  ok(doc.getElementById('yontem').disabled && doc.getElementById('yontem').value === 'plastik enjeksiyon', 'üretici kipi: yöntem kendi yöntemine kilitli');
  ok(/^7 üretici/.test(metin(d, '#sayi')), 'üretici kipi: gönderen sayılmaz (250 km\'de 7): ' + metin(d, '#sayi'));
  doc.getElementById('form').dispatchEvent(new d.window.Event('submit', { cancelable: true, bubbles: true }));
  const t3 = JSON.parse(d.window.localStorage.getItem('ortak.akis.talep'));
  ok(t3.gonderen.rol === 'uretici' && t3.gonderen.id === 'U-09', 'üretici kipi: gönderen kaydedildi');
  kapat(d);
  d = await ac('ureticiler.html'); doc = d.window.document; await bekle(50);
  const ids = [...doc.querySelectorAll('#liste > li')].map(l => l.dataset.id);
  ok(ids.length === 7 && ids.indexOf('U-09') < 0, 'alıcı ekranı: gönderen üretici listede yok: ' + ids.join());
  ok(/U-09 Dorvanta Plastik/.test(metin(d, '#sahip')), 'alıcı ekranı: talebi açan gösteriliyor');
  doc.getElementById('gonder').click(); await bekle(20);
  kapat(d);
  d = await ac('uretici.html'); doc = d.window.document; await bekle(40);
  ok(!doc.getElementById('acilanAlani').hidden && !doc.querySelector('.kutu-satir[data-anahtar="canli"]'), 'U-09: "Açtığınız talep" var, kendi talebi gelen kutusunda yok');
  kapat(d);
  d = await ac('uretici.html'); doc = d.window.document; await bekle(40);
  doc.querySelector('#kimDugmeleri [data-id="U-10"]').click(); await bekle(20);
  ok(doc.querySelector('.kutu-satir[data-anahtar="canli"]') && /U-09 Dorvanta Plastik/.test(metin(d, '.gonderen')), 'U-10: canlı talepte gönderen U-09: ' + metin(d, '.gonderen'));
  doc.querySelector('.eylem[data-panel="oneri"]').click();
  const sec = [...doc.querySelectorAll('.tanidik-listesi input[type=radio]')].map(i => i.value);
  ok(sec.indexOf('U-09') < 0 && sec.indexOf('U-10') < 0, 'U-10: öneri listesinde gönderen ve kendisi yok');
  const r0 = doc.querySelector('.tanidik-listesi input[type=radio]');
  ok(r0.getAttribute('aria-labelledby') && doc.getElementById(r0.getAttribute('aria-labelledby').split(' ')[0]) && r0.getAttribute('aria-describedby'), 'tanıdık radyoları: ad ve açıklama bağlı');
  kapat(d);
  d = await ac('index.html');
  ok(!d.window.document.getElementById('surdurAlani').hidden && /U-09 Dorvanta Plastik/.test(metin(d, '#surdurMetin')), 'giriş: sürdür satırı talebi açanı söylüyor: ' + metin(d, '#surdurMetin'));
  kapat(d);

  // ===== 4. Senaryo önerisi: İletme (reddet) ve geri alma =====
  depo = {};
  d = await ac('ureticiler.html'); doc = d.window.document; await bekle(40);
  doc.getElementById('gonder').click();
  await bekle(3400);
  const li03 = () => doc.querySelector('#liste > li[data-id="U-03"]');
  ok(li03() && li03().classList.contains('oneri') && li03().querySelector('.iletme'), 'öneri: U-03 onay bekliyor, "İletme" var');
  li03().querySelector('.iletme').click(); await bekle(20);
  let g = JSON.parse(d.window.localStorage.getItem('ortak.akis.gonderim'));
  ok(g.reddedilen.join() === 'U-03' && li03().classList.contains('reddedildi') && /İletilmedi/.test(metin(d, '#liste > li[data-id="U-03"] .yanit')), 'iletme: reddedilen kaydı ve satır durumu');
  ok(!doc.querySelector('#sema .ms-yonlendirme[data-kime="U-03"]'), 'iletme: şemada yönlendirme çizgisi yok');
  ok(!/onayınız gerekir/.test(metin(d, '#gonderimDurumu')), 'iletme: özet artık onay istemiyor');
  li03().querySelector('.talebi-ilet').click(); await bekle(20);
  g = JSON.parse(d.window.localStorage.getItem('ortak.akis.gonderim'));
  ok(g.reddedilen.length === 0 && g.iletilen.some(x => x.id === 'U-03'), '"Yine de ilet": reddedilenden çıktı, iletildi');
  ok(temiz(d), 'üreticiler: temiz');
  kapat(d);

  // ===== 5. Örnek talepler =====
  depo = {};
  d = await ac('uretici.html#ornek-1'); doc = d.window.document; await bekle(40);
  const kutu = [...doc.querySelectorAll('.kutu-satir')].map(b => b.dataset.anahtar + ':' + b.className.replace('kutu-satir ', ''));
  ok(kutu.join() === 'ornek-1:yeni,ornek-2:yanitlandi,ornek-3:oturum', 'kutu: üç örnek, üç durum: ' + kutu.join());
  ok([...doc.querySelectorAll('.kutu-satir .kutu-ornek')].length === 3, 'kutu: her örnek "Örnek talep" işaretli');
  ok(doc.querySelector('.kutu-satir[data-anahtar="ornek-1"]').getAttribute('aria-current') === 'true', 'adresle örnek-1 açık');
  doc.querySelector('.eylem[data-panel="red"], .eylem:nth-child(2)').click();
  const redForm = doc.getElementById('panelRed') || doc.querySelectorAll('#yanitIcerik form')[1];
  redForm.dispatchEvent(new d.window.Event('submit', { cancelable: true, bubbles: true }));
  const oy = JSON.parse(d.window.localStorage.getItem('ortak.uretici.ornekYanitlar') || '{}');
  ok(oy['U-09|ornek-1'] && oy['U-09|ornek-1'].durum === 'yer-yok', 'örnek yanıt ayrı anahtarda');
  ok(!d.window.localStorage.getItem('ortak.uretici.yanitlar') || d.window.localStorage.getItem('ortak.uretici.yanitlar') === '{}', 'örnek yanıt canlı yanıtlara karışmaz');
  ok(doc.querySelector('.kutu-satir[data-anahtar="ornek-1"]').classList.contains('yanitlandi'), 'kutu: örnek-1 yanıtlandı oldu');
  doc.querySelector('.kutu-satir[data-anahtar="ornek-3"]').click();
  ok(/Örnek talep/.test(metin(d, '#korIcerik')) && !doc.querySelector('#korIcerik a'), 'örnek-3: oturum açıldı, değerlendirme bağlantısı yok (örnek)');
  ok(!/puan|skor|%|yıldız/i.test(doc.querySelector('main').textContent), 'üretici: puan/yüzde yok');
  ok(temiz(d), 'üretici: temiz');
  kapat(d);

  // ===== 6. Sıradaki adım ve Baştan başla =====
  d = await ac('index.html'); doc = d.window.document;
  const once = Object.keys(depo).filter(k => k.indexOf('ortak.') === 0);
  ok(once.indexOf('ortak.uretici.ornekYanitlar') >= 0, 'baştan başla öncesi: örnek yanıt anahtarı var');
  doc.getElementById('bastan').click(); doc.getElementById('bastanEvet').click();
  ok(d.window.localStorage.length === 0, 'baştan başla: yeni anahtar dahil hepsi silindi (' + once.join(', ') + ')');
  ok(doc.getElementById('surdurAlani').hidden, 'baştan sonra "sürdür" gizli');
  kapat(d);
  d = await ac('index.html');
  const AK = d.window.eval('AKIS');
  ok(AK.siradaki() === null && d.window.document.getElementById('surdurAlani').hidden, 'boş depoda sürdürülecek bir şey yok');
  kapat(d);

  d = await ac('degerlendirme.html?juri');
  doc = d.window.document;
  d.window.Storage.prototype.setItem = () => { throw new Error('Kota dolu'); };
  doc.querySelector('.karar.gecer').click();
  await bekle(400);
  ok(metin(d, '#kod') === 'N-02' && /kaydedilemedi/.test(metin(d, 'body')), 'yazılamayan karar sırayı ilerletmez');
  kapat(d);

  depo = { 'ortak.akis.secilen': JSON.stringify({id:'U-09', ad:'Dorvanta'}) };
  d = await ac('hafiza.html');
  doc = d.window.document;
  doc.querySelector('[value=kabul]').click();
  const storage = d.window.Storage.prototype;
  const asilYaz = storage.setItem;
  storage.setItem = () => { throw new Error('Kota dolu'); };
  doc.getElementById('kaydet').click();
  ok(/kaydedilemedi/.test(metin(d, '#hata')) && doc.querySelector('[value=kabul]').checked, 'hafıza yazılamazsa seçim korunur');
  storage.setItem = asilYaz;
  d.window.localStorage.setItem('ortak.akis.secilen', JSON.stringify({id:'U-20', ad:'Kaldoran'}));
  doc.querySelector('[value=kabul]').click();
  doc.getElementById('kaydet').click();
  ok(!d.window.localStorage.getItem('ortak.akis.hafiza') && /değişti/.test(metin(d, '#hata')), 'eski sekme teslimat yazamaz');
  kapat(d);

  console.log('\n' + gecen + ' denetim geçti.' + (hatalar.length ? '\nHATALAR:\n' + hatalar.join('\n') : '\nHATA YOK'));
  process.exitCode = hatalar.length ? 1 : 0;
})();
