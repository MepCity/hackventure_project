/*
 * veri.js — ortak sürüm
 * Üç ekranın tek veri kaynağı: örnek veri, görsel kaynağı ayarı, ortak hesaplar
 * (sınır, çoğunluk, gri bölge, protokol), yer tutucu çizimi, parça kesiti ve
 * kâğıt üstü karar simgeleri. Sayfalar yalnız okur; hiçbir sayfa kendi verisini tutmaz.
 */
'use strict';

/* ------------------------------------------------------------------
 * GÖRSEL KAYNAĞI: gerçek fotoğraflara geçiş yalnız buradan yapılır.
 * gercekFotograf: true yapılınca her numune için
 * klasor + kod + uzanti (ör. gorseller/N-01.jpg) yüklenir ve
 * "YER TUTUCU" ibaresi kalkar. Üç ekran da bu ayarı kullanır.
 * ------------------------------------------------------------------ */
const GORSEL_AYARI = {
  gercekFotograf: false,
  klasor: 'gorseller/',
  uzanti: '.jpg'
};

/* Karar dizgileri: g = gecer, k = kararsiz, x = gecmez. Sıra N-01 … N-12.
 * Boşluklar yalnız okumayı kolaylaştırır. Ortaya çıkan nesne şartnamedeki
 * biçimdedir: { "N-01": "gecer", ... } */
const KODLAR = ['N-01', 'N-02', 'N-03', 'N-04', 'N-05', 'N-06',
                'N-07', 'N-08', 'N-09', 'N-10', 'N-11', 'N-12'];
function kararlariAc(dizgi) {
  const harf = { g: 'gecer', k: 'kararsiz', x: 'gecmez' };
  const temiz = dizgi.replace(/\s+/g, '');
  const sonuc = {};
  for (let i = 0; i < temiz.length; i++) sonuc[KODLAR[i]] = harf[temiz[i]];
  return sonuc;
}

const VERI = {
  urun: {
    ad: 'Kapak',
    tanim: 'Parlak siyah ABS kapak',
    cap: 'Ø64 mm',
    malzeme: 'ABS, siyah',
    yuzey: 'Yüksek parlak'
  },

  /* Tek seri: bütün numuneler aynı kusur türü (çizik) ve aynı bölge (A, görünen ön yüz).
   * Sıra ölçülen çizik uzunluğudur; siddet bu sıranın numarasıdır (1 en kısa).
   * Uzunluklar olası anlaşmazlık aralığında (yaklaşık 1,5…3,5 mm) sıklaşır.
   * Başka kusur türleri ve bölgeler ileride kendi numuneleriyle ayrı seri olur;
   * gruplama mantığı (ORTAK.numuneGruplari) bunun için duruyor.
   * logo: true olan numunede yer tutucu, ön yüzdeki kabartma logoyu da çizer. */
  numuneler: [
    { kod: 'N-01', tur: 'cizik', bolge: 'A', siddet: 1,  olcu: '0,5 mm', aciklama: 'Kenara yakın, saç teli inceliğinde kısa çizik' },
    { kod: 'N-02', tur: 'cizik', bolge: 'A', siddet: 2,  olcu: '1,0 mm', aciklama: 'Logodan uzakta, ince ve sığ çizik' },
    { kod: 'N-03', tur: 'cizik', bolge: 'A', siddet: 3,  olcu: '1,4 mm', aciklama: 'Alt kenar yakınında ince çizik' },
    { kod: 'N-04', tur: 'cizik', bolge: 'A', siddet: 4,  olcu: '1,8 mm', aciklama: 'Ortada, yalnız yan ışıkta görünen çizik' },
    { kod: 'N-05', tur: 'cizik', bolge: 'A', siddet: 5,  olcu: '2,2 mm', aciklama: 'Logodan uzakta, kenar yakınında çizik' },
    { kod: 'N-06', tur: 'cizik', bolge: 'A', siddet: 6,  olcu: '2,6 mm', aciklama: 'Ön yüzün ortasında düz çizik' },
    { kod: 'N-07', tur: 'cizik', bolge: 'A', siddet: 7,  olcu: '3,0 mm', aciklama: 'Üst kenara yakın, hafif kıvrık çizik' },
    { kod: 'N-08', tur: 'cizik', bolge: 'A', siddet: 8,  olcu: '3,5 mm', aciklama: 'Logo çevresinde ince çizik', logo: true },
    { kod: 'N-09', tur: 'cizik', bolge: 'A', siddet: 9,  olcu: '4,2 mm', aciklama: 'Ortada, ışıkta belirgin uzun çizik' },
    { kod: 'N-10', tur: 'cizik', bolge: 'A', siddet: 10, olcu: '5,0 mm', aciklama: 'Logo çevresinde belirgin çizik', logo: true },
    { kod: 'N-11', tur: 'cizik', bolge: 'A', siddet: 11, olcu: '6,2 mm', aciklama: 'Kenardan ortaya uzanan derin çizik' },
    { kod: 'N-12', tur: 'cizik', bolge: 'A', siddet: 12, olcu: '8,0 mm', aciklama: 'Ön yüzü boydan geçen derin çizik' }
  ],

  /* Aşağıdakiler yalnız sahne kipinin (?sahne) örnek verisidir; ticari akışta
   * yalnız gerçek alıcı ile gerçek üreticinin kararları sayılır.
   * İlk tur. Üretici 3,5 mm'ye kadar (N-01…N-08) geçer, sonrası geçmez (tutarlı). */
  uretici: kararlariAc('gggg gggg xxxx'),

  /* Alıcı tarafı, 8 katılımcı. Çoğunluk 1,8 mm'ye kadar (N-01…N-04) geçer,
   * 2,2…3,0 mm (N-05…N-07) bölünmüş, 3,5 mm ve üstü geçmez. Gri bölge N-05…N-08.
   * K6 tutarsız: 1,4 mm'ye (N-03) geçmez deyip daha uzun N-04, N-06 ve 5,0 mm'lik N-10'a geçer demiş. */
  katilimcilar: [
    { ad: 'K1', kararlar: kararlariAc('gggg ggkx xxxx') },
    { ad: 'K2', kararlar: kararlariAc('gggg gggx xxxx') },
    { ad: 'K3', kararlar: kararlariAc('gggg kxxx xxxx') },
    { ad: 'K4', kararlar: kararlariAc('gggg gggg kxxx') },
    { ad: 'K5', kararlar: kararlariAc('gggk xxxx xxxx') },
    { ad: 'K6', kararlar: kararlariAc('ggxg kgxk xgxx') },
    { ad: 'K7', kararlar: kararlariAc('gggg xxxx xxxx') },
    { ad: 'K8', kararlar: kararlariAc('gggg kkkx xxxx') }
  ],

  /* İkinci tur (örnek; uzlaşma sonrası). Alıcı çoğunluğu 2,2 mm'ye (N-05), üretici
   * 2,6 mm'ye (N-06) kadar geçer. Gri bölgede yalnız N-06 kalır; kapanmaz. K6 hâlâ tutarsız (N-10). */
  ikinciTur: {
    uretici: kararlariAc('gggg ggxx xxxx'),
    katilimcilar: [
      { ad: 'K1', kararlar: kararlariAc('gggg gkxx xxxx') },
      { ad: 'K2', kararlar: kararlariAc('gggg ggxx xxxx') },
      { ad: 'K3', kararlar: kararlariAc('gggg gxxx xxxx') },
      { ad: 'K4', kararlar: kararlariAc('gggg ggkx xxxx') },
      { ad: 'K5', kararlar: kararlariAc('gggg kxxx xxxx') },
      { ad: 'K6', kararlar: kararlariAc('gggg gkxx xgxx') },
      { ad: 'K7', kararlar: kararlariAc('gggg xxxx xxxx') },
      { ad: 'K8', kararlar: kararlariAc('gggg gkxx xxxx') }
    ]
  },

  /* Jüri telefonda bu altı numuneyi görür: kısadan uzuna 1,0 / 1,8 / 2,2 / 3,0 / 4,2 / 6,2 mm.
   * canli/sunucu.py içindeki SET bununla aynı olmalı (testler/test_canli.py denetler). */
  juriSeti: ['N-02', 'N-04', 'N-05', 'N-07', 'N-09', 'N-11'],

  /* Protokolün elle yazılan kısmı. Referans görseller, açık uyuşmazlıklar,
   * revizyon açıklamaları ve koşulların atıfları buradan değil, kararlardan hesaplanır. */
  protokol: {
    belgeNo: 'KP-0142',
    belgeAdi: 'Kalite protokolü',
    belgeAlt: 'Görsel kusur kabul sınırları',
    alici: 'Örnek Alıcı A.Ş.',
    uretici: 'Örnek Plastik Ltd. Şti.',
    /* tur: açıklamanın hangi turun kararlarından üretileceği */
    revizyonlar: [
      { rev: 'A', tarih: '18.12.2026', tur: 1, onay: 'İmzalı' },
      { rev: 'B', tarih: '19.12.2026', tur: 2, onay: 'İmza bekliyor' }
    ],
    /* Koşul metinleri taraflarca yazılır. dayanak: koşulun dayandığı numuneler;
     * protokolde referans numarasına (R…) ya da uyuşmazlık numarasına (U…) çevrilir.
     * karar: metnin her dayanak numune için söylediği karar. Uzlaşma ekranında
     * (uzlasma.html) bir numuneye bundan farklı ortak karar verilirse bu madde
     * protokolden düşer; yerine ortak karardan üretilen madde gelir. */
    kosullar: [
      { metin: "A bölgesinde 2,2 mm'ye kadar tek çizik geçer.", dayanak: ['N-05'], karar: { 'N-05': 'gecer' } },
      { metin: 'A bölgesinde 3,0 mm ve daha uzun çizik geçmez.', dayanak: ['N-07'], karar: { 'N-07': 'gecmez' } },
      { metin: '2,6 mm çizik için sınır açık; karar verilene kadar bu parçalar ayrı kutuda bekletilir ve sevk edilmez.', dayanak: ['N-06'], karar: { 'N-06': 'acik' } },
      { metin: 'Logo çevresi 10 mm içinde hiçbir çizik geçmez.', dayanak: ['N-08'], karar: { 'N-08': 'gecmez' } },
      { metin: 'Ölçü, çiziğin görünen uzunluğudur. Bu protokol yalnız A bölgesindeki çiziği kapsar; başka kusur türü ya da bölge ayrı numune serisiyle değerlendirilir.', dayanak: [], karar: {} }
    ],
    degerlendirme: [
      { ad: 'Bakış mesafesi', deger: '50 cm' },
      { ad: 'Bakış süresi', deger: '5 sn', ek: 'numune başına' },
      { ad: 'Aydınlatma', deger: '1000 lüks' }
    ],
    uyusmazlikAdimi: 'Aynı kalıptan iki ek numune, 30° yan ışıkla yeniden değerlendirilecek.'
  }
};


/* ------------------------------------------------------------------
 * ORTAK: üç ekranın paylaştığı hesaplar ve çizimler
 * ------------------------------------------------------------------ */
