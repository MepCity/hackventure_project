/* Üretici tarafı: sahte DOM'da (jsdom) iki rolün baştan sona yürütülmesi.
 * İki "sekme" aynı anda açık tutulur; birinde değişen localStorage anahtarları
 * öbürüne kopyalanır ve tarayıcıdaki gibi StorageEvent gönderilir. */
const path = require('path'), fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const APP = process.argv[2];
const KOK = 'http://localhost:8000/';
const hatalar = [];
let gecen = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'HATA ') + m); if (c) gecen++; else hatalar.push(m); };
const bekle = ms => new Promise(r => setTimeout(r, ms));

/* Ortak depo: "tarayıcının" localStorage'ı. Her sekme açılırken buradan doldurulur. */
let depo = {};
function ac(sayfa) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/navigation/i.test(e.message)) hatalar.push(sayfa + ': ' + e.message); });
  vc.on('error', e => hatalar.push(sayfa + ' console.error: ' + e));
  const url = KOK + 'ortak/' + sayfa;
  const html = fs.readFileSync(path.join(APP, 'ortak', sayfa.split(/[?#]/)[0]), 'utf8')
    .replace(/<script src="([^"]+)"><\/script>/g, (m, f) => '<script>' + fs.readFileSync(path.join(APP, 'ortak', f), 'utf8').replace(/<\/script/g, '<\\/script') + '</script>');
  const dom = new JSDOM(html, { url, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.TextEncoder = TextEncoder; // Karekod için tarayıcıdaki UTF-8 kodlayıcısı
      Object.keys(depo).forEach(k => w.localStorage.setItem(k, depo[k]));
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.fetch = u => { const p = path.join(APP, 'ortak', u.split('?')[0]); return Promise.resolve({ ok: true, json: () => Promise.resolve(JSON.parse(fs.readFileSync(p, 'utf8'))) }); };
      w.HTMLElement.prototype.scrollIntoView = function () {};
    } });
  dom.ad = sayfa;
  return new Promise(r => dom.window.addEventListener('load', () => setTimeout(() => r(dom), 60)));
}
function anlik(dom) { const w = dom.window, o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; }
/* Kaynak sekmeden depoya ve öbür açık sekmelere: değişen her anahtar için storage olayı */
function esitle(kaynak, ...hedefler) {
  const yeni = anlik(kaynak);
  const anahtarlar = new Set(Object.keys(yeni).concat(Object.keys(depo)));
  const degisen = [...anahtarlar].filter(k => yeni[k] !== depo[k]);
  hedefler.forEach(h => {
    const w = h.window;
    degisen.forEach(k => {
      const eski = w.localStorage.getItem(k);
      if (yeni[k] === undefined) w.localStorage.removeItem(k); else w.localStorage.setItem(k, yeni[k]);
      w.dispatchEvent(new w.StorageEvent('storage', { key: k, oldValue: eski, newValue: yeni[k] === undefined ? null : yeni[k], url: KOK }));
    });
  });
  depo = yeni;
  return degisen;
}
function kapat(dom) { depo = anlik(dom); dom.window.close(); }
const govde = d => { const b = d.window.document.body.cloneNode(true); b.querySelectorAll('script').forEach(x => x.remove()); return b.innerHTML; };
const metin = (d, s) => { const e = d.window.document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; };
const tus = (d, key) => d.window.document.dispatchEvent(new d.window.KeyboardEvent('keydown', { key }));
const gonder = (d, form) => form.dispatchEvent(new d.window.Event('submit', { cancelable: true, bubbles: true }));
const temizMi = d => !/undefined|NaN|\[object Object\]/.test(govde(d));

(async () => {
  let A, U, d, doc;

  // Seramik talebinde de oturum ve basılabilir protokol sabit ABS demo serisini gösterir.
  depo = {
    'ortak.akis.talep': JSON.stringify({ urun: 'Seramik kulp', malzeme: 'Porselen' }),
    'ortak.akis.secilen': JSON.stringify({ id: 'U-09', ad: 'Örnek üretici', malzemeler: ['Porselen'], urunOrnekleri: ['Porselen tabak'] }),
    'ortak.akis.oturum': JSON.stringify({ uretici: 'U-09' })
  };
  d = await ac('oturum.html');
  ok(/Seramik kulp/.test(metin(d, '#aliciEk')) && /siyah ABS kapağın.*A bölgesi.*çizikler.*yer tutucudur/.test(metin(d, '#setAciklama')) &&
    !/Porselen|benzer geçmiş/.test(metin(d, '#setAciklama')), 'oturum: talep ve sabit demo seti ayrı');
  ok(d.window.document.querySelector('a[href="degerlendirme.html?juri"]') &&
    !d.window.document.querySelector('.karekod-svg, script[src="karekod.js"]'), 'oturum: yerel prova bağlantısı ve karekodsuz ekran');
  d.window.eval(`
    const secimler = Object.fromEntries(AKIS.akisSeti().map((kod, i) => [kod, i < 4 ? 'gecer' : 'gecmez']));
    AKIS.ureticiKaydiYaz('U-09', secimler);
    localStorage.setItem('ortak.kararlar', JSON.stringify(secimler));
  `);
  kapat(d);
  d = await ac('protokol.html');
  const basiliSayfalar = [...d.window.document.querySelectorAll('.sayfa')];
  ok(basiliSayfalar.length === 2 && basiliSayfalar.every(sayfa =>
    /ABS, siyah/.test(sayfa.textContent) && /Yüksek parlak/.test(sayfa.textContent) &&
    /Kararlar yalnız bu örnek seri için geçerlidir/.test(sayfa.textContent) &&
    !/Seramik kulp|Porselen/.test(sayfa.textContent)),
  'protokol: iki baskı sayfasında demo kapsamı ve örnek parça malzemesi');
  kapat(d);

  // ================= 0. Boş depo: üretici görünümü =================
  depo = {};
  U = await ac('uretici.html'); doc = U.window.document;
  /* DEĞİŞTİ: boş depoda gelen kutusu canlı talep yok der, örnek talepler açılır */
  ok(/Size gelmiş canlı bir talep yok/.test(metin(U, '.kutu-bos')) && doc.querySelector('.kutu-satir[aria-current="true"]').dataset.anahtar === 'ornek-1', 'boş depo: kutuda "canlı talep yok", ilk örnek talep açık');
  ok(doc.getElementById('kimSecimi').hidden, 'boş depo: kim seçimi gizli');
  ok(metin(U, '#baslik') === 'U-09Dorvanta Plastik', 'boş depo: varsayılan U-09: ' + metin(U, '#baslik'));
  ok(metin(U, '.rol .rol-simdi') === 'Üretici görünümü' && doc.querySelector('.rol a').getAttribute('href') === 'ureticiler.html', 'üretici çizgisi: "Üretici görünümü" şimdiki, alıcıya bağlantı');
  ok(metin(U, '.rol-yazi') === 'Üretici görünümü', 'sayfada düz yazı rol etiketi');
  ok(doc.querySelectorAll('#beyan > div').length === 7 && doc.querySelectorAll('#beyan dt span').length === 7 &&
    [...doc.querySelectorAll('#beyan dt span')].every(s => s.textContent === 'beyan'), 'beyan: 7 satır, her biri "beyan" işaretli');
  /* DEĞİŞTİ: açık olan örnek talep; not onun diliyle */
  ok(/oturum açarsa değerlendirme burada başlar/.test(metin(U, '#korIcerik')), 'boş depo: değerlendirme notu');
  ok(temizMi(U), 'boş depo: undefined/NaN yok');
  kapat(U);

  // ================= 1. Alıcı talebi gönderir; üretici aynı anda açık =================
  depo = {};
  A = await ac('ureticiler.html'); await bekle(100);
  doc = A.window.document;
  ok(metin(A, '.rol .rol-simdi') === 'Alıcı görünümü', 'alıcı: süreç çizgisinde "Alıcı görünümü"');
  ok(doc.querySelectorAll('#liste > li').length === 8, 'alıcı: 250 km\'de 8 üretici (U-10 artık ABS beyan ediyor)');
  doc.getElementById('gonder').click();
  esitle(A);
  U = await ac('uretici.html'); await bekle(60);
  let ud = U.window.document;
  ok(metin(U, '#baslik') === 'U-09Dorvanta Plastik', 'üretici: varsayılan U-09');
  const kimler = [...ud.querySelectorAll('#kimDugmeleri button')].map(b => b.dataset.id);
  ok(!ud.getElementById('kimSecimi').hidden && kimler.join() === 'U-09,U-10,U-01,U-07,U-02,U-20,U-19,U-14', 'üretici: seçici talebin gittiği 8 üretici: ' + kimler.join());
  ok(ud.querySelector('#kimDugmeleri [data-id="U-09"]').getAttribute('aria-pressed') === 'true', 'U-09 basılı');
  console.log('     talep:', metin(U, '#talepAlani'));
  ok(/Parlak siyah ABS kapak/.test(metin(U, '.gelen-urun')) && /plastik enjeksiyon/.test(metin(U, '.talep-kunyesi')) &&
    /20\.000/.test(metin(U, '.talep-kunyesi')) && /01\.03\.2027/.test(metin(U, '.talep-kunyesi')) && /Bursa, Nilüfer/.test(metin(U, '.talep-kunyesi')) &&
    /Size uzaklık ?7 km/.test(metin(U, '.talep-kunyesi')) && !/\.\./.test(metin(U, '#talepAlani')), 'üretici: parça, yöntem, malzeme, adet, tarih, yer, uzaklık');
  ok(/Gönderen: Örnek Alıcı A\.Ş\./.test(metin(U, '.gonderen')), 'üretici: gönderen alıcı');
  ok(ud.querySelectorAll('.eylemler .eylem').length === 3 && [...ud.querySelectorAll('.eylem b')].map(b => b.textContent).join('|') === 'Teklif ver|Karşılayamıyorum|Başka üretici öner', 'üç eylem');
  ok(/Alıcı henüz sizinle kalite oturumu açmadı/.test(metin(U, '#korIcerik')) && !ud.querySelector('#korIcerik a'), 'oturum yokken değerlendirme bağlantısı yok');
  ok(!/puan|skor|%|yıldız|derece/i.test(ud.querySelector('main').textContent), 'üretici: puan/yüzde yok');

  // --- Teklif ver
  ud.querySelector('.eylem[data-panel="teklif"]').click();
  ok(!ud.getElementById('panelTeklif').hidden && ud.querySelector('.eylem[data-panel="teklif"]').getAttribute('aria-expanded') === 'true', 'teklif paneli açıldı');
  ok(ud.activeElement === ud.getElementById('termin'), 'odak termin alanında');
  ud.getElementById('termin').value = '';
  gonder(U, ud.getElementById('panelTeklif'));
  ok(/Termin tarihini yazın/.test(metin(U, '#panelTeklif .hata-satiri')), 'boş termin hatası');
  ud.getElementById('termin').value = '2027-03-10';
  ud.getElementById('teklifNot').value = '  İlk numuneler iki haftada  ';
  gonder(U, ud.getElementById('panelTeklif'));
  ok(metin(U, '#gonderilenBaslik') === 'Teklif verdiniz.' && /10\.03\.2027/.test(metin(U, '.gonderilen')) && /istediği tarihten \(01\.03\.2027\) sonra/.test(metin(U, '.gonderilen')), 'gönderilen: teklif, termin, geç termin notu');
  ok(/İlk numuneler iki haftada/.test(metin(U, '.gonderilen')) && ud.activeElement === ud.getElementById('gonderilenBaslik'), 'not kırpılmış, odak başlıkta');
  ok(ud.querySelector('.surec li.simdi.tamam'), 'üretici çizgisi: "Gelen talep" tamam');
  let degisen = esitle(U, A);
  ok(degisen.join() === 'ortak.uretici.kim,ortak.uretici.yanitlar', 'değişen: ilk açılışta yazılan kimlik ve yanıt: ' + degisen.join());
  let satir09 = metin(A, '#liste > li[data-id="U-09"] .yanit');
  /* DEĞİŞTİ: termin kendi sütununda */
  ok(satir09 === 'Teklif verdi' && /10\.03\.2027/.test(metin(A, '#liste > li[data-id="U-09"] .termin')), 'alıcı (canlı): U-09 "Teklif verdi", termin sütunu 10.03.2027: ' + satir09 + ' | ' + metin(A, '#liste > li[data-id="U-09"] .termin'));
  ok(/Dorvanta Plastik teklif verdi, termin 10\.03\.2027/.test(metin(A, '#canli')), 'alıcı: ekran okuyucu duyurusu: ' + metin(A, '#canli'));
  ok(doc.querySelector('#sema .ms-nokta[data-id="U-09"]').classList.contains('teklif'), 'şema: U-09 dolu nokta');
  doc.querySelector('#liste > li[data-id="U-09"] .satir-dugme').click();
  ok(/İlk numuneler iki haftada/.test(metin(A, '#liste > li[data-id="U-09"] .satir-not')) && /Üretici görünümünde verildi/.test(metin(A, '#ay-U-09')) && doc.querySelector('#liste > li[data-id="U-09"] .satir-eylem .oturum-ac'), 'ayrıntı: not, kaynak; "oturum aç" satırda (DEĞİŞTİ)');
  ok(/1 yanıt geldi/.test(metin(A, '#gonderimDurumu')), 'özet: ' + metin(A, '#gonderimDurumu'));

  // --- Yanıtı geri al
  ud.getElementById('geriAl').click();
  ok(ud.querySelectorAll('.eylem').length === 3 && ud.activeElement === ud.querySelector('.eylem'), 'geri al: üç eylem geri, odak ilk eylemde');
  esitle(U, A);
  satir09 = metin(A, '#liste > li[data-id="U-09"] .yanit');
  ok(satir09 === 'Yanıt bekleniyor', 'alıcı: geri alınca U-09 senaryoya döndü (henüz zamanı gelmedi): ' + satir09);

  // --- Başka üretici öner
  ud.querySelector('.eylem[data-panel="oneri"]').click();
  const secenekler = [...ud.querySelectorAll('.tanidik-listesi input')].map(i => i.value);
  console.log('     tanıdıklar:', secenekler.join(' '));
  ok(secenekler.length > 0 && !secenekler.some(id => kimler.indexOf(id) >= 0), 'öneri listesi: talebi almış olanlar yok');
  ok(secenekler.every(id => /^U-(0[1-9]|1\d|20)$/.test(id)), 'öneri listesi: yalnız plastik enjeksiyon (U-01…U-20)');
  ok(/Talep, yalnız alıcı onaylarsa önerdiğiniz üreticiye iletilir/.test(metin(U, '#panelOneri')), 'öneri: alıcı onayı kuralı yazıyor');
  ok(/ABS beyanı (var|yok)/.test(metin(U, '.tanidik-listesi')) && /size uzaklık/.test(metin(U, '.tanidik-listesi')), 'öneri: malzeme beyanı ve uzaklık');
  gonder(U, ud.getElementById('panelOneri'));
  ok(/Önereceğiniz üreticiyi seçin/.test(metin(U, '#panelOneri .hata-satiri')), 'seçimsiz öneri hatası');
  ud.querySelector('.tanidik-listesi input[value="U-12"]').click();
  ud.getElementById('oneriNot').value = 'Aynı kapağı geçen yıl bastılar';
  gonder(U, ud.getElementById('panelOneri'));
  ok(metin(U, '#gonderilenBaslik') === 'Başka üretici önerdiniz.' && /U-12 Yalkor Plastik/.test(metin(U, '.gonderilen')) && /Onay bekleniyor/.test(metin(U, '.gonderilen')), 'gönderilen: öneri U-12, onay bekleniyor');
  esitle(U, A);
  ok(/Yerim yok ?U-12'yi önerdi/.test(metin(A, '#liste > li[data-id="U-09"] .yanit')), 'alıcı: U-09 "Yerim yok, U-12\'yi önerdi": ' + metin(A, '#liste > li[data-id="U-09"] .yanit'));
  let li12 = doc.querySelector('#liste > li[data-id="U-12"]');
  ok(li12 && li12.classList.contains('oneri') && /U-09 önerdi; talep henüz iletilmedi/.test(metin(A, '#liste > li[data-id="U-12"] .yanit')), 'alıcı: U-12 öneri satırı');
  ok(/Aynı kapağı geçen yıl bastılar/.test(metin(A, '#liste > li[data-id="U-12"] .oneri-eylem')) && doc.querySelector('#liste > li[data-id="U-12"] .talebi-ilet'), 'öneri satırında not ve "Talebi ilet"');
  ok(doc.querySelector('#sema .ms-nokta.oneri[data-id="U-12"]') && doc.querySelector('#sema .ms-yonlendirme.bekliyor'), 'şema: U-12 kesik halka, soluk yönlendirme çizgisi');
  ok(!doc.querySelector('#ay-U-12 .oturum-ac'), 'önerilenle onaysız oturum açılamaz');
  ok(/U-09, U-12'yi önerdi; iletmek için onayınız gerekir/.test(metin(A, '#gonderimDurumu')), 'özet öneriyi söylüyor: ' + metin(A, '#gonderimDurumu'));

  // --- Alıcı onaylar
  doc.querySelector('#liste > li[data-id="U-12"] .talebi-ilet').click();
  li12 = doc.querySelector('#liste > li[data-id="U-12"]');
  ok(li12 && li12.classList.contains('bekliyor') && /Yanıt bekleniyor/.test(metin(A, '#liste > li[data-id="U-12"] .yanit')) && /U-09 yönlendirdi/.test(metin(A, '#liste > li[data-id="U-12"] .etiket-yon')), 'onay: U-12 listede, bekliyor, "U-09 yönlendirdi"');
  ok(!doc.querySelector('#liste > li[data-id="U-12"] .talebi-ilet') && doc.querySelector('#sema .ms-yonlendirme:not(.bekliyor)'), 'onaydan sonra düğme yok; şemada tam yönlendirme çizgisi');
  ok(doc.activeElement === doc.querySelector('.satir-dugme[data-id="U-12"]') && /iletildi/.test(metin(A, '#canli')), 'odak U-12 satırında, duyuru: ' + metin(A, '#canli'));
  ok(/8 üreticiye gönderildi, 1 üreticiye iletildi/.test(metin(A, '#gonderimDurumu')), 'özet: ' + metin(A, '#gonderimDurumu'));
  esitle(A, U);
  ok(/Alıcı onayladı; talep U-12 üreticisine iletildi/.test(metin(U, '.gonderilen')) && /iletim geri alınmaz/.test(metin(U, '.gonderilen')), 'üretici (canlı): onay görünür');

  // --- Üretici görünümünde U-12 olarak
  ud.querySelector('#kimDugmeleri [data-id="U-12"]').click();
  ok(metin(U, '#baslik') === 'U-12Yalkor Plastik' && ud.activeElement === ud.querySelector('#kimDugmeleri [data-id="U-12"]'), 'U-12 seçildi, odak korunur');
  ok(/U-09 Dorvanta Plastik kendisine yer olmadığı için sizi önerdi; alıcı, Örnek Alıcı A\.Ş\., talebi size iletti\. Notu: “?Aynı kapağı/.test(metin(U, '.gonderen')) || /sizi önerdi/.test(metin(U, '.gonderen')), 'U-12: kimin yönlendirdiği: ' + metin(U, '.gonderen'));
  ok(/Size uzaklık ?405 km/.test(metin(U, '.talep-kunyesi')), 'U-12: uzaklık ' + metin(U, '.talep-kunyesi').match(/Size uzaklık ?\d+ km/));
  ud.querySelector('.eylem[data-panel="teklif"]').click();
  ud.getElementById('termin').value = '2027-02-25';
  gonder(U, ud.getElementById('panelTeklif'));
  ok(!/sonra/.test(metin(U, '.gonderilen')), 'erken termin: "sonra" notu yok');
  esitle(U, A);
  /* DEĞİŞTİ: termin kendi sütununda, yönlendiren etiketi üretici hücresinde */
  ok(metin(A, '#liste > li[data-id="U-12"] .yanit') === 'Teklif verdi' && /25\.02\.2027/.test(metin(A, '#liste > li[data-id="U-12"] .termin')) && /U-09 yönlendirdi/.test(metin(A, '#liste > li[data-id="U-12"] .etiket-yon')), 'alıcı: U-12 gerçek teklif + yönlendiren etiketi: ' + metin(A, '#liste > li[data-id="U-12"] .satir-dugme'));
  ok(doc.querySelector('#sema .ms-nokta.teklif[data-id="U-12"]'), 'şema: U-12 dolu');

  // --- Senaryodaki yönlendirme de onay ister (U-01 → U-03, 3,0 sn'de)
  await bekle(3300);
  ok(doc.querySelector('#liste > li.oneri[data-id="U-03"] .talebi-ilet'), 'senaryo: U-01\'in önerisi U-03 de onay bekliyor');
  ok(doc.querySelectorAll('#sema .ms-yonlendirme.bekliyor').length === 1, 'şema: U-01→U-03 soluk çizgi');
  doc.querySelector('#liste > li[data-id="U-03"] .talebi-ilet').click();
  esitle(A, U);
  ok(/Yanıt bekleniyor/.test(metin(A, '#liste > li[data-id="U-03"] .yanit')), 'U-03 iletildi, bekliyor');
  await bekle(1600);
  ok(/^Teklif verdi/.test(metin(A, '#liste > li[data-id="U-03"] .yanit')) && /U-01 yönlendirdi/.test(metin(A, '#liste > li[data-id="U-03"] .etiket-yon')), 'U-03 senaryo teklifi 1,4 sn sonra (etiket üretici hücresinde, DEĞİŞTİ)');
  ok(/ABS beyanı yok/.test(metin(A, '#liste > li[data-id="U-03"] .yer')), 'U-03 ABS beyanı yok yazıyor');
  ok(ud.querySelectorAll('#kimDugmeleri button').length === 10, 'üretici seçici iletilenleri de içerir (10)');

  // --- U-09 tekrar teklif verir, alıcı oturum açar
  ud.querySelector('#kimDugmeleri [data-id="U-09"]').click();
  ud.getElementById('geriAl').click();
  ud.querySelector('.eylem[data-panel="teklif"]').click();
  gonder(U, ud.getElementById('panelTeklif'));
  esitle(U, A);
  await bekle(5200);
  console.log('     son liste:', [...doc.querySelectorAll('#liste > li')].map(l => l.dataset.id + ':' + l.className.replace(' etkin', '')).join(' '));
  console.log('     özet:', metin(A, '#gonderimDurumu'));
  ok(/^Yanıtlar tamam/.test(metin(A, '#gonderimDurumu')), 'yanıtlar tamam');
  ok(doc.querySelectorAll('#sema .ms-yonlendirme').length === 2 && !doc.querySelector('#sema .ms-yonlendirme.bekliyor'), 'şema: iki iletilmiş yönlendirme çizgisi (U-01→U-03 kaldı; U-09→U-12 iletimi geri alınmadı)');
  doc.querySelector('#liste > li[data-id="U-09"] .satir-dugme').click();
  doc.querySelector('#liste > li[data-id="U-09"] .oturum-ac').click(); /* DEĞİŞTİ: düğme satırda */
  ok(JSON.parse(A.window.localStorage.getItem('ortak.akis.secilen')).id === 'U-09', 'alıcı U-09 ile oturum açtı');
  ok(temizMi(A), 'üreticiler: undefined/NaN yok');
  esitle(A, U);
  ok(/Değerlendirmeye başla/.test(metin(U, '#korIcerik')) && ud.querySelector('#korIcerik a').getAttribute('href') === 'degerlendirme.html?rol=uretici', 'üretici (canlı): oturum açılınca "Değerlendirmeye başla"');
  ok(ud.querySelector('.surec a[href="degerlendirme.html?rol=uretici"]'), 'üretici çizgisi: Değerlendirme bağlantı oldu');
  ok(/oturumu kapatmaz/.test(metin(U, '.gonderilen')), 'oturum varken geri alma uyarısı');
  ok(temizMi(U), 'üretici: undefined/NaN yok');
  kapat(A);

  // --- Hafıza satırı üretici ekranında
  const hz = JSON.parse(U.window.localStorage.getItem('ortak.akis.hafiza') || '{}');
  hz['U-09'] = [{ tarih: '01.12.2026', sonuc: 'kismi', tur: 'leke', bolge: 'B', siparis: 'x' }];
  U.window.localStorage.setItem('ortak.akis.hafiza', JSON.stringify(hz));
  U.window.dispatchEvent(new U.window.StorageEvent('storage', { key: 'ortak.akis.hafiza' }));
  ok(/Önceki demo teslimat kaydı \(x\): kısmi ret, B bölgesinde leke/.test(metin(U, '#talepAlani')) &&
    /yalnız siz ve alıcı görürsünüz\. Eşleştirmeyi etkilemez/.test(metin(U, '.gizlilik-notu')), 'hafıza: önceki demo kaydı ve gizlilik notu');
  kapat(U);

  // ================= 2. Üretici kör değerlendirmesi =================
  d = await ac('degerlendirme.html?rol=uretici'); doc = d.window.document;
  ok(metin(d, '#soru') === 'Üretici olarak bu demo numunesine karar verin: geçer mi?', 'üretici kipi: soru metni');
  ok(metin(d, '#toplam') === '12' && metin(d, '.rol .rol-simdi') === 'Üretici görünümü' && metin(d, '.surec-kim') === 'U-09', 'üretici kipi: 12 numune, rol etiketi, U-09');
  ok(!/Alıcı tarafı|Siz/.test(govde(d).replace(/<[^>]+>/g, ' ').replace(/Alıcı görünümü/g, '')), 'üretici kipinde alıcının kararına dair bir şey yok');
  const plan = 'ggggggxxxxxx';
  for (let i = 0; i < 6; i++) { tus(d, plan[i] === 'g' ? '1' : '3'); await bekle(380); }
  kapat(d);
  ok(JSON.parse(depo['ortak.uretici.kararlar']).kararlar['N-06'] === 'gecer' && !depo['ortak.kararlar'], 'yarıda: üretici kaydı ayrı anahtarda; alıcının anahtarı boş');
  // alıcı oturumda ilerlemeyi sayı olarak görür
  d = await ac('oturum.html'); await bekle(40);
  ok(/U-09 üretici görünümünde değerlendiriyor, 6 \/ 12/.test(metin(d, '#ureticiIlerleme')), 'oturum: üretici ilerlemesi ' + metin(d, '#ureticiIlerleme'));
  d.window.document.getElementById('basla').click();
  kapat(d);
  d = await ac('degerlendirme.html?rol=uretici'); doc = d.window.document;
  ok(metin(d, '#sira') === '07', 'yarıda kalan üretici değerlendirmesi 7. numuneden sürer');
  for (let i = 6; i < 12; i++) { tus(d, plan[i] === 'g' ? '1' : '3'); await bekle(380); }
  ok(!doc.getElementById('bitis').hidden && metin(d, '#bitisBaslik') === 'Kararlarınız kaydedildi.' && /Alıcı henüz bitirmedi/.test(metin(d, '#bitisMetin')), 'üretici bitti, alıcı bitmedi: ' + metin(d, '#bitisMetin'));
  ok(doc.getElementById('sonuclar').hidden && !doc.getElementById('geriDon').hidden, 'sonuç bağlantısı yok; üretici ekranına dön var');
  const ureticiSekme = d; esitle(d);

  // ================= 3. Alıcı bitirmeden: sonuçlar kilitli =================
  A = await ac('gri-bolge.html#2'); doc = A.window.document;
  ok(doc.getElementById('sahne').dataset.durum === '1' && doc.querySelector('.durumlar [data-durum="2"]').disabled, 'sahne (akış): üretici bitti, alıcı bitmedi → 1. durumda kilitli');
  ok(/Üretici kararlarını verdi/.test(metin(A, '#durumAlt')) && metin(A, '#surecIleri') === 'Değerlendirmeyi bitir', 'kilit notu ve "Değerlendirmeyi bitir": ' + metin(A, '#durumAlt'));
  tus(A, 'ArrowRight'); tus(A, '2');
  ok(doc.getElementById('sahne').dataset.durum === '1', 'ok tuşu ve 2 tuşu kilidi aşmaz');
  ok(doc.querySelectorAll('.sutun .h-uretici .isaret.bos').length === 12 && /U-09/.test(metin(A, '.etiketler .h-uretici')), '1. durum: üretici satırı 12 gizli işaret, etiket U-09');
  ok(!doc.querySelector('.sutun .h-uretici .isaret.gecer, .sutun .h-uretici .isaret.gecmez'), '1. durumda üretici kararı görünmez');
  kapat(A);
  A = await ac('uzlasma.html');
  ok(A.window.document.getElementById('duzen').hidden && /Uzlaşma iki taraf da 12 numuneye karar verince açılır/.test(metin(A, '#altBaslik')), 'uzlaşma kilitli: ' + metin(A, '#altBaslik'));
  kapat(A);
  A = await ac('protokol.html');
  ok(/iki taraf da/.test(metin(A, '.protokol-ekran-notu')) && !A.window.document.querySelector('.sayfa'), 'kilitliyken örnek protokol gösterilmez');
  kapat(A);
  d = await ac('gri-bolge.html?sahne#2');
  ok(d.window.document.getElementById('sahne').dataset.durum === '2' && !/U-09/.test(metin(d, '.etiketler .h-uretici')), 'sahne kipi kilitlenmez; bekliyorken üretici satırı örnek veri');
  kapat(d);

  // ================= 4. Alıcı değerlendirir; sahne gerçek kararları kullanır =================
  A = await ac('degerlendirme.html'); doc = A.window.document;
  ok(metin(A, '#soru') === 'Alıcı olarak karar verin: bu numune geçer mi?' && metin(A, '.rol .rol-simdi') === 'Alıcı görünümü', 'alıcı kipi: soru ve rol etiketi');
  const aPlan = 'ggggxxxxxxxx';
  for (let i = 0; i < 12; i++) { tus(A, aPlan[i] === 'g' ? '1' : '3'); await bekle(380); }
  ok(/Üretici de bitirdi/.test(metin(A, '#bitisMetin')), 'alıcı bitişi: ' + metin(A, '#bitisMetin'));
  // üretici sekmesi canlı: "Sonuçları gör" açılır
  esitle(A, ureticiSekme);
  ok(/Alıcı da bitirdi/.test(metin(ureticiSekme, '#bitisMetin')) && !ureticiSekme.window.document.getElementById('sonuclar').hidden &&
    ureticiSekme.window.document.getElementById('sonuclar').getAttribute('href') === 'gri-bolge.html#2', 'üretici bitişi ticari sonuca gider');
  kapat(A);

  A = await ac('gri-bolge.html#2'); doc = A.window.document;
  ok(doc.getElementById('sahne').dataset.durum === '2', 'sahne 2. durum açıldı');
  const ureticiIsaret = [...doc.querySelectorAll('.sutun')].sort((a,b)=>a.dataset.i-b.dataset.i).map(e => e.querySelector('.h-uretici .isaret').classList[1]);
  ok(ureticiIsaret.join() === 'gecer,gecer,gecer,gecer,gecer,gecer,gecmez,gecmez,gecmez,gecmez,gecmez,gecmez', 'üretici satırı gerçek kararlar (6 geçer)');
  ok(/U-09/.test(metin(A, '.etiketler .h-uretici')), 'üretici etiketi U-09');
  // DEĞİŞTİ: tek seri; iki tarafın sınır çizgisi ve gri bölge gerçek kararlardan geri geldi
  const ADIM = 136, x = k => 'translateX(' + (k * ADIM - 3) + 'px)';
  ok(!doc.getElementById('cizgiU').hidden && !doc.getElementById('cizgiA').hidden &&
    doc.getElementById('cizgiA').style.transform === x(4) && doc.getElementById('cizgiU').style.transform === x(6), 'ticari: alıcı çizgisi N-04|N-05, üretici çizgisi N-06|N-07 arasında');
  const kesit = doc.getElementById('kesit');
  ok(!kesit.hidden && kesit.style.transform === x(4) && kesit.style.width === (2 * ADIM) + 'px' && metin(A, '#olcuSayi') === '2 numune', 'ticari: gri bölge taraması N-05, N-06 üzerinde, "2 numune"');
  const disarida = [...doc.querySelectorAll('.sutun')].filter(e => !e.classList.contains('disarida')).map(e => e.querySelector('.kunye-kod').textContent);
  ok(disarida.join() === 'N-05,N-06', 'ticari: yalnız gri bölgedeki numuneler öne çıkar: ' + disarida.join());
  console.log('     özet:', metin(A, '#ozet'), '| alıcı çizgisi', doc.getElementById('cizgiA').style.transform);
  ok(/Alıcı: 1,8 mm \(N-04\) geçer, 2,2 mm \(N-05\) geçmez\./.test(metin(A, '#gruplar')) && /Üretici, U-09: 2,6 mm \(N-06\) geçer/.test(metin(A, '#gruplar')) &&
    /Gri bölge: N-05 \(2,2 mm\), N-06 \(2,6 mm\)/.test(metin(A, '#gruplar')) && /2 uyuşmazlık/.test(metin(A, '#ozet')), 'taraf başına tek sınır cümlesi ve uyuşmazlık özeti');
  ok(doc.querySelector('.katilim').hidden, 'ticari: katılımcı sayacı gizli');
  ok(/Çizik ?uzunluğu, mm/.test(metin(A, '.etiketler .h-gorsel')) && !/şiddet/i.test(metin(A, '.matris')), 'ticari: eksen ölçüyle adlandırılır');
  ok(/2 uyuşmazlık · 0 çözüldü · 2 açık · Çözüm oranı %0/.test(metin(A, '#durumAlt')), 'gri bölge ilk uyuşmazlıkları gösterir');
  tus(A, '3');
  ok(doc.getElementById('sahne').dataset.durum === '2' && /U-09/.test(metin(A, '.etiketler .h-uretici')) &&
    doc.querySelector('[data-durum="3"]').disabled, 'ticari akışta 3 tuşu örnek ikinci turu açamaz');
  d = await ac('gri-bolge.html?sahne#3');
  ok(d.window.document.getElementById('sahne').dataset.durum === '3' && /Örnek veri/.test(metin(d, '#durumAlt')) &&
    !/U-09/.test(metin(d, '.etiketler .h-uretici')), 'sahne örnek ikinci turu korur');
  // YENİ: sahne de tek seri; 3. durumda gri bölge 1 numune, tutarsız K6 işaretli
  ok(metin(d, '#olcuSayi') === '1 numune' && /K6 ?tutarsız/.test(metin(d, '.etiketler')) && /Çizik ?uzunluğu, mm/.test(metin(d, '.etiketler .h-gorsel')), 'sahne 3: gri bölge 1 numune, K6 tutarsız, eksen ölçü');
  kapat(d);
  tus(A, '2');
  // üretici başka sekmede tutarsız kararla yeniden değerlendirir → sahne canlı
  const ud2 = ureticiSekme.window.document;
  ud2.getElementById('yeniden').click();
  const tPlan = 'ggxgggxxxxxx';
  for (let i = 0; i < 12; i++) { tus(ureticiSekme, tPlan[i] === 'g' ? '1' : '3'); await bekle(380); }
  esitle(ureticiSekme, A);
  ok(doc.getElementById('kesit').hidden && /3 uyuşmazlık/.test(metin(A, '#ozet')), 'canlı uyuşmazlık sayısı');
  // DEĞİŞTİ: N-03 ile N-04 aynı grupta; tutarsız üreticiye çizgi çizilmez, nedeni yazılır
  ok(doc.getElementById('cizgiU').hidden && !doc.getElementById('cizgiA').hidden &&
    /Üretici, U-09: N-03 \(1,4 mm\) için geçmez, daha uzun N-04 \(1,8 mm\) için geçer\. Bu kararlardan tek bir sınır çıkmıyor/.test(metin(A, '#gruplar')), 'tutarsız üretici: çizgi yok, nedeni düz cümleyle');
  kapat(A);
  A = await ac('uzlasma.html');
  console.log('     uzlaşma (tutarsız):', metin(A, '#altBaslik'), '| küme', [...A.window.document.querySelectorAll('#serit b')].map(b => b.textContent).join());
  // DEĞİŞTİ: tek grup; üreticinin tutarsızlığı uzlaşmada da görünür
  ok(/Üretici: Kararlar tutarsız/.test(metin(A, '#sira')) && /Alıcı: 1,8 mm geçer/.test(metin(A, '#sira')) && /Üretici, U-09/.test(metin(A, '#tarafKararlari')), 'uzlaşmada tutarsız tarafa sınır verilmez: ' + metin(A, '#sira'));
  kapat(A);
  A = await ac('protokol.html');
  // DEĞİŞTİ: tek grupta ortak sınır açık kalanlar dışarıda olduğu için yazılmaz; üreticinin tutarsızlığı belgede
  ok(/Karar açık/.test(metin(A, '#kosullar')) && /Üreticinin ilk değerlendirmedeki kararları çizik uzunluğu sırasına göre tutarlı değil/.test(metin(A, '#tutarsizNot')) &&
    !A.window.document.querySelector('.protokol-ekran-notu'), 'protokol: tutarsız üretici bildirilir, yapay sınır yok');
  ok(temizMi(A), 'protokol temiz');
  kapat(A);
  // tutarlıya dön, uzlaş, protokol
  ud2.getElementById('yeniden').click();
  for (let i = 0; i < 12; i++) { tus(ureticiSekme, plan[i] === 'g' ? '1' : '3'); await bekle(380); }
  kapat(ureticiSekme);
  A = await ac('uzlasma.html'); doc = A.window.document;
  ok([...doc.querySelectorAll('#serit b')].map(b => b.textContent).join() === 'N-05,N-06', 'uzlaşma kümesi gerçek kararlardan: N-05,N-06');
  ok(/Üretici, U-09 ?GEÇER/.test(metin(A, '#tarafKararlari')), 'uzlaşma: N-05 için üretici U-09 GEÇER: ' + metin(A, '#tarafKararlari'));
  const asilYaz = A.window.Storage.prototype.setItem;
  A.window.Storage.prototype.setItem = () => { throw new Error('Kota dolu'); };
  doc.querySelector('#ortakKararlar [data-karar="gecmez"]').click();
  ok(!doc.getElementById('kayitHatasi').hidden && /0 çözüldü/.test(metin(A, '#verimlilik')), 'yazılamayan uzlaşma çözülmüş görünmez');
  A.window.Storage.prototype.setItem = asilYaz;
  doc.querySelector('#ortakKararlar [data-karar="gecer"]').click();
  ok(/1 çözüldü · 1 açık · Çözüm oranı %50/.test(metin(A, '#verimlilik')), 'uzlaşma ilk kararla güncellenir');
  doc.getElementById('sonraki').click();
  doc.querySelector('#ortakKararlar [data-karar="gecmez"]').click();
  doc.getElementById('sonraki').click();
  kapat(A);
  A = await ac('protokol.html');
  ok(/2 çözüldü · 0 açık · Çözüm oranı %100/.test(metin(A, '#refGiris')), 'protokol tam çözümü gösterir');
  ok(!/İmzalı/.test(metin(A, '#revizyonlar')) && /İmza bekliyor/.test(metin(A, '#revizyonlar')), 'ticari protokole örnek imza taşınmaz');
  console.log('     revizyon:', metin(A, '#revizyonlar'));
  console.log('     referanslar:', [...A.window.document.querySelectorAll('.ref .ref-no')].map(r => r.textContent).join(' '));
  // DEĞİŞTİ: Rev. A tek grupta iki tarafın sınırını ölçüyle verir
  ok(/Alıcı 1,8 mm'ye kadar geçer dedi; üretici 2,6 mm'ye kadar geçer dedi; 2 uyuşmazlık \(N-05, N-06\)/.test(metin(A, '#revizyonlar')) && /geçer N-05; geçmez N-06/.test(metin(A, '#revizyonlar')), 'protokol revizyonları gerçek turdan ve uzlaşmadan');
  // YENİ: referanslar ve ortak sınır maddesi dolu
  ok([...A.window.document.querySelectorAll('.ref .ref-no')].map(r => r.textContent).join(' ') === 'R1N-03 R2N-04 R3N-05 R4N-06 R5N-07 R6N-08' &&
    /2,2 mm'ye kadar çizik geçer; 2,6 mm ve daha uzunu geçmez/.test(metin(A, '#kosullar')) && /En uzun ortak geçer 2,2 mm \(N-05\)/.test(metin(A, '#referanslar')), 'protokol: referanslar ve sınır maddesi dolu');
  ok(temizMi(A), 'protokol temiz');
  kapat(A);

  // ================= 5. Giriş ve Baştan başla =================
  A = await ac('index.html'); doc = A.window.document;
  /* DEĞİŞTİ: iki eşit giriş yolu */
  ok(/^Üreticiyim, gelen taleplere bakacağım/.test(metin(A, 'a.giris-yol[href="uretici.html"]')) && /^Parça ürettireceğim/.test(metin(A, 'a.giris-yol[href^="talep.html"]')), 'giriş: iki yol');
  ok(/üretici görünümündekiler dahil/.test(metin(A, '#onaySorusu')), 'onay sorusu üretici kayıtlarını da söylüyor');
  const once = Object.keys(anlik(A)).filter(k => k.indexOf('ortak.uretici.') === 0);
  doc.getElementById('bastan').click(); doc.getElementById('bastanEvet').click();
  ok(once.length >= 3 && A.window.localStorage.length === 0, 'baştan başla: ' + once.join(', ') + ' dahil hepsi silindi');
  kapat(A);

  // ================= 6. Boş depoyla bütün sayfalar =================
  for (const s of ['uretici.html', 'degerlendirme.html?rol=uretici', 'ureticiler.html', 'oturum.html', 'degerlendirme.html', 'degerlendirme.html?juri', 'gri-bolge.html', 'gri-bolge.html?sahne', 'uzlasma.html', 'protokol.html', 'hafiza.html', 'talep.html', 'index.html']) {
    depo = {}; d = await ac(s); await bekle(80);
    ok(temizMi(d), 'boş depoyla ' + s + ' açıldı, undefined/NaN yok');
    if (s === 'degerlendirme.html?juri') ok(!d.window.document.querySelector('.surec') && /Alıcı olarak/.test(metin(d, '#soru')), 'jüri kipi değişmedi');
    kapat(d);
  }

  console.log('\n' + gecen + ' denetim geçti.' + (hatalar.length ? '\nHATALAR:\n' + hatalar.join('\n') : '\nHATA YOK'));
  process.exitCode = hatalar.length ? 1 : 0;
})();