const ORTAK = {
  depoAnahtari: 'ortak.kararlar',

  turAdi: { cizik: 'çizik', capak: 'çapak', leke: 'leke' },
  bolgeAdi: { A: 'görünen ön yüz', B: 'yan yüz', C: 'görünmeyen iç yüz' },
  kararAdi: { gecer: 'GEÇER', kararsiz: 'KARARSIZ', gecmez: 'GEÇMEZ' },
  kararKucuk: { gecer: 'geçer', kararsiz: 'kararsız', gecmez: 'geçmez', bolunmus: 'bölünmüş' },

  kacis(m) {
    return String(m).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  },

  numune(kod) {
    return VERI.numuneler.find(n => n.kod === kod) || null;
  },

  sirali() {
    return VERI.numuneler.slice().sort((a, b) => a.siddet - b.siddet);
  },

  gecerliKarar(k) {
    return k === 'gecer' || k === 'kararsiz' || k === 'gecmez';
  },

  juriAnahtari: 'ortak.juri.kararlar',

  // Eski ortak anahtarda yalnız jüri kodları varsa ticari oy sayma.
  // Alıcı sıralı ilerlediğinden ilk kararı her zaman N-01'dir.
  eskiJuriyiAyir() {
    const eski = AKIS._okuTam(this.depoAnahtari);
    if (!AKIS.nesneMi(eski)) return;
    const kodlar = Object.keys(eski);
    if (kodlar.length && kodlar.every(k => VERI.juriSeti.includes(k))) {
      if (AKIS._okuTam(this.juriAnahtari) || AKIS._yazTam(this.juriAnahtari, eski))
        AKIS._silTam(this.depoAnahtari);
    }
  },

  cihazKararlariOku(juri = false) {
    this.eskiJuriyiAyir();
    try {
      const ham = localStorage.getItem(juri ? this.juriAnahtari : this.depoAnahtari);
      const o = ham ? JSON.parse(ham) : {};
      return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
    } catch (e) {
      return {};
    }
  },

  cihazKararlariYaz(o, juri = false) {
    try {
      localStorage.setItem(juri ? this.juriAnahtari : this.depoAnahtari, JSON.stringify(o));
      return true;
    } catch (e) {
      return false;
    }
  },

  /* Şiddet sırasına dizilmiş kararlardan tek bir "buraya kadar geçer" sınırı çıkar.
   * Geçmez denmiş bir numuneden daha ağır birine geçer denmişse sınır yoktur;
   * yapay sınır üretilmez. KARARSIZ, bölünmüş ve boş kararlar sıralamayı bozmaz.
   * Dönüş: { tutarli: true, sinir: k }  (ilk k numune geçer tarafında)
   *     ya { tutarli: false, gecmez: i, gecer: j }  (çelişen ilk çift) */
  sinirBul(dizi) {
    let ilkGecmez = -1;
    let sonGecer = -1;
    for (let i = 0; i < dizi.length; i++) {
      const k = dizi[i];
      if (k === 'gecmez') { if (ilkGecmez < 0) ilkGecmez = i; }
      else if (k === 'gecer') {
        if (ilkGecmez >= 0) return { tutarli: false, gecmez: ilkGecmez, gecer: i };
        sonGecer = i;
      }
    }
    return { tutarli: true, sinir: sonGecer + 1 };
  },

  /* Bir turun bütün hesabı. no: 1 ya da 2. cihazDahil: bu cihazın kararı eklensin mi.
   * Çoğunluk: yarıdan fazlası aynı kararı vermişse o karar, yoksa "bolunmus". */
  // Yalnız gözlenen kabul ve ret ölçüleri. Aradaki değerler denenmedi.
  grupSiniri(grup, kararlar) {
    const kabul = [], ret = [];
    for (const n of grup) {
      const m = /^(Ø?)(\d+(?:[,.]\d+)?) mm$/.exec(n.olcu);
      if (!m || m[1] !== (n.tur === 'leke' ? 'Ø' : '') ||
          n.tur !== grup[0].tur || n.bolge !== grup[0].bolge) return 'Ölçüler karşılaştırılamıyor';
      const deger = Number(m[2].replace(',', '.'));
      if (!Number.isFinite(deger)) return 'Ölçü geçersiz';
      if (kararlar[n.kod] === 'gecer') kabul.push({ deger, n });
      else if (kararlar[n.kod] === 'gecmez') ret.push({ deger, n });
      else return 'Karar açık';
    }
    if (!kabul.length || !ret.length) return 'Veri yetersiz';
    const alt = kabul.sort((a,b) => b.deger - a.deger)[0];
    const ust = ret.sort((a,b) => a.deger - b.deger)[0];
    if (alt.deger >= ust.deger) return 'Kararlar tutarsız';
    return { kabul: alt.n, ret: ust.n };
  },
  /* Ölçünün sayısı ("2,2 mm" → 2.2, "Ø3,0 mm" → 3). Okunamazsa NaN. */
  olcuDegeri(n) {
    const m = /(\d+(?:[,.]\d+)?)/.exec(n.olcu || '');
    return m ? Number(m[1].replace(',', '.')) : NaN;
  },
  /* Grup içinde numuneler ölçüye göre küçükten büyüğe dizilir (eşitlikte siddet). */
  numuneGruplari(sira) {
    const gruplar = new Map();
    sira.forEach(n => {
      const ad = this.turAdi[n.tur] + ' · ' + n.bolge;
      if (!gruplar.has(ad)) gruplar.set(ad, { ad, numuneler: [] });
      gruplar.get(ad).numuneler.push(n);
    });
    const v = n => { const d = this.olcuDegeri(n); return Number.isFinite(d) ? d : Infinity; };
    gruplar.forEach(g => g.numuneler.sort((a, b) => v(a) - v(b) || a.siddet - b.siddet));
    return [...gruplar.values()];
  },
  kusurGruplari(t, ortak) {
    if (!t.ureticiGercek) return [];
    const u = Object.fromEntries(t.sira.map((n,i) => [n.kod, t.ureticiDizi[i]]));
    const a = t.katilimcilar[0].kararlar;
    return this.numuneGruplari(t.sira).map(g => {
      const hesap = kararlar => this.grupSiniri(g.numuneler, kararlar);
      g.uretici = hesap(u);
      g.alici = hesap(a);
      if (ortak) g.ortak = this.ortakSinir(g.numuneler, ortak);
      return g;
    });
  },
  /* Ortak kararlardan (uzlaşma sonrası) sınır. Açık kalan numune yalnız en büyük
   * ortak kabul ile en küçük ortak ret arasındaysa sınırı bozmaz; orada açık kalır.
   * Açık numune bu aralığın dışında kalırsa sınır yazılmaz. */
  ortakSinir(grup, kararlar) {
    const verilen = grup.filter(n => kararlar[n.kod] === 'gecer' || kararlar[n.kod] === 'gecmez');
    const s = this.grupSiniri(verilen, kararlar);
    if (typeof s === 'string' || verilen.length === grup.length) return s;
    const alt = this.olcuDegeri(s.kabul), ust = this.olcuDegeri(s.ret);
    const disarida = grup.filter(n => verilen.indexOf(n) < 0)
      .some(n => !(this.olcuDegeri(n) > alt && this.olcuDegeri(n) < ust));
    return disarida ? 'Karar açık' : s;
  },

  /* Ticari sonuç ekranı ve protokol için: tek kusur grubu varsa iki tarafın sınırı
   * ve gri bölge. Sınırı grupSiniri verir (en büyük kabul / en küçük ret);
   * çizgi bu iki numunenin arasına konur. Sınır çıkmayan taraf için çizgi yok,
   * nedeni düz cümleyle döner. Birden çok grup varsa tekGrup: false. */
  ticariSinirlar(t) {
    if (!t || !t.ureticiGercek) return null;
    const gruplar = this.kusurGruplari(t);
    if (gruplar.length !== 1) return { tekGrup: false, gruplar };
    const g = gruplar[0];
    const sira = g.numuneler;
    const u = Object.fromEntries(t.sira.map((n, i) => [n.kod, t.ureticiDizi[i]]));
    const taraf = (sonuc, kararlar) => {
      if (typeof sonuc !== 'string') return { cizgi: true, sinir: sira.indexOf(sonuc.ret), kabul: sonuc.kabul, ret: sonuc.ret };
      const o = { cizgi: false, neden: sonuc };
      const s = this.sinirBul(sira.map(n => kararlar[n.kod] || null));
      if (!s.tutarli) return Object.assign(o, { neden: 'tutarsiz', gecmez: sira[s.gecmez], gecer: sira[s.gecer] });
      const kararsiz = sira.filter(n => kararlar[n.kod] === 'kararsiz');
      if (kararsiz.length) return Object.assign(o, { neden: 'kararsiz', numuneler: kararsiz });
      if (sira.some(n => !this.gecerliKarar(kararlar[n.kod]))) return Object.assign(o, { neden: 'eksik' });
      if (sira.every(n => kararlar[n.kod] === 'gecer')) return Object.assign(o, { neden: 'hepsiGecer' });
      if (sira.every(n => kararlar[n.kod] === 'gecmez')) return Object.assign(o, { neden: 'hepsiGecmez' });
      return o;
    };
    const uretici = taraf(g.uretici, u);
    const alici = taraf(g.alici, t.katilimcilar[0].kararlar);
    let gri = null;
    if (uretici.cizgi && alici.cizgi) {
      const bas = Math.min(uretici.sinir, alici.sinir), son = Math.max(uretici.sinir, alici.sinir);
      gri = { bas, son, adet: son - bas, kodlar: sira.slice(bas, son).map(n => n.kod) };
    }
    return { tekGrup: true, grup: g, sira, uretici, alici, gri };
  },
  /* Bir tarafın sınırı için tek cümle. ad: "Alıcı" ya da "Üretici". */
  sinirCumlesi(ad, s) {
    const nm = n => n.kod + ' (' + n.olcu + ')';
    if (s.cizgi) return ad + ': ' + s.kabul.olcu + ' (' + s.kabul.kod + ') geçer, ' + s.ret.olcu + ' (' + s.ret.kod + ') geçmez.';
    const cizgiYok = ' Bu kararlardan tek bir sınır çıkmıyor; çizgi çizilmedi.';
    switch (s.neden) {
      case 'tutarsiz': return ad + ': ' + nm(s.gecmez) + ' için geçmez, ' + (s.gecer.tur === 'cizik' ? 'daha uzun ' : 'daha büyük ') +
        nm(s.gecer) + ' için geçer.' + cizgiYok;
      case 'kararsiz': return ad + ': ' + s.numuneler.map(nm).join(', ') + ' için kararsız. Kararsız kalınan numune varken sınır çizilmez.';
      case 'hepsiGecer': return ad + ': numunelerin hepsine geçer. Geçmez denen numune olmadığından sınır çıkmıyor.';
      case 'hepsiGecmez': return ad + ': numunelerin hepsine geçmez. Geçer denen numune olmadığından sınır çıkmıyor.';
      case 'eksik': return ad + ': kararlar eksik; sınır çizilmedi.';
      default: return ad + ': ' + s.neden + '.' + cizgiYok;
    }
  },
  sinirMetni(s) {
    return typeof s === 'string' ? s : s.kabul.olcu + ' geçer / ' + s.ret.olcu + ' geçmez';
  },

  // Ticari turda eksik çift için yalnız ilerleme bilgisi döner.
  tur(no, cihazDahil, sahne = false) {
    const ticari = no === 1 && !sahne;
    const kaynak = no === 2 ? VERI.ikinciTur : VERI;
    const sira = ticari ? VERI.numuneler.slice() : this.sirali();
    const ud = ticari ? AKIS.ureticiKararDurumu() : null;
    const ureticiGercek = ticari && ud.durum === 'gercek';
    const ureticiKararlari = ticari ? (ureticiGercek ? ud.kayit.kararlar : {}) : kaynak.uretici;
    const katilimcilar = ticari ? [] : kaynak.katilimcilar.map(k => ({ ad: k.ad, kararlar: k.kararlar, cihaz: false }));

    if (ticari || cihazDahil) {
      const ham = this.cihazKararlariOku(sahne);
      const temiz = {};
      Object.keys(ham).forEach(kod => {
        if (this.gecerliKarar(ham[kod]) && sira.some(n => n.kod === kod)) temiz[kod] = ham[kod];
      });
      if (ticari || Object.keys(temiz).length) katilimcilar.push({
        ad: ticari ? 'Alıcı' : 'Siz', kararlar: temiz, cihaz: !ticari
      });
    }

    if (ticari && !ureticiGercek) {
      const kararlar = katilimcilar[0].kararlar;
      Object.keys(kararlar).forEach(k => { kararlar[k] = true; });
      return { no, sira, katilimcilar, ureticiGercek, gri: null,
        sayimlar: sira.map(n => ({ n: kararlar[n.kod] ? 1 : 0 })),
        ureticiDizi: sira.map(() => null), ureticiSinir: {}, aliciSinir: {} };
    }
    if (!ticari) katilimcilar.forEach(k => {
      k.sinir = this.sinirBul(sira.map(n => k.kararlar[n.kod] || null));
    });

    const sayimlar = sira.map(n => {
      const s = { gecer: 0, kararsiz: 0, gecmez: 0, n: 0, sonuc: null };
      katilimcilar.forEach(k => {
        const v = k.kararlar[n.kod];
        if (this.gecerliKarar(v)) { s[v]++; s.n++; }
      });
      if (s.n) {
        s.sonuc = 'bolunmus';
        for (const k of ['gecer', 'gecmez', 'kararsiz']) if (s[k] * 2 > s.n) s.sonuc = k;
      }
      return s;
    });

    const ureticiDizi = sira.map(n => ureticiKararlari[n.kod] || null);
    if (ticari) return { no, sira, katilimcilar, sayimlar, ureticiDizi,
      ureticiGercek, ureticiId: ud.kayit.uretici, gri: null };
    const ureticiSinir = this.sinirBul(ureticiDizi);
    const aliciSinir = this.sinirBul(sayimlar.map(s => s.sonuc));

    let gri = null;
    if (ureticiSinir.tutarli && aliciSinir.tutarli) {
      const bas = Math.min(ureticiSinir.sinir, aliciSinir.sinir);
      const son = Math.max(ureticiSinir.sinir, aliciSinir.sinir);
      gri = { bas, son, adet: son - bas, kodlar: sira.slice(bas, son).map(n => n.kod) };
    }

    return {
      no, sira, katilimcilar, sayimlar, ureticiDizi, ureticiSinir, aliciSinir, gri,
      ureticiGercek, ureticiId: ureticiGercek ? ud.kayit.uretici : null
    };
  },

  /* Bir turun tek cümlelik özeti (protokolün revizyon tablosu için). */
  turOzeti(t, ilk) {
    const k = t.katilimcilar.length;
    if (!t.gri) return (ilk ? 'İlk değerlendirme, ' : 'Uzlaşma turu, ') + k + ' katılımcı. Taraflardan birinin kararlarından tek bir sınır çıkmadı.';
    const g = t.gri;
    if (g.adet === 0) return (ilk ? 'İlk değerlendirme, ' : 'Uzlaşma turu, ') + k + ' katılımcı. İki sınır aynı yerde; gri bölge yok.';
    const aralik = g.adet === 1 ? g.kodlar[0] : g.kodlar[0] + '…' + g.kodlar[g.adet - 1];
    if (ilk) return 'İlk değerlendirme, ' + k + ' katılımcı. Gri bölge ' + aralik + ', ' + g.adet + ' numune.';
    const gecerSon = g.bas > 0 ? t.sira[g.bas - 1].kod : null;
    const gecmezIlk = g.son < t.sira.length ? t.sira[g.son].kod : null;
    return 'Uzlaşma turu. ' + (gecerSon ? 'Geçer sınırı ' + gecerSon + ', ' : '') +
      (gecmezIlk ? 'geçmez sınırı ' + gecmezIlk + '; ' : '') + 'açık: ' + aralik + '.';
  },

  /* Protokolün bütün hesaplanan kısmı. Sahneyle aynı veri ve aynı hesap:
   * ikinci tur (uzlaşma) kararları, bu cihazın kararı olmadan. */
  protokolHesapla(sahne = false) {
    if (!sahne) {
      const { tur, kume } = AKIS.uzlasmaKumesi();
      if (!tur.ureticiGercek) return null;
      return this.protokolHesaplaUzlasma(AKIS.uygunUzlasma(kume) ||
        { kume, kararlar: {}, tarih: AKIS.bugun(), tamam: !kume.length }, tur);
    }
    const P = VERI.protokol;
    const t = this.tur(2, false);
    const sonuc = { tur: t, kaynak: 'ornek', gecer: [], gecmez: [], acik: [], sinirYok: false };

    if (t.gri) {
      /* Referans: iki tarafın da açıkça geçer dediği en ağır üç numune,
       * iki tarafın da açıkça geçmez dediği en hafif üç numune. */
      const ikisi = (i, k) => t.ureticiDizi[i] === k && t.sayimlar[i].sonuc === k;
      for (let i = t.gri.bas - 1; i >= 0 && sonuc.gecer.length < 3; i--) if (ikisi(i, 'gecer')) sonuc.gecer.unshift(i);
      for (let i = t.gri.son; i < t.sira.length && sonuc.gecmez.length < 3; i++) if (ikisi(i, 'gecmez')) sonuc.gecmez.push(i);
      sonuc.acik = t.sira.map((n, i) => i).slice(t.gri.bas, t.gri.son);
    } else {
      sonuc.sinirYok = true;
    }

    const refNo = {};
    const uNo = {};
    let r = 0;
    const kart = (i, grup) => {
      const n = t.sira[i];
      return { n, i, grup, sayim: t.sayimlar[i], uretici: t.ureticiDizi[i] };
    };
    sonuc.gecer = sonuc.gecer.map(i => { const o = kart(i, 'gecer'); o.no = 'R' + (++r); refNo[o.n.kod] = o.no; return o; });
    sonuc.gecmez = sonuc.gecmez.map(i => { const o = kart(i, 'gecmez'); o.no = 'R' + (++r); refNo[o.n.kod] = o.no; return o; });
    sonuc.acik = sonuc.acik.map((i, j) => { const o = kart(i, 'acik'); o.no = 'U' + (j + 1); uNo[o.n.kod] = o.no; return o; });

    sonuc.kosullar = P.kosullar.map((k, j) => ({
      no: j + 1,
      metin: k.metin,
      atif: k.dayanak.map(kod => refNo[kod] || uNo[kod] || kod)
    }));
    /* Her referansın hangi koşul maddelerine dayandığı */
    sonuc.gecer.concat(sonuc.gecmez, sonuc.acik).forEach(o => {
      o.maddeler = P.kosullar.map((k, j) => k.dayanak.indexOf(o.n.kod) >= 0 ? j + 1 : 0).filter(Boolean);
    });

    sonuc.revizyonlar = P.revizyonlar.map((rv, j) => ({
      rev: rv.rev, tarih: rv.tarih, onay: rv.onay,
      aciklama: this.turOzeti(this.tur(rv.tur, false, true), j === 0)
    }));
    const son = P.revizyonlar[P.revizyonlar.length - 1];
    sonuc.revizyon = son.rev;
    sonuc.tarih = son.tarih;
    sonuc.sonrakiRev = String.fromCharCode(son.rev.charCodeAt(0) + 1);

    /* Tutarsız katılımcılar: hangi turlarda tek sınır çıkmadı */
    const tutarsiz = {};
    [1, 2].forEach(no => {
      this.tur(no, false, true).katilimcilar.forEach(k => {
        if (!k.sinir.tutarli) (tutarsiz[k.ad] = tutarsiz[k.ad] || []).push(no);
      });
    });
    sonuc.tutarsizlar = Object.keys(tutarsiz).map(ad => ({ ad, turlar: tutarsiz[ad] }));
    /* Üretici: ilk turda (gerçek ya da örnek) kararlarından tek sınır çıkıyor mu */
    const ilkTur = this.tur(1, false, true);
    sonuc.ureticiTutarsiz = ilkTur.ureticiSinir.tutarli ? null : { tur: 1, gercek: ilkTur.ureticiGercek };
    return sonuc;
  },

  /* Ortak kararı olmayan uyuşmazlık açık kalır. */
  protokolHesaplaUzlasma(uz, t) {
    const P = VERI.protokol;
    const kume = uz.kume;
    const ortak = kod => kume.indexOf(kod) >= 0
      ? (uz.kararlar[kod] || { karar: 'acik', kosullar: [], bos: true })
      : null;
    const ikisi = (i, k) => t.ureticiDizi[i] === k && t.sayimlar[i].sonuc === k;
    const uzlasilan = t.sira.map((n, i) => {
      const o = ortak(n.kod);
      if (o) return o.karar;
      if (ikisi(i, 'gecer')) return 'gecer';
      if (ikisi(i, 'gecmez')) return 'gecmez';
      return null;
    });
    const sonuc = { tur: t, kaynak: 'uzlasma', uzlasma: uz, uzlasilan, gecer: [], gecmez: [], acik: [], sinirYok: false };
    const indeksler = k => uzlasilan.map((v, i) => (v === k ? i : -1)).filter(i => i >= 0);
    const kararlar = Object.fromEntries(t.sira.map((n,i) => [n.kod, uzlasilan[i]]));
    sonuc.gruplar = this.kusurGruplari(t, kararlar);
    /* Referans: her grupta en büyük ortak kabul ve en küçük ortak ret; yanlarına
     * aynı yönde ortak karar verilmiş en çok iki komşu (sınırdan uzaklaşarak). */
    sonuc.gecer = []; sonuc.gecmez = [];
    sonuc.gruplar.filter(g => typeof g.ortak !== 'string').forEach(g => {
      const ns = g.numuneler;
      const kabul = ns.filter(n => kararlar[n.kod] === 'gecer');
      const ret = ns.filter(n => kararlar[n.kod] === 'gecmez');
      kabul.slice(-3).forEach(n => sonuc.gecer.push(t.sira.indexOf(n)));
      ret.slice(0, 3).forEach(n => sonuc.gecmez.push(t.sira.indexOf(n)));
    });
    sonuc.acik = indeksler('acik');

    const refNo = {}, uNo = {};
    let r = 0;
    const kart = (i, grup) => {
      const n = t.sira[i];
      return { n, i, grup, sayim: t.sayimlar[i], uretici: t.ureticiDizi[i], ortak: ortak(n.kod) };
    };
    sonuc.gecer = sonuc.gecer.map(i => { const o = kart(i, 'gecer'); o.no = 'R' + (++r); refNo[o.n.kod] = o.no; return o; });
    sonuc.gecmez = sonuc.gecmez.map(i => { const o = kart(i, 'gecmez'); o.no = 'R' + (++r); refNo[o.n.kod] = o.no; return o; });
    sonuc.acik = sonuc.acik.map((i, j) => { const o = kart(i, 'acik'); o.no = 'U' + (j + 1); uNo[o.n.kod] = o.no; return o; });

    // Örnek protokoldeki sabit eşikler ticari kararlara taşınmaz.
    const liste = sonuc.gruplar.map(g => {
      const s = g.ortak;
      if (typeof s === 'string') return {
        metin: g.ad + ' bölgesi · ' + this.sinirMetni(s) + ' · ' + g.numuneler.map(n =>
          n.olcu + ' ' + (this.kararKucuk[kararlar[n.kod]] || 'açık')).join(', '),
        dayanak: g.numuneler.map(n => n.kod)
      };
      /* Gözlenen en büyük ortak kabul ve en küçük ortak ret; ara ölçüler denenmedi */
      const n0 = g.numuneler[0];
      const acik = g.numuneler.filter(n => kararlar[n.kod] !== 'gecer' && kararlar[n.kod] !== 'gecmez');
      return {
        metin: n0.bolge + ' bölgesinde (' + this.bolgeAdi[n0.bolge] + ') ' + s.kabul.olcu + "'ye kadar " +
          this.turAdi[n0.tur] + ' geçer; ' + s.ret.olcu + ' ve daha ' + (n0.tur === 'cizik' ? 'uzunu' : 'büyüğü') + ' geçmez. ' +
          (acik.length ? 'Arada açık kalan: ' + acik.map(n => n.olcu).join(', ') + '.'
            : s.kabul.olcu + ' ile ' + s.ret.olcu + ' arası denenmedi.'),
        /* Dayanak: bu grubun referansları (sınır çifti ve komşuları) ve açık kalanlar */
        dayanak: g.numuneler.filter(n => refNo[n.kod] || acik.indexOf(n) >= 0).map(n => n.kod)
      };
    });
    if (sonuc.gruplar.length === 1) {
      const n0 = sonuc.gruplar[0].numuneler[0];
      const ek = { cizik: ['çiziğin görünen uzunluğudur', 'çiziği'], capak: ['çapağın yüksekliğidir', 'çapağı'],
        leke: ['lekenin görünen çapıdır', 'lekeyi'] }[n0.tur] || ['kusurun görünen ölçüsüdür', 'kusuru'];
      liste.push({ metin: 'Ölçü, ' + ek[0] + '. Bu protokol yalnız ' + n0.bolge + ' bölgesindeki ' + ek[1] +
        ' kapsar; başka kusur türü ya da bölge ayrı numune serisiyle değerlendirilir.', dayanak: [] });
    }
    kume.forEach(kod => {
      const o = ortak(kod);
      if (o.kosullar && o.kosullar.length)
        liste.push({ metin: AKIS.kuralMetni(this.numune(kod), o.karar, o.kosullar), dayanak: [kod], ortak: true });
    });
    sonuc.kosullar = liste.map((k, j) => ({
      no: j + 1, metin: k.metin, ortak: !!k.ortak,
      atif: k.dayanak.map(kod => refNo[kod] || uNo[kod] || kod)
    }));

    sonuc.gecer.concat(sonuc.gecmez, sonuc.acik).forEach(o => {
      o.maddeler = liste.map((k, j) => (k.dayanak.indexOf(o.n.kod) >= 0 ? j + 1 : 0)).filter(Boolean);
    });

    const ilk = P.revizyonlar[0];
    const oturum = AKIS.oku('oturum');
    const tarih = oturum && oturum.uretici === AKIS.oturumUreticisi() &&
      typeof oturum.tarih === 'string' ? oturum.tarih : '—';
    sonuc.revizyonlar = [
      { rev: ilk.rev, tarih, onay: 'İmza bekliyor', aciklama: this.ilkRevizyonMetni(t, kume, sonuc.gruplar) },
      { rev: String.fromCharCode(ilk.rev.charCodeAt(0) + 1), tarih: uz.tarih, onay: 'İmza bekliyor', aciklama: AKIS.uzlasmaOzeti(uz) }
    ];
    if (!Object.keys(uz.kararlar).length) sonuc.revizyonlar.pop();
    const son = sonuc.revizyonlar[sonuc.revizyonlar.length - 1];
    sonuc.revizyon = son.rev;
    sonuc.tarih = son.tarih;
    sonuc.sonrakiRev = String.fromCharCode(son.rev.charCodeAt(0) + 1);
    /* Tek grupta tarafların kendi kararları uzunluk sırasıyla çelişiyorsa belgede söylenir */
    const ts = this.ticariSinirlar(t);
    sonuc.tutarsizlar = ts && ts.tekGrup && ts.alici.neden === 'tutarsiz' ? [{ ad: 'Alıcı', turlar: [1] }] : [];
    sonuc.ureticiTutarsiz = ts && ts.tekGrup && ts.uretici.neden === 'tutarsiz' ? { tur: 1, gercek: true } : null;
    return sonuc;
  },

  /* Rev. A açıklaması: tek grupta iki tarafın sınırı ölçüyle, yoksa grup ve uyuşmazlık sayısı. */
  ilkRevizyonMetni(t, kume, gruplar) {
    const ts = this.ticariSinirlar(t);
    const sayi = kume.length + ' uyuşmazlık' + (kume.length ? ' (' + kume.join(', ') + ')' : '') + '.';
    if (!ts || !ts.tekGrup) return 'İlk değerlendirme, ' + gruplar.length + ' kusur ve bölge grubu, ' + sayi;
    const taraf = (ad, s) => s.cizgi ? ad + ' ' + s.kabul.olcu + "'ye kadar geçer dedi"
      : ad + ' kararlarından tek sınır çıkmadı';
    return 'İlk değerlendirme. ' + taraf('Alıcı', ts.alici) + '; ' + taraf('üretici', ts.uretici) + '; ' + sayi;
  },

  /* ---------------- Görsel ---------------- */

  /* Bir numunenin görseli. Tek giriş noktası: gerçek fotoğraf ya da SVG yer tutucu.
   * secenek.kor: true ise erişilebilir adda kusur bilgisi verilmez (kör değerlendirme). */
  gorselHTML(n, secenek) {
    const s = secenek || {};
    const ad = this.kacis(s.kor
      ? 'Numune ' + n.kod + ' görseli'
      : 'Numune ' + n.kod + ': ' + this.turAdi[n.tur] + ', ' + n.bolge + ' bölgesi, ' + n.olcu);
    if (GORSEL_AYARI.gercekFotograf) {
      const yol = GORSEL_AYARI.klasor + n.kod + GORSEL_AYARI.uzanti;
      return '<div class="gorsel"><img src="' + yol + '" alt="' + ad + '" decoding="async"></div>';
    }
    return '<div class="gorsel">' + this.yerTutucuSVG(n, ad) +
      '<span class="yer-tutucu" aria-hidden="true">YER TUTUCU</span></div>';
  },

  _sayac: 0,

  _tohum(kod) {
    let h = 2166136261;
    for (const c of kod) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  },

  _rastgele(t) {
    return function () {
      t = (t + 0x6D2B79F5) >>> 0;
      let x = Math.imul(t ^ (t >>> 15), 1 | t);
      x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  },

  /* Parlak siyah yüzey, soldan gelen yan ışık; şiddet arttıkça kusur büyür.
   * 400×400 birimlik çizim, kutuyu kesip doldurur (slice). Kusur ve bölge izleri
   * yatayda 90…310 aralığında tutulur: sahnedeki dikey kırpımda da görünsün. */
  yerTutucuSVG(n, etiket) {
    const p = 'yt' + (++this._sayac);
    const r = this._rastgele(this._tohum(n.kod));
    const s = n.siddet;
    const y1 = v => Math.round(v * 10) / 10;
    const tumAlan = 'filterUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="520"';
    let bolge = '';
    let kusur = '';

    /* Bölgeye göre yüzeyin kendi izleri */
    if (n.bolge === 'B') {
      /* Ön yüzden yan yüze dönen yuvarlatılmış kenar ışığı yakalar. */
      bolge += '<rect width="400" height="64" fill="#fff" opacity=".035"/>' +
        '<path d="M-20 70 C120 56 280 56 420 70" stroke="#fff" stroke-opacity=".2" stroke-width="12" fill="none" filter="url(#' + p + 'b6)"/>' +
        '<path d="M-20 70 C120 56 280 56 420 70" stroke="#fff" stroke-opacity=".22" stroke-width="1.2" fill="none"/>';
    } else if (n.bolge === 'C') {
      /* İç yüz daha mat; itici pim izi görünür. */
      bolge += '<rect width="400" height="400" fill="#000" opacity=".28"/>' +
        '<circle cx="280" cy="94" r="22" fill="#fff" fill-opacity=".015" stroke="#fff" stroke-opacity=".09" stroke-width="1.4"/>' +
        '<circle cx="280" cy="94" r="19" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1"/>';
    }
    if (n.logo) {
      /* Ön yüzdeki kabartma logo halkası. */
      bolge += '<circle cx="262" cy="116" r="38" fill="none" stroke="#000" stroke-opacity=".7" stroke-width="3" transform="translate(1.5 1.5)"/>' +
        '<circle cx="262" cy="116" r="38" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="2.4"/>' +
        '<path d="M247 116 H277 M262 101 V131" stroke="#fff" stroke-opacity=".09" stroke-width="5"/>';
    }

    if (n.tur === 'cizik') {
      /* Çizik boyu ölçüyle orantılı: 1 mm ≈ 30 birim (0,5 mm → 35, 8 mm → 260).
       * Uzun çizik dik açıyla döner; yatay izi 90…310 içinde kalsın diye. */
      const mm = this.olcuDegeri(n);
      const L = Number.isFinite(mm) ? 20 + mm * 30 : 46 + s * 20;
      for (let i = 0; i < 1; i++) {
        let aci = (-30 + r() * 16) * Math.PI / 180;
        if (L * Math.cos(aci) > 200) aci = -Math.acos(200 / L);
        const cx = 200 + (r() - 0.5) * 30;
        const cy = n.logo ? 168 + (r() - 0.5) * 16 : 212 + (r() - 0.5) * 40;
        const dx = Math.cos(aci) * L / 2;
        const dy = Math.sin(aci) * L / 2;
        const bukum = (r() - 0.5) * L * 0.18;
        const kx = cx - Math.sin(aci) * bukum;
        const ky = cy + Math.cos(aci) * bukum;
        const d = 'M' + y1(cx - dx) + ' ' + y1(cy - dy) + ' Q' + y1(kx) + ' ' + y1(ky) + ' ' + y1(cx + dx) + ' ' + y1(cy + dy);
        const w = y1(0.8 + s * 0.14);
        /* Hafif çizikler kesik kesik parlar; ağırlar kesintisiz. */
        const kesik = s <= 4 ? ' stroke-dasharray="' + y1(L * 0.34) + ' 4 ' + y1(L * 0.22) + ' 6 ' + L + '"' : '';
        kusur += '<path d="' + d + '" stroke="#cfd7df" stroke-opacity="' + y1(0.1 + s * 0.012) + '" stroke-width="' + y1(w * 5) + '" fill="none" stroke-linecap="round" filter="url(#' + p + 'b2)"/>' +
          '<path d="' + d + '" transform="translate(1.2 1.4)" stroke="#000" stroke-opacity=".75" stroke-width="' + w + '" fill="none" stroke-linecap="round"' + kesik + '/>' +
          '<path d="' + d + '" stroke="#eef2f6" stroke-opacity="' + y1(Math.min(0.95, 0.58 + s * 0.035)) + '" stroke-width="' + w + '" fill="none" stroke-linecap="round"' + kesik + '/>';
        if (s >= 8) {
          kusur += '<path d="' + d + '" transform="translate(-3.5 4)" stroke="#e6ebf0" stroke-opacity=".28" stroke-width="' + y1(w * 0.45) + '" fill="none" stroke-linecap="round" stroke-dasharray="' + y1(L * 0.4) + ' 9 ' + L + '"/>';
        }
      }
    } else if (n.tur === 'capak') {
      const y0 = n.bolge === 'C' ? 300 : 286;
      const L = 30 + s * 17;
      const x0 = 200 - L / 2 + (r() - 0.5) * 24;
      const h = 1.6 + s * 1.3;
      const adim = Math.max(8, Math.round(L / 6));
      const ust = [];
      for (let j = 0; j <= adim; j++) {
        const x = x0 + (L * j) / adim;
        const daralma = Math.pow(Math.sin((Math.PI * j) / adim), 0.6);
        ust.push([y1(x), y1(y0 - h * daralma * (0.55 + r() * 0.45))]);
      }
      const ustYol = ust.map((q, j) => (j ? 'L' : 'M') + q[0] + ' ' + q[1]).join(' ');
      const govde = ustYol + ' L' + y1(x0 + L) + ' ' + y0 + ' L' + y1(x0) + ' ' + y0 + ' Z';
      kusur += '<line x1="0" y1="' + y0 + '" x2="400" y2="' + y0 + '" stroke="#fff" stroke-opacity=".1" stroke-width="1.2"/>' +
        '<path d="M' + y1(x0) + ' ' + (y0 + 1) + ' H' + y1(x0 + L) + '" stroke="#000" stroke-opacity=".8" stroke-width="' + y1(1 + h * 0.3) + '" filter="url(#' + p + 'b1)"/>' +
        '<path d="' + govde + '" fill="#25282c"/>' +
        '<path d="' + ustYol + '" stroke="#dfe5eb" stroke-opacity=".22" stroke-width="' + y1(2 + s * 0.4) + '" fill="none" filter="url(#' + p + 'b2)"/>' +
        '<path d="' + ustYol + '" stroke="#e8edf2" stroke-opacity="' + y1(Math.min(0.92, 0.52 + s * 0.032)) + '" stroke-width="1.2" fill="none" stroke-linejoin="round"/>';
    } else if (n.tur === 'leke') {
      const rr = 12 + s * 5.6;
      const cx = y1(205 + (r() - 0.5) * 24);
      const cy = y1(205 + (r() - 0.5) * 30);
      kusur += '<g filter="url(#' + p + 'l)">' +
        '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + y1(rr) + '" ry="' + y1(rr * 0.78) + '" fill="#a3aab2" fill-opacity="' + (Math.round(Math.min(0.28, 0.12 + s * 0.013) * 100) / 100) + '"/>' +
        '<ellipse cx="' + y1(cx + rr * 0.12) + '" cy="' + y1(cy - rr * 0.06) + '" rx="' + y1(rr * 0.55) + '" ry="' + y1(rr * 0.42) + '" fill="#b8bec6" fill-opacity="' + (Math.round((0.05 + s * 0.005) * 100) / 100) + '"/>' +
        '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + y1(rr) + '" ry="' + y1(rr * 0.78) + '" fill="none" stroke="#cdd3d9" stroke-opacity=".2" stroke-width="2.4"/>' +
        '</g>';
    }

    const t = this._tohum(n.kod);
    return '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + etiket + ' (yer tutucu çizim)" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
        '<linearGradient id="' + p + 'z" x1="0" y1="0" x2="1" y2="0.55">' +
          '<stop offset="0" stop-color="#3a3e44"/><stop offset=".16" stop-color="#1b1d21"/>' +
          '<stop offset=".42" stop-color="#0d0e10"/><stop offset="1" stop-color="#050506"/></linearGradient>' +
        '<linearGradient id="' + p + 'y" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<radialGradient id="' + p + 'v" cx=".45" cy=".48" r=".78">' +
          '<stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>' +
        '<filter id="' + p + 'b6" ' + tumAlan + '><feGaussianBlur stdDeviation="8"/></filter>' +
        '<filter id="' + p + 'b2" ' + tumAlan + '><feGaussianBlur stdDeviation="2.2"/></filter>' +
        '<filter id="' + p + 'b1" ' + tumAlan + '><feGaussianBlur stdDeviation="1"/></filter>' +
        '<filter id="' + p + 'd" filterUnits="userSpaceOnUse" x="0" y="0" width="400" height="400">' +
          '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="' + (t % 97) + '"/>' +
          '<feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .1 0 0 0 0"/></filter>' +
        '<filter id="' + p + 'l" ' + tumAlan + '>' +
          '<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="' + (t % 53) + '" result="t"/>' +
          '<feDisplacementMap in="SourceGraphic" in2="t" scale="' + (18 + s * 2) + '" xChannelSelector="R" yChannelSelector="G"/>' +
          '<feGaussianBlur stdDeviation="3.2"/></filter>' +
      '</defs>' +
      '<rect width="400" height="400" fill="url(#' + p + 'z)"/>' +
      '<rect width="400" height="400" filter="url(#' + p + 'd)"/>' +
      bolge +
      '<g transform="rotate(24 200 200)">' +
        '<rect x="-40" y="-220" width="150" height="840" fill="url(#' + p + 'y)"/>' +
        '<rect x="56" y="-220" width="5" height="840" fill="#fff" opacity=".1" filter="url(#' + p + 'b2)"/>' +
      '</g>' +
      kusur +
      '<rect width="400" height="400" fill="url(#' + p + 'v)"/>' +
      '</svg>';
  },

  /* Parça kesiti: kapağın kesit görünüşü, kesit yüzeyi 45° taralı.
   * A dış üst yüz, B dış yan yüz, C iç yüz. aktif verilirse o bölge kalın çizilir
   * ve harfi halkaya alınır; null ise üçü de tanım için eşit gösterilir.
   * secenek.olcu: true ise altına Ø64 ölçüsü eklenir. Renkler CSS'ten gelir
   * (koyu zeminde ve kâğıtta ayrı). */
  bolgeSemasi(aktif, secenek) {
    const s = secenek || {};
    const p = 'bs' + (++this._sayac);
    const H = s.olcu ? 104 : 80;
    const kesit = 'M12 74 L12 36 Q12 24 24 24 L136 24 Q148 24 148 36 L148 74 L142 74 L142 37 Q142 30 135 30 L25 30 Q18 30 18 37 L18 74 Z';
    const yollar = {
      A: 'M24 24 L136 24',
      B: 'M12 74 L12 36 Q12 24 24 24 M136 24 Q148 24 148 36 L148 74',
      C: 'M18 74 L18 37 Q18 30 25 30 L135 30 Q142 30 142 37 L142 74'
    };
    const harfler = { A: [80, 14], B: [161, 56], C: [80, 56] };
    let cizgiler = '';
    let yazi = '';
    ['A', 'B', 'C'].forEach(b => {
      const sinif = aktif == null ? 'bs-tanim' : (b === aktif ? 'bs-aktif' : 'bs-pasif');
      cizgiler += '<path class="' + sinif + '" d="' + yollar[b] + '"/>';
      const x = harfler[b][0], y = harfler[b][1];
      const harfSinifi = (aktif == null || b === aktif) ? 'bs-harf etkin' : 'bs-harf';
      if (b === aktif) yazi += '<circle class="bs-halka" cx="' + x + '" cy="' + (y - 4.2) + '" r="8.6"/>';
      yazi += '<text class="' + harfSinifi + '" x="' + x + '" y="' + y + '" text-anchor="middle">' + b + '</text>';
    });
    let olcu = '';
    if (s.olcu) {
      olcu = '<path class="bs-olcu" d="M12 78 L12 98 M148 78 L148 98 M12 92 L148 92"/>' +
        '<path class="bs-ok" d="M12 92 L21 90 L21 94 Z M148 92 L139 90 L139 94 Z"/>' +
        '<text class="bs-olcu-yazi" x="80" y="88" text-anchor="middle">Ø64</text>';
    }
    const etiket = aktif
      ? 'Parça kesiti: bölge ' + aktif + ', ' + this.bolgeAdi[aktif]
      : 'Parça kesiti: A, B ve C bölgeleri';
    return '<svg class="bolge-semasi" viewBox="0 0 172 ' + H + '" role="img" aria-label="' + etiket + '">' +
      '<defs><pattern id="' + p + 't" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
        '<line x1="0" y1="0" x2="0" y2="4" class="bs-tarama"/></pattern></defs>' +
      '<path d="' + kesit + '" fill="url(#' + p + 't)" class="bs-kesit"/>' +
      cizgiler + yazi + olcu + '</svg>';
  },

  /* Kâğıt üstü karar simgeleri (protokol). Renk tek başına taşımaz, biçim de ayrışır:
   * geçer dolu daire, geçmez üstü çizili daire, kararsız yarısı dolu daire,
   * bölünmüş (çoğunluk yok) kesik halka. */
  kararSimgesi(tur) {
    let ic;
    switch (tur) {
      case 'gecer':
        ic = '<circle class="s-gecer" cx="9" cy="9" r="6.2"/>'; break;
      case 'gecmez':
        ic = '<circle class="s-gecmez" cx="9" cy="9" r="6.2"/><path class="s-kesik" d="M5.1 12.9 L12.9 5.1"/>'; break;
      case 'kararsiz':
        ic = '<circle class="s-zemin" cx="9" cy="9" r="5.6"/><path class="s-kararsiz" d="M9 3.4 A5.6 5.6 0 0 0 9 14.6 Z"/><circle class="s-kontur" cx="9" cy="9" r="5.6"/>'; break;
      case 'bolunmus':
        ic = '<circle class="s-bolunmus" cx="9" cy="9" r="5.6"/>'; break;
      default:
        ic = '<path class="s-yok" d="M6.5 9 H11.5"/>';
    }
    return '<svg class="simge" viewBox="0 0 18 18" aria-hidden="true" focusable="false">' + ic + '</svg>';
  }
};

/* ------------------------------------------------------------------
 * AKIŞ: talepten hafızaya uzanan tek akışın durumu ve ortak hesapları.
 * Arka uç yok. Her şey bu tarayıcının localStorage'ında, "ortak." önekiyle.
 * Anahtarlar (bkz. NOTLAR.md):
 *   ortak.kararlar        bu cihazın kör değerlendirme kararları (eski anahtar)
 *   ortak.akis.talep      alıcının talebi
 *   ortak.akis.gonderim   kime gönderildi, gelen yanıtlar
 *   ortak.akis.secilen    oturum açılan üreticinin kısa kaydı
 *   ortak.akis.oturum     oturumun açıldığı tarih
 *   ortak.akis.gorulen    görülen adımlar (gri bölge, protokol)
 *   ortak.akis.uzlasma    gri bölge numunelerinin ortak kararları
 *   ortak.akis.hafiza     teslimat sonuçları, üretici kimliğine göre
 * Üretici tarafı (üretici görünümü, uretici.html):
 *   ortak.uretici.kim       bu tarayıcıda hangi üretici olarak bakılıyor
 *   ortak.uretici.yanitlar  üreticilerin gerçek yanıtları, gönderime bağlı
 *   ortak.uretici.kararlar  üreticinin kör kararları { uretici, kararlar }
 *   ortak.uretici.ornekYanitlar  gelen kutusundaki örnek taleplere verilen yanıtlar
 *                                { "U-09|ornek-1": { durum, termin?, not?, oneri?, zaman } }
 * ------------------------------------------------------------------ */
const AKIS = {
  onek: 'ortak.akis.',

  adimlar: [
    { id: 'talep', ad: 'Talep', yol: 'talep.html' },
    { id: 'ureticiler', ad: 'Üreticiler', yol: 'ureticiler.html' },
    { id: 'oturum', ad: 'Oturum', yol: 'oturum.html' },
    { id: 'degerlendirme', ad: 'Değerlendirme', yol: 'degerlendirme.html' },
    { id: 'gri-bolge', ad: 'Gri bölge', yol: 'gri-bolge.html#2' },
    { id: 'uzlasma', ad: 'Uzlaşma', yol: 'uzlasma.html' },
    { id: 'protokol', ad: 'Protokol', yol: 'protokol.html' },
    { id: 'hafiza', ad: 'Hafıza', yol: 'hafiza.html' }
  ],

  /* Örnek talep: alanlar boşsa ya da bozuksa bunlar kullanılır */
  ornekTalep: {
    urun: 'Parlak siyah ABS kapak, Ø64 mm',
    yontem: 'plastik enjeksiyon',
    malzeme: 'ABS',
    adet: 20000,
    teslimTarihi: '2027-03-01',
    teslimYeri: { il: 'Bursa', ilce: 'Nilüfer', enlem: 40.2135, boylam: 28.98 }
  },
  aliciVarsayilan: 'Örnek Alıcı A.Ş.',
  /* Talebi açan taraf. Talebi bir üretici açtıysa ("yetiştiremediğim iş") bu işte
   * alıcı odur; oturum, protokol ve hafıza ekranları adı buradan okur. */
  get alici() { return { ad: this.talepSahibi().ad }; },

  mesafeSecenekleri: [25, 50, 100, 250, 0],   /* 0: sınır yok */
  varsayilanMesafe: 250,

  /* ---------- Depo ---------- */
  _depo() {
    try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; }
  },
  oku(ad) {
    const d = this._depo();
    if (!d) return null;
    try {
      const ham = d.getItem(this.onek + ad);
      return ham ? JSON.parse(ham) : null;
    } catch (e) { return null; }
  },
  // Aynı üreticiye yeni gönderim de yeni bir değerlendirmedir.
  kararDegisikligi(e) {
    return e.key === null || e.key === ORTAK.depoAnahtari || e.key === this.ureticiAnahtar.kararlar ||
      ['secilen', 'talep', 'oturum', 'gonderim'].some(ad => e.key === this.onek + ad);
  },
  // Aynı üreticiye yeni bir talep gönderildiğinde eski sekmenin yazmasını önle.
  kararBaglami() {
    const g = this.oku('gonderim');
    return JSON.stringify([this.oturumUreticisi(), this.oku('talep'), g && g.baslangic]);
  },
  baglamDegisti(ad, deger) {
    if (!['talep', 'gonderim', 'secilen'].includes(ad)) return false;
    const kimlik = v => !v ? null : ad === 'secilen' ? v.id :
      ad === 'gonderim' ? v.baslangic : JSON.stringify(v);
    return kimlik(this.oku(ad)) !== kimlik(deger);
  },
  degerlendirmeSifirla() {
    ORTAK.eskiJuriyiAyir();
    this._silTam(ORTAK.depoAnahtari);
    this.ureticiKaydiSil();
    ['oturum', 'uzlasma', 'gorulen'].forEach(ad => this.sil(ad));
  },
  yaz(ad, deger) {
    const d = this._depo();
    if (!d) return false;
    const degisti = this.baglamDegisti(ad, deger);
    try {
      d.setItem(this.onek + ad, JSON.stringify(deger));
      if (degisti) this.degerlendirmeSifirla();
      return true;
    } catch (e) { return false; }
  },
  sil(ad) {
    const d = this._depo();
    const degisti = this.baglamDegisti(ad, null);
    if (d) try {
      d.removeItem(this.onek + ad);
      if (degisti) this.degerlendirmeSifirla();
    } catch (e) {}
  },
  /* Baştan başla: yalnız bu ürünün anahtarları ("ortak." önekli) silinir */
  hepsiniSil() {
    const d = this._depo();
    if (!d) return 0;
    const silinecek = [];
    for (let i = 0; i < d.length; i++) {
      const k = d.key(i);
      if (k && k.indexOf('ortak.') === 0) silinecek.push(k);
    }
    silinecek.forEach(k => d.removeItem(k));
    return silinecek.length;
  },
  nesneMi(o) { return !!o && typeof o === 'object' && !Array.isArray(o); },

  /* ---------- Talep ---------- */
  talep() {
    const o = this.ornekTalep;
    const h = this.oku('talep');
    if (!this.nesneMi(h)) return Object.assign(JSON.parse(JSON.stringify(o)),
      { maxKm: this.varsayilanMesafe, gonderen: { rol: 'alici' }, ek: null });
    const metin = (v, vars) => (typeof v === 'string' && v.trim() ? v.trim() : vars);
    const adet = Number(h.adet);
    const y = this.nesneMi(h.teslimYeri) && isFinite(h.teslimYeri.enlem) && isFinite(h.teslimYeri.boylam)
      && typeof h.teslimYeri.il === 'string' ? h.teslimYeri : o.teslimYeri;
    const g = h.gonderen;
    const ek = h.ek;
    return {
      urun: metin(h.urun, o.urun),
      yontem: metin(h.yontem, o.yontem),
      malzeme: metin(h.malzeme, o.malzeme),
      adet: Number.isFinite(adet) && adet > 0 ? Math.round(adet) : o.adet,
      teslimTarihi: /^\d{4}-\d{2}-\d{2}$/.test(h.teslimTarihi || '') ? h.teslimTarihi : o.teslimTarihi,
      teslimYeri: { il: y.il, ilce: y.ilce || '', enlem: Number(y.enlem), boylam: Number(y.boylam) },
      /* Yeni alanlar (eski kayıtlarda yok; yoksa varsayılan) */
      maxKm: this.mesafeSecenekleri.indexOf(h.maxKm) >= 0 ? h.maxKm : this.varsayilanMesafe,
      gonderen: this.nesneMi(g) && g.rol === 'uretici' && typeof g.id === 'string' && /^U-\d+$/.test(g.id)
        ? { rol: 'uretici', id: g.id, ad: typeof g.ad === 'string' ? g.ad : '' } : { rol: 'alici' },
      /* Ek: yalnız ad, tür, boyut. Dosyanın kendisi saklanmaz ve hiçbir yere gitmez. */
      ek: this.nesneMi(ek) && typeof ek.ad === 'string' && ek.ad
        ? { ad: ek.ad.slice(0, 120), tur: ek.tur === 'gorsel' ? 'gorsel' : 'belge', boyut: Number(ek.boyut) || 0 } : null
    };
  },
  talepKaydedildi() { return this.nesneMi(this.oku('talep')); },

  /* Talebi açan: { rol: alici|uretici, id?, ad, kisa, aciklama } */
  talepSahibi(t) {
    const g = (t || this.talep()).gonderen;
    if (g && g.rol === 'uretici') {
      const ad = g.id + (g.ad ? ' ' + g.ad : '');
      return { rol: 'uretici', id: g.id, ad, kisa: g.id, aciklama: 'üretici; kendi yetiştiremediği iş' };
    }
    return { rol: 'alici', id: null, ad: this.aliciVarsayilan, kisa: this.aliciVarsayilan, aciklama: 'alıcı' };
  },
  /* Bayt sayısı okunur biçimde: 2,4 MB, 380 kB */
  boyutYazi(b) {
    if (!(b > 0)) return '';
    if (b >= 1048576) return (Math.round(b / 104857.6) / 10).toString().replace('.', ',') + ' MB';
    return Math.max(1, Math.round(b / 1024)) + ' kB';
  },
  /* İki ISO tarih arasındaki gün farkı (b - a) */
  gunFarki(a, b) {
    const t = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
    return Math.round((t(b) - t(a)) / 86400000);
  },
  isoGunEkle(iso, gun) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + gun));
    return d.toISOString().slice(0, 10);
  },
  /* Termin, istenen tarihe göre: "istenen gün", "4 gün önce", "9 gün geç" */
  terminFarki(termin, istenen) {
    const f = this.gunFarki(istenen, termin);
    if (!Number.isFinite(f)) return '';
    if (f === 0) return 'istenen gün';
    return Math.abs(f) + ' gün ' + (f < 0 ? 'önce' : 'geç');
  },
  /* Önceden yazılmış (senaryo) teklifin örnek termini: kimlikten türeyen sabit
   * bir kayma; aynı talep her seferinde aynı termini alır. */
  senaryoTermin(id, istenen) {
    const kayma = [-6, -3, 0, 0, 4, 9, 14][ORTAK._tohum(id + 't') % 7];
    return this.isoGunEkle(istenen, kayma);
  },

  /* Yerel biçimler: 20.000 adet, 01.03.2027 */
  sayi(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); },
  tarih(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? m[3] + '.' + m[2] + '.' + m[1] : '';
  },
  bugun(d) {
    const t = d || new Date();
    const iki = v => String(v).padStart(2, '0');
    return iki(t.getDate()) + '.' + iki(t.getMonth() + 1) + '.' + t.getFullYear();
  },
  yerAdi(y) { return y.il + (y.ilce ? ', ' + y.ilce : ''); },

  /* ---------- Coğrafya ---------- */
  /* Büyük daire uzaklığı (haversine), km. Yer yarıçapı 6371 km. */
  mesafe(a, b) {
    const R = 6371, r = Math.PI / 180;
    const f1 = a.enlem * r, f2 = b.enlem * r;
    const df = (b.enlem - a.enlem) * r, dl = (b.boylam - a.boylam) * r;
    const h = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  },
  /* İlk yön açısı (kerteriz): kuzeyden saat yönünde, 0–360° */
  yon(a, b) {
    const r = Math.PI / 180;
    const f1 = a.enlem * r, f2 = b.enlem * r, dl = (b.boylam - a.boylam) * r;
    const y = Math.sin(dl) * Math.cos(f2);
    const x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
    return (Math.atan2(y, x) / r + 360) % 360;
  },
  yonAdi(d) {
    return ['kuzey', 'kuzeydoğu', 'doğu', 'güneydoğu', 'güney', 'güneybatı', 'batı', 'kuzeybatı'][Math.round(d / 45) % 8];
  },

  /* Teslim yeri seçenekleri: örnek talebin yeri ve veri dosyasındaki ilçeler
   * (ilçedeki örnek üreticilerin ortalama konumu). */
  konumlar(ureticiler) {
    const o = this.ornekTalep.teslimYeri;
    const grup = {};
    (ureticiler || []).forEach(u => {
      const k = u.il + '|' + u.ilce;
      (grup[k] = grup[k] || { il: u.il, ilce: u.ilce, e: 0, b: 0, n: 0 });
      grup[k].e += u.enlem; grup[k].b += u.boylam; grup[k].n++;
    });
    const liste = [{ il: o.il, ilce: o.ilce, enlem: o.enlem, boylam: o.boylam }];
    Object.keys(grup).forEach(k => {
      const g = grup[k];
      if (g.il === o.il && g.ilce === o.ilce) return;
      liste.push({ il: g.il, ilce: g.ilce, enlem: Math.round(g.e / g.n * 1000) / 1000, boylam: Math.round(g.b / g.n * 1000) / 1000 });
    });
    return liste.sort((a, b) => (a.il + a.ilce).localeCompare(b.il + b.ilce, 'tr'));
  },

  /* Yöntem ve malzemeyle eşleşen üreticiler, alıcıya uzaklık ve yönle, yakından uzağa.
   * maxKm 0 ise uzaklık sınırı yok. Dönen her kayıt: { u, km, yon, icinde } */
  uygunlar(ureticiler, talep, maxKm) {
    const kucuk = s => String(s || '').toLocaleLowerCase('tr').trim();
    const yontem = kucuk(talep.yontem), malzeme = kucuk(talep.malzeme);
    /* Talebi bir üretici açtıysa kendisi listede olmaz */
    const gonderen = talep.gonderen && talep.gonderen.rol === 'uretici' ? talep.gonderen.id : null;
    return (ureticiler || [])
      .filter(u => u.id !== gonderen && kucuk(u.yontem) === yontem && (u.malzemeler || []).some(m => kucuk(m) === malzeme))
      .map(u => {
        const km = this.mesafe(talep.teslimYeri, u);
        return { u, km, yon: this.yon(talep.teslimYeri, u), icinde: !maxKm || km <= maxKm };
      })
      .sort((a, b) => a.km - b.km);
  },

  /* ---------- Gönderim senaryosu (kurgusal, önceden yazılmış) ----------
   * Gerçek bir yanıt yok. Yanıtlar üretici kimliğinden türeyen sabit bir
   * sırayla gelir: aynı talep her seferinde aynı yanıtları alır.
   * - Bir alıcı "Yerim yok" der ve veri dosyasında yonlendiren alanı kendisini
   *   gösteren bir üreticiyi önerir. Önerilen, listeye "U-xx yönlendirdi" diye
   *   eklenir ve teklif verir.
   * - Diğerleri kimlikten türeyen sayıya göre teklif verir ya da yer yok der;
   *   en az bir teklif ve (üç ve daha çok alıcıda) en az bir "yer yok" olur. */
  senaryo(alicilar, tumu, talep) {
    const kucuk = s => String(s || '').toLocaleLowerCase('tr');
    const ids = new Set(alicilar.map(a => a.u.id));
    /* Talebi açan üretici kendisine önerilmez */
    if (talep.gonderen && talep.gonderen.rol === 'uretici') ids.add(talep.gonderen.id);
    const tohum = id => ORTAK._tohum(id);

    /* Yönlendirme: malzemeyi de beyan eden aday önce, sonra alıcıya yakın olan */
    let oneri = null;
    alicilar.forEach(a => {
      (tumu || []).forEach(p => {
        if (p.yonlendiren !== a.u.id || ids.has(p.id) || kucuk(p.yontem) !== kucuk(talep.yontem)) return;
        const malzemeVar = (p.malzemeler || []).some(m => kucuk(m) === kucuk(talep.malzeme));
        const puan = (malzemeVar ? 0 : 1e6) + a.km;
        if (!oneri || puan < oneri.puan) oneri = { puan, yonlendiren: a.u.id, id: p.id, malzemeVar };
      });
    });

    const yanitlar = alicilar.map(a => ({
      id: a.u.id,
      durum: oneri && oneri.yonlendiren === a.u.id ? 'onerdi' : (tohum(a.u.id) % 5 < 2 ? 'yer-yok' : 'teklif'),
      oneri: oneri && oneri.yonlendiren === a.u.id ? oneri.id : null
    }));
    const digerleri = yanitlar.filter(y => y.durum !== 'onerdi');
    if (digerleri.length && !digerleri.some(y => y.durum === 'teklif')) digerleri[0].durum = 'teklif';
    if (yanitlar.length >= 3 && !yanitlar.some(y => y.durum !== 'teklif')) digerleri[digerleri.length - 1].durum = 'yer-yok';

    /* Geliş sırası ve zamanı: kimlikten türeyen sıra, 0,9 sn'den başlayıp 0,7 sn arayla */
    const sira = yanitlar.slice().sort((a, b) => (tohum(a.id + 's') % 997) - (tohum(b.id + 's') % 997));
    sira.forEach((y, k) => { y.ms = 900 + k * 700; });
    const olaylar = sira.slice();
    if (oneri) {
      const y = yanitlar.find(v => v.durum === 'onerdi');
      olaylar.push({ id: oneri.id, durum: 'teklif', yonlendiren: oneri.yonlendiren, ms: y.ms + 1400, malzemeVar: oneri.malzemeVar });
      olaylar.sort((a, b) => a.ms - b.ms);
    }
    return { olaylar, oneri };
  },

  gonderim() {
    const g = this.oku('gonderim');
    if (!this.nesneMi(g) || !Array.isArray(g.alicilar) || !Array.isArray(g.olaylar) || !Number.isFinite(g.baslangic)) return null;
    const durumlar = ['teklif', 'yer-yok', 'onerdi'];
    const olaylar = g.olaylar.filter(o => this.nesneMi(o) && typeof o.id === 'string' && durumlar.indexOf(o.durum) >= 0 && Number.isFinite(o.ms));
    const alicilar = g.alicilar.filter(id => typeof id === 'string');
    /* Alıcının onayıyla iletilen yönlendirmeler: { id, yonlendiren, ms } (ms: gönderimden sonra) */
    const iletilen = (Array.isArray(g.iletilen) ? g.iletilen : []).filter(i => this.nesneMi(i) &&
      typeof i.id === 'string' && typeof i.yonlendiren === 'string' && Number.isFinite(i.ms) && alicilar.indexOf(i.id) < 0)
      .filter((i, j, l) => l.findIndex(x => x.id === i.id) === j)
      .map(i => ({ id: i.id, yonlendiren: i.yonlendiren, ms: i.ms }));
    /* Alıcının "İletme" dediği öneriler (kimlik listesi). Öneri satırı kalır, soluk;
     * "Yine de ilet" ile geri alınabilir. */
    const reddedilen = (Array.isArray(g.reddedilen) ? g.reddedilen : [])
      .filter(id => typeof id === 'string' && !iletilen.some(i => i.id === id));
    return {
      maxKm: this.mesafeSecenekleri.indexOf(g.maxKm) >= 0 ? g.maxKm : this.varsayilanMesafe,
      alicilar, olaylar, iletilen, reddedilen, baslangic: g.baslangic
    };
  },

  /* Alıcı bir yönlendirmeyi onaylar: talep önerilen üreticiye iletilir.
   * Önerilen üreticinin yanıtı: üretici görünümünde verilmişse o, yoksa
   * önceden yazılmış senaryo (onaydan 1,4 sn sonra teklif). */
  talebiIlet(id, yonlendiren, simdi) {
    const g = this.gonderim();
    if (!g || g.alicilar.indexOf(id) >= 0 || g.iletilen.some(i => i.id === id)) return false;
    g.iletilen.push({ id, yonlendiren, ms: Math.max(0, (simdi || Date.now()) - g.baslangic) });
    g.reddedilen = g.reddedilen.filter(x => x !== id);
    return this.yaz('gonderim', g);
  },
  /* Alıcı öneriyi iletmez: talep önerilen üreticiye gitmez */
  oneriyiReddet(id) {
    const g = this.gonderim();
    if (!g || g.iletilen.some(i => i.id === id) || g.reddedilen.indexOf(id) >= 0) return false;
    g.reddedilen.push(id);
    return this.yaz('gonderim', g);
  },

  /* ---------- Yanıtlar: gerçek (üretici görünümü) ve senaryo bir arada ----------
   * Üretici görünümünde yanıt verilmiş üretici için o yanıt geçerlidir; diğerleri
   * senaryodan gelir. Yönlendirmeler (senaryo ya da gerçek) yalnız alıcı
   * "Talebi ilet" deyince listeye eklenir. Dönüş:
   *   satirlar: [{ id, yonlendiren, iletildi, yanit: { durum, oneri?, termin?, not?, gercek } }]
   *     durum: teklif | yer-yok | onerdi | bekliyor
   *   oneriler: onay bekleyen yönlendirmeler [{ id, yonlendiren, not, gercek }]
   *   bitti: bütün satırlar yanıtlandı mı; sonrakiMs: sıradaki senaryo yanıtının zamanı */
  yanitDurumu(g, simdi) {
    if (!g) return null;
    const t = (Number.isFinite(simdi) ? simdi : Date.now()) - g.baslangic;
    const satirlar = [];
    const ekle = (id, yonlendiren, iletimMs) => {
      if (satirlar.some(s => s.id === id)) return;
      const gercek = this.ureticiYaniti(id, g);
      let yanit, ms = null;
      if (gercek) {
        yanit = { durum: gercek.durum, oneri: gercek.oneri || null, termin: gercek.termin || null, not: gercek.not || '', gercek: true };
      } else {
        /* Senaryo: alıcının yanıtı olaylardan; iletilenin yanıtı onaydan 1,4 sn sonra teklif.
         * Eski kayıtlardaki kendiliğinden yönlendirme olayları (yonlendiren alanlı) kullanılmaz. */
        const olay = yonlendiren ? { durum: 'teklif', ms: iletimMs + 1400 } : g.olaylar.find(o => o.id === id && !o.yonlendiren);
        if (olay && olay.ms <= t) yanit = { durum: olay.durum, oneri: olay.oneri || null, termin: null, not: '', gercek: false };
        else { yanit = { durum: 'bekliyor' }; if (olay) ms = olay.ms; }
      }
      satirlar.push({ id, yonlendiren: yonlendiren || null, iletildi: !!yonlendiren, yanit, ms });
    };
    g.alicilar.forEach(id => ekle(id, null));
    g.iletilen.forEach(i => ekle(i.id, i.yonlendiren, i.ms));
    const listede = new Set(satirlar.map(s => s.id));
    const oneriler = [];
    satirlar.forEach(s => {
      const y = s.yanit;
      if (y.durum === 'onerdi' && y.oneri && !listede.has(y.oneri) && !oneriler.some(o => o.id === y.oneri)) {
        oneriler.push({ id: y.oneri, yonlendiren: s.id, not: y.not || '', gercek: y.gercek,
          reddedildi: (g.reddedilen || []).indexOf(y.oneri) >= 0 });
      }
    });
    const bekleyen = satirlar.filter(s => s.yanit.durum === 'bekliyor' && s.ms != null).map(s => s.ms);
    return {
      satirlar, oneriler,
      bitti: satirlar.every(s => s.yanit.durum !== 'bekliyor'),
      sonrakiMs: bekleyen.length ? Math.min.apply(null, bekleyen) : null
    };
  },

  /* ---------- Üretici tarafı ----------
   * Tam anahtarlar ("ortak.uretici." önekli); "Baştan başla" bunları da siler. */
  ureticiAnahtar: { kim: 'ortak.uretici.kim', yanitlar: 'ortak.uretici.yanitlar', kararlar: 'ortak.uretici.kararlar' },
  varsayilanUretici: 'U-09',
  _okuTam(k) {
    const d = this._depo();
    if (!d) return null;
    try { const ham = d.getItem(k); return ham ? JSON.parse(ham) : null; } catch (e) { return null; }
  },
  _yazTam(k, v) {
    const d = this._depo();
    if (!d) return false;
    try { d.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  },
  _silTam(k) {
    const d = this._depo();
    if (d) try { d.removeItem(k); } catch (e) {}
  },
  tarihGecerli(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return false;
    const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return t.getUTCFullYear() === +m[1] && t.getUTCMonth() === +m[2] - 1 && t.getUTCDate() === +m[3];
  },

  ureticiKim() {
    const k = this._okuTam(this.ureticiAnahtar.kim);
    return typeof k === 'string' && /^U-\d+$/.test(k) ? k : null;
  },
  ureticiKimYaz(id) { return this._yazTam(this.ureticiAnahtar.kim, id); },

  /* Gerçek yanıtlar: { "U-09": { durum, termin?, not?, oneri?, gonderim, zaman } }.
   * gonderim: yanıtın verildiği gönderimin başlangıç zamanı. Gönderim geri alınır
   * ya da talep değişirse eski yanıtlar kendiliğinden geçersiz kalır. */
  ureticiYanitlari() {
    const h = this._okuTam(this.ureticiAnahtar.yanitlar);
    if (!this.nesneMi(h)) return {};
    const temiz = {};
    Object.keys(h).forEach(id => {
      const y = h[id];
      if (!/^U-\d+$/.test(id) || !this.nesneMi(y) || !Number.isFinite(y.gonderim)) return;
      const not = typeof y.not === 'string' ? y.not.trim().slice(0, 160) : '';
      if (y.durum === 'teklif' && this.tarihGecerli(y.termin)) temiz[id] = { durum: 'teklif', termin: y.termin, not, gonderim: y.gonderim, zaman: Number(y.zaman) || 0 };
      else if (y.durum === 'yer-yok') temiz[id] = { durum: 'yer-yok', not, gonderim: y.gonderim, zaman: Number(y.zaman) || 0 };
      else if (y.durum === 'onerdi' && typeof y.oneri === 'string' && /^U-\d+$/.test(y.oneri) && y.oneri !== id) {
        temiz[id] = { durum: 'onerdi', oneri: y.oneri, not, gonderim: y.gonderim, zaman: Number(y.zaman) || 0 };
      }
    });
    return temiz;
  },
  ureticiYaniti(id, g) {
    const gon = g === undefined ? this.gonderim() : g;
    if (!gon) return null;
    const y = this.ureticiYanitlari()[id];
    return y && y.gonderim === gon.baslangic ? y : null;
  },
  /* Yanıt yazılırken başka gönderimlere ait eski yanıtlar atılır */
  ureticiYanitYaz(id, yanit) {
    const g = this.gonderim();
    if (!g) return false;
    const h = this.ureticiYanitlari();
    Object.keys(h).forEach(k => { if (h[k].gonderim !== g.baslangic) delete h[k]; });
    h[id] = Object.assign({}, yanit, { gonderim: g.baslangic, zaman: Date.now() });
    return this._yazTam(this.ureticiAnahtar.yanitlar, h);
  },
  ureticiYanitSil(id) {
    const h = this.ureticiYanitlari();
    delete h[id];
    return this._yazTam(this.ureticiAnahtar.yanitlar, h);
  },

  /* ---------- Üretici gelen kutusundaki örnek talepler ----------
   * Gelen kutusu boş görünmesin, üç durum (yeni, yanıtlandı, oturum açıldı)
   * bir bakışta görülsün diye. Hepsi örnek ve öyle yazıyor; alıcı tarafında
   * hiçbir yere bağlı değil. Yalnız "yeni" olan yanıtlanabilir; yanıtı
   * ortak.uretici.ornekYanitlar altında üretici kimliğiyle saklanır. */
  ornekUrunler: {
    'plastik enjeksiyon': ['Şeffaf lamba kapağı, Ø120 mm', 'Kablo klipsi, 4 parça takım', 'Cihaz ayağı, kaymaz'],
    'metal pres': ['Montaj braketi, 2 mm sac', 'Pano arka kapağı', 'Bağlantı plakası, delikli'],
    'CNC işleme': ['Mil burcu, Ø30 mm', 'Pompa flanşı', 'Konum pimi takımı'],
    'alüminyum döküm': ['Motor arka kapağı', 'Soğutucu gövde', 'Pompa gövdesi'],
    'toz boya': ['Raf ayağı boyama', 'Pano kapağı boyama', 'Alüminyum profil boyama']
  },
  ureticiOrnekTalepleri(u) {
    if (!u) return [];
    const urunler = this.ornekUrunler[u.yontem] || ['Örnek parça A', 'Örnek parça B', 'Örnek parça C'];
    const mlz = u.malzemeler || [];
    const malzeme = i => mlz[i % Math.max(1, mlz.length)] || 'beyan edilen malzeme';
    const yer = (il, ilce, enlem, boylam) => ({ il, ilce, enlem, boylam });
    return [
      { anahtar: 'ornek-1', sabit: null, gonderen: 'Örnek Firma B Ltd.', gun: '16.12.2026',
        talep: { urun: urunler[0], yontem: u.yontem, malzeme: malzeme(1), adet: 5000, teslimTarihi: '2027-04-15',
          teslimYeri: yer('Kocaeli', 'Gebze', 40.80, 29.43) } },
      { anahtar: 'ornek-2', gonderen: 'Örnek Firma C San.', gun: '09.12.2026',
        sabit: { durum: 'teklif', termin: '2027-02-20', not: 'Kalıp bizde; ilk numune iki haftada.' },
        talep: { urun: urunler[1], yontem: u.yontem, malzeme: malzeme(0), adet: 12000, teslimTarihi: '2027-02-15',
          teslimYeri: yer('İstanbul', 'Tuzla', 40.82, 29.30) } },
      { anahtar: 'ornek-3', gonderen: 'Örnek Firma D A.Ş.', gun: '02.12.2026', oturum: true,
        sabit: { durum: 'teklif', termin: '2027-01-25', not: '' },
        talep: { urun: urunler[2], yontem: u.yontem, malzeme: malzeme(2), adet: 3000, teslimTarihi: '2027-01-30',
          teslimYeri: yer('Bursa', 'Osmangazi', 40.20, 29.05) } }
    ];
  },
  ornekYanitAnahtari: 'ortak.uretici.ornekYanitlar',
  ornekYaniti(kim, anahtar) {
    const h = this._okuTam(this.ornekYanitAnahtari);
    const y = this.nesneMi(h) ? h[kim + '|' + anahtar] : null;
    if (!this.nesneMi(y)) return null;
    if (y.durum === 'teklif' && this.tarihGecerli(y.termin)) return { durum: 'teklif', termin: y.termin, not: String(y.not || '').slice(0, 160), zaman: Number(y.zaman) || 0 };
    if (y.durum === 'yer-yok') return { durum: 'yer-yok', not: '', zaman: Number(y.zaman) || 0 };
    if (y.durum === 'onerdi' && /^U-\d+$/.test(y.oneri || '') && y.oneri !== kim) return { durum: 'onerdi', oneri: y.oneri, not: String(y.not || '').slice(0, 160), zaman: Number(y.zaman) || 0 };
    return null;
  },
  ornekYanitYaz(kim, anahtar, yanit) {
    const h = this._okuTam(this.ornekYanitAnahtari);
    const o = this.nesneMi(h) ? h : {};
    if (yanit) o[kim + '|' + anahtar] = Object.assign({}, yanit, { zaman: Date.now() });
    else delete o[kim + '|' + anahtar];
    return this._yazTam(this.ornekYanitAnahtari, o);
  },

  /* Giriş ekranı için: sıradaki adım ve ne yapılacağı, tek cümle */
  siradaki(simdi) {
    const yer = this.kaldigiYer();
    if (!yer) return null;
    let metin = '';
    if (yer.id === 'talep') metin = 'Talebi tamamlayıp üreticileri görün.';
    else if (yer.id === 'ureticiler') {
      const g = this.gonderim();
      const d = g ? this.yanitDurumu(g, simdi) : null;
      if (!g) metin = 'Talebi üreticilere gönderin.';
      else {
        const teklif = d.satirlar.filter(s => s.yanit.durum === 'teklif').length;
        const oneri = d.oneriler.filter(o => !o.reddedildi).length;
        metin = (oneri ? oneri + ' öneri onayınızı bekliyor. ' : '') +
          (teklif ? teklif + ' teklif var; birini seçip kalite oturumu açın.' : 'Yanıtlar bekleniyor.');
      }
    }
    else if (yer.id === 'oturum') metin = 'Numune setine bakıp değerlendirmeye başlayın.';
    else if (yer.id === 'degerlendirme') {
      const k = ORTAK.cihazKararlariOku();
      const n = this.akisSeti().filter(kod => ORTAK.gecerliKarar(k[kod])).length;
      metin = n ? 'Değerlendirme yarıda: ' + n + ' / 12 numune.' : '12 numuneye kör karar verin.';
    }
    else if (yer.id === 'gri-bolge') metin = 'İki tarafın ayrıştığı yere, gri bölgeye bakın.';
    else if (yer.id === 'uzlasma') metin = 'Gri bölgedeki numunelerde ortak karar verin.';
    else if (yer.id === 'protokol') metin = 'Kalite protokolünü gözden geçirin.';
    else metin = 'Teslimattan sonra sonucu kaydedin.';
    return { ad: yer.ad, yol: yer.yol, metin };
  },

  /* Alıcının bu üreticiyle oturum açıp açmadığı: üreticiler adımında seçilmiş
   * (varsayılan değil) ya da oturum kaydı yazılmış üretici. */
  oturumUreticisi() {
    const s = this.secilen();
    if (!s) return null;
    const oturum = this.oku('oturum');
    return !s.varsayilan || (oturum && oturum.uretici === s.id) ? s.id : null;
  },

  /* Üreticinin kör kararları: { uretici: "U-09", kararlar: { "N-01": … } } */
  ureticiKaydi() {
    const h = this._okuTam(this.ureticiAnahtar.kararlar);
    if (!this.nesneMi(h) || typeof h.uretici !== 'string' || !this.nesneMi(h.kararlar)) return null;
    const kararlar = {};
    this.akisSeti().forEach(kod => { if (ORTAK.gecerliKarar(h.kararlar[kod])) kararlar[kod] = h.kararlar[kod]; });
    const adet = Object.keys(kararlar).length;
    return { uretici: h.uretici, kararlar, adet, tamam: adet === this.akisSeti().length };
  },
  ureticiKaydiYaz(uretici, kararlar) {
    return this._yazTam(this.ureticiAnahtar.kararlar, { uretici, kararlar });
  },
  ureticiKaydiSil() { this._silTam(this.ureticiAnahtar.kararlar); },

  ureticiKararDurumu() {
    const o = this.oturumUreticisi();
    const k = this.ureticiKaydi();
    const kayit = k && o && k.uretici === o ? k : null;
    if (!kayit || !kayit.tamam) return { durum: 'bekliyor', kayit };
    if (!this.degerlendirmeBitti()) return { durum: 'bekliyor', kayit };
    return { durum: 'gercek', kayit };
  },

  secilen() {
    const s = this.oku('secilen');
    if (!(this.nesneMi(s) && typeof s.id === 'string' && typeof s.ad === 'string')) return null;
    const dizi = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);
    return {
      id: s.id, ad: s.ad, il: String(s.il || ''), ilce: String(s.ilce || ''),
      km: Number.isFinite(Number(s.km)) ? Math.round(Number(s.km)) : 0,
      malzemeler: dizi(s.malzemeler), urunOrnekleri: dizi(s.urunOrnekleri),
      yonlendiren: typeof s.yonlendiren === 'string' ? s.yonlendiren : null,
      varsayilan: !!s.varsayilan
    };
  },
  secilenKaydi(u, km) {
    return {
      id: u.id, ad: u.ad, il: u.il, ilce: u.ilce, km: Math.round(km),
      malzemeler: u.malzemeler || [], urunOrnekleri: u.urunOrnekleri || [], yonlendiren: null
    };
  },
  /* Kayıt yoksa: örnek talebin senaryosunda teklif veren ilk (en yakın) üretici */
  varsayilanSecim(ureticiler, talep) {
    const t = talep || this.talep();
    const a = this.uygunlar(ureticiler, t, this.varsayilanMesafe).filter(x => x.icinde);
    const s = this.senaryo(a, ureticiler, t);
    const ilk = a.find(x => s.olaylar.some(o => o.id === x.u.id && o.durum === 'teklif'));
    return ilk ? this.secilenKaydi(ilk.u, ilk.km) : null;
  },

  /* ---------- Değerlendirme ----------
   * Akışta alıcı 12 numunenin hepsine karar verir; jüri kipinde 6 numunelik set. */
  akisSeti() { return VERI.numuneler.map(n => n.kod); },
  degerlendirmeBitti() {
    const k = ORTAK.cihazKararlariOku();
    return this.akisSeti().every(kod => ORTAK.gecerliKarar(k[kod]));
  },

  /* Uzlaşmada sınırların konumundan bağımsız olarak farklı kararlar
   * ve iki tarafın da kararsız kaldığı numuneler görüşülür. */
  uzlasmaKumesi(t = ORTAK.tur(1, true)) {
    if (!t.ureticiGercek) return { kume: [], tur: t, neden: 'bekliyor' };
    const kume = t.sira.filter((n, i) => t.ureticiDizi[i] === 'kararsiz' || t.ureticiDizi[i] !== t.sayimlar[i].sonuc).map(n => n.kod);
    return { kume, tur: t, neden: 'gruplar' };
  },
  uygunUzlasma(kume) {
    const uz = this.uzlasma();
    return uz && uz.kume.join() === kume.join() ? uz : null;
  },
  verimlilik(tur = ORTAK.tur(1, true)) {
    if (!tur.ureticiGercek) return null;
    const { kume } = this.uzlasmaKumesi(tur);
    const uz = this.uygunUzlasma(kume);
    const baslangic = kume.length;
    const cozulen = kume.filter(k => {
      const o = uz && uz.kararlar[k];
      return o && (o.karar === 'gecer' || o.karar === 'gecmez');
    }).length;
    return { incelenen: tur.sira.length, baslangic, cozulen, acik: baslangic - cozulen,
      oran: baslangic ? 100 * cozulen / baslangic : null };
  },
  verimlilikMetni(tur) {
    const v = this.verimlilik(tur);
    if (!v) return '';
    const giris = v.incelenen + ' numune incelendi. ';
    if (!v.baslangic) return giris + 'Başlangıçta uyuşmazlık yoktu. Uzlaşma gerekmedi.';
    return giris + 'Başlangıçta ' + v.baslangic + ' uyuşmazlık · ' + v.cozulen +
      ' çözüldü · ' + v.acik + ' açık · Çözüm oranı %' +
      v.oran.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
  },
  uzlasma() {
    const u = this.oku('uzlasma');
    if (!this.nesneMi(u) || !Array.isArray(u.kume) || !this.nesneMi(u.kararlar)) return null;
    const kume = u.kume.filter(k => ORTAK.numune(k));
    const kararlar = {};
    kume.forEach(k => {
      const o = u.kararlar[k];
      if (this.nesneMi(o) && ['gecer', 'gecmez', 'acik'].indexOf(o.karar) >= 0) {
        const n = ORTAK.numune(k);
        kararlar[k] = {
          karar: o.karar,
          kosullar: o.karar === 'gecer' && Array.isArray(o.kosullar)
            ? o.kosullar.filter(id => this.kosullar.some(c => c.id === id && c.uygun(n))) : []
        };
      }
    });
    return { kume, kararlar, tarih: typeof u.tarih === 'string' ? u.tarih : this.bugun(), tamam: !!u.tamam };
  },

  /* Ortak karara eklenebilecek koşullar; yalnız GEÇER kararına eklenir.
   * uygun: numuneye anlamlı olup olmadığı. Eski "yalnız C bölgesinde" koşulu kaldırıldı:
   * seri tek bölgedir (A); başka bölge kendi numuneleriyle ayrı seri olur. */
  kosullar: [
    { id: 'logo-haric', ad: 'logo çevresi hariç', uygun: n => n.bolge === 'A' },
    { id: 'en-fazla-2', ad: 'en fazla 2 adet', uygun: () => true },
    { id: 'tek-kusur', ad: 'tek kusur varsa', uygun: () => true }
  ],

  /* Ortak karardan protokol maddesi */
  kuralMetni(n, karar, kosullar) {
    const k = kosullar || [];
    const tur = ORTAK.turAdi[n.tur];
    if (karar === 'gecer') {
      const yer = n.bolge + ' bölgesinde';
      const ek = [];
      if (k.indexOf('logo-haric') >= 0) ek.push('logo çevresi 10 mm içi hariç');
      if (k.indexOf('en-fazla-2') >= 0) ek.push('parça başına en fazla 2 adet');
      if (k.indexOf('tek-kusur') >= 0) ek.push('parçada başka kusur yoksa');
      return yer + ' ' + n.olcu + ' ' + tur + ' geçer' + (ek.length ? '; ' + ek.join('; ') : '') + '.';
    }
    if (karar === 'gecmez') return n.bolge + ' bölgesinde ' + n.olcu + ' ' + tur + ' geçmez.';
    return n.bolge + ' bölgesinde ' + n.olcu + ' ' + tur + ' için sınır açık; karar verilene kadar bu parçalar ayrı kutuda bekletilir ve sevk edilmez.';
  },

  uzlasmaOzeti(uz) {
    const grup = { gecer: [], gecmez: [], acik: [] };
    uz.kume.forEach(kod => grup[(uz.kararlar[kod] || { karar: 'acik' }).karar].push(kod));
    const parca = [];
    if (grup.gecer.length) parca.push('geçer ' + grup.gecer.join(', '));
    if (grup.gecmez.length) parca.push('geçmez ' + grup.gecmez.join(', '));
    if (grup.acik.length) parca.push('açık ' + grup.acik.join(', '));
    return 'Uzlaşma, ' + uz.kume.length + ' numune görüşüldü: ' + parca.join('; ') + '.';
  },

  /* ---------- Hafıza ----------
   * Teslimat sonucu, üretici kimliğine göre. Yalnız iki tarafa görünür;
   * üretici aramasında ve eşleştirmede hiç okunmaz. */
  hafiza() {
    const h = this.oku('hafiza');
    return this.nesneMi(h) ? h : {};
  },
  hafizaKayitlari(id) {
    const l = this.hafiza()[id];
    if (!Array.isArray(l)) return [];
    return l.filter(k => this.nesneMi(k) && (k.sonuc === 'kabul' ||
      (['kismi', 'ret'].indexOf(k.sonuc) >= 0 && ['cizik', 'capak', 'leke'].indexOf(k.tur) >= 0 && ['A', 'B', 'C'].indexOf(k.bolge) >= 0)))
      .map(k => ({ tarih: String(k.tarih || ''), sonuc: k.sonuc, tur: k.tur, bolge: k.bolge, siparis: String(k.siparis || '') }));
  },
  hafizaEkle(id, kayit) {
    const h = this.hafiza();
    const l = Array.isArray(h[id]) ? h[id] : [];
    l.push(kayit);
    h[id] = l;
    return this.yaz('hafiza', h);
  },
  sonucAdi: { kabul: 'kabul', kismi: 'kısmi ret', ret: 'ret' },
  /* Sonraki siparişte görünen satır. taraf: 'uretici' ya da 'alici' */
  hafizaSatiri(k, taraf) {
    if (k.sonuc === 'kabul') {
      return taraf === 'uretici'
        ? 'Daha önce benzer bir işte teslimatınız bu protokolle kabul edildi.'
        : 'Daha önce bu üreticiyle benzer bir işte teslimatı bu protokolle kabul ettiniz.';
    }
    const ne = k.sonuc === 'kismi' ? 'kısmi ret' : 'ret';
    const yer = k.bolge + ' bölgesinde ' + ORTAK.turAdi[k.tur] + ' nedeniyle ';
    return taraf === 'uretici'
      ? 'Daha önce benzer bir işte ' + yer + ne + ' aldınız; bu bölgenin sınırını ayrıca değerlendirin.'
      : 'Daha önce bu üreticiyle benzer bir işte ' + yer + ne + ' verdiniz; bu bölgenin sınırını ayrıca değerlendirin.';
  },

  /* ---------- Süreç çizgisi ---------- */
  gorulduIsaretle(id) {
    const g = this.oku('gorulen');
    const l = Array.isArray(g) ? g : [];
    if (l.indexOf(id) < 0) { l.push(id); this.yaz('gorulen', l); }
  },
  tamamlananlar() {
    const g = this.oku('gorulen');
    const gorulen = Array.isArray(g) ? g : [];
    const s = this.secilen();
    const oturum = this.oku('oturum');
    const uz = this.uzlasma();
    return {
      'talep': this.talepKaydedildi(),
      'ureticiler': !!(s && !s.varsayilan),
      'oturum': this.nesneMi(oturum),
      'degerlendirme': this.ureticiKararDurumu().durum === 'gercek',
      'gri-bolge': gorulen.indexOf('gri-bolge') >= 0,
      'uzlasma': !!(uz && uz.tamam),
      'protokol': gorulen.indexOf('protokol') >= 0,
      'hafiza': !!(s && this.hafizaKayitlari(s.id).length)
    };
  },
  /* Süreç çizgisi: tamamlanan ve öncekiler bağlantı, şimdiki vurgulu,
   * sonrakiler (tamamlanmadıysa) yalnız ad. Dar ekranda önceki, şimdiki ve sayı kalır. */
  surecHTML(aktif, secenek) {
    const s = secenek || {};
    const t = this.tamamlananlar();
    const i0 = this.adimlar.findIndex(a => a.id === aktif);
    const li = this.adimlar.map((a, i) => {
      const no = '<span class="surec-no">' + (i + 1) + '</span>';
      const durum = t[a.id] ? ' tamam' : '';
      const onceki = i === i0 - 1 ? ' onceki' : '';
      if (i === i0) {
        return '<li class="simdi' + durum + '" aria-current="step"><span class="surec-ad">' + no + a.ad + '</span></li>';
      }
      if (i < i0 || t[a.id]) {
        return '<li class="' + (durum + onceki).trim() + '"><a href="' + a.yol + '">' + no + a.ad +
          (t[a.id] ? '<span class="gizli-metin">, tamamlandı</span>' : '') + '</a></li>';
      }
      /* Sonraki adımlar da bağlantı: her sayfa eksik durumda örnek değerlerle açılır. */
      return '<li class="sonra"><a href="' + a.yol + '">' + no + a.ad + '</a></li>';
    }).join('');
    const ileri = s.ileri
      ? '<a class="surec-ileri" id="surecIleri" href="' + s.ileri.yol + '"' + (s.ileri.gizli ? ' hidden' : '') + '>' + s.ileri.metin + '</a>'
      : '';
    return '<nav class="surec' + (s.dar ? ' dar' : '') + '" aria-label="Süreç">' +
      '<a class="surec-giris" href="index.html">Giriş</a>' +
      '<ol>' + li + '</ol>' +
      '<span class="surec-sayi" aria-hidden="true">' + (i0 + 1) + ' / ' + this.adimlar.length + '</span>' +
      ileri + this.rolHTML('alici') + '</nav>';
  },

  /* Tek bilgisayarda gösterim için görünüm anahtarı. Hangi görünümde olunduğu
   * düz yazıyla ve kalın, altı çizili olarak durur; öbürü bağlantıdır. Renk yok. */
  rolHTML(rol) {
    const uretici = rol === 'uretici';
    const simdi = ad => '<span class="rol-simdi" aria-current="page">' + ad + '</span>';
    return '<span class="rol" role="group" aria-label="Görünüm">' +
      (uretici ? '<a href="ureticiler.html">Alıcı görünümü</a>' : simdi('Alıcı görünümü')) +
      (uretici ? simdi('Üretici görünümü') : '<a href="uretici.html">Üretici görünümü</a>') +
      '</span>';
  },

  /* Üretici görünümünün çizgisi: gelen talep ve kör değerlendirme.
   * Değerlendirme adımı alıcı bu üreticiyle oturum açınca bağlantı olur. */
  ureticiCizgisi(aktif, secenek) {
    const s = secenek || {};
    const kim = s.kim || this.ureticiKim() || this.varsayilanUretici;
    const oturum = this.oturumUreticisi() === kim;
    const kayit = this.ureticiKaydi();
    const t = {
      talep: !!this.ureticiYaniti(kim),
      degerlendirme: !!(kayit && kayit.uretici === kim && kayit.tamam)
    };
    const adimlar = [
      { id: 'talep', ad: 'Gelen talepler', yol: 'uretici.html', acik: true },
      { id: 'degerlendirme', ad: 'Değerlendirme', yol: 'degerlendirme.html?rol=uretici', acik: oturum }
    ];
    const i0 = adimlar.findIndex(a => a.id === aktif);
    const li = adimlar.map((a, i) => {
      const no = '<span class="surec-no">' + (i + 1) + '</span>';
      const durum = t[a.id] ? ' tamam' : '';
      const ek = t[a.id] ? '<span class="gizli-metin">, tamamlandı</span>' : '';
      if (i === i0) return '<li class="simdi' + durum + '" aria-current="step"><span class="surec-ad">' + no + a.ad + ek + '</span></li>';
      const onceki = i === i0 - 1 ? ' onceki' : '';
      if (!a.acik) return '<li class="sonra' + onceki + '"><span class="surec-ad">' + no + a.ad + '</span></li>';
      return '<li class="' + ((i > i0 ? 'sonra' : '') + durum + onceki).trim() + '"><a href="' + a.yol + '">' + no + a.ad + ek + '</a></li>';
    }).join('');
    return '<nav class="surec uretici-cizgisi' + (s.dar ? ' dar' : '') + '" aria-label="Üretici adımları">' +
      '<a class="surec-giris" href="index.html">Giriş</a>' +
      '<span class="surec-kim">' + ORTAK.kacis(kim) + '</span>' +
      '<ol>' + li + '</ol>' +
      this.rolHTML('uretici') + '</nav>';
  },

  /* Kaldığı yer: tamamlanmamış ilk adım (giriş sayfasındaki "Sürdür" için) */
  kaldigiYer() {
    const t = this.tamamlananlar();
    if (!Object.keys(t).some(k => t[k])) return null;
    return this.adimlar.find(a => !t[a.id]) || this.adimlar[this.adimlar.length - 1];
  },

  /* Üretici verisi: ../veri/ureticiler.json (sayfalar http üzerinden açılır) */
  ureticileriYukle() {
    return fetch('../veri/ureticiler.json', { cache: 'no-cache' })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => ({ not: d.not || '', ureticiler: Array.isArray(d.ureticiler) ? d.ureticiler : [] }));
  }
};

/* Node ile sınama için (tarayıcıda etkisiz) */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { VERI, ORTAK, GORSEL_AYARI, KODLAR, AKIS };
}
