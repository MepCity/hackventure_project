/*
 * veri.js — Tasarım B (Editoryal)
 * Örnek veri, görsel kaynağı ayarı ve üç ekranın ortak hesapları.
 * Her şey bu dosyada; sayfalar yalnız okur.
 */

/* ------------------------------------------------------------------
 * GÖRSEL KAYNAĞI: gerçek fotoğraflara geçiş yalnız buradan yapılır.
 * gercekFotograf: true yapılınca her numune için
 * klasor + kod + uzanti (ör. gorseller/N-01.jpg) yüklenir.
 * ------------------------------------------------------------------ */
const GORSEL_AYAR = {
  gercekFotograf: false,
  klasor: "gorseller/",
  uzanti: ".jpg"
};

/* Karar dizgilerini okunur tutmak için kısa yazım:
 * g = gecer, k = kararsiz, x = gecmez. Sıra N-01 … N-12.
 * Ortaya çıkan nesneler şartnamedeki biçimle birebir aynıdır:
 * { "N-01": "gecer", ... } */
const _KODLAR = ["N-01", "N-02", "N-03", "N-04", "N-05", "N-06",
                 "N-07", "N-08", "N-09", "N-10", "N-11", "N-12"];
function _kararlar(dizgi) {
  const harf = { g: "gecer", k: "kararsiz", x: "gecmez" };
  const temiz = dizgi.replace(/\s+/g, "");
  const sonuc = {};
  for (let i = 0; i < temiz.length; i++) sonuc[_KODLAR[i]] = harf[temiz[i]];
  return sonuc;
}

const VERI = {
  urun: {
    ad: "Kapak",
    tanim: "Parlak siyah ABS kapak",
    cap: "Ø 64 mm",
    malzeme: "ABS, siyah, boyasız",
    yuzey: "Yüksek parlak, kalıptan çıktığı gibi"
  },

  numuneler: [
    { kod: "N-01", tur: "cizik", bolge: "C", siddet: 1,  olcu: "1,2 mm",   aciklama: "İç yüzde kısa, sığ çizik" },
    { kod: "N-02", tur: "leke",  bolge: "C", siddet: 2,  olcu: "Ø 1,5 mm", aciklama: "İç yüzde küçük mat leke" },
    { kod: "N-03", tur: "cizik", bolge: "B", siddet: 3,  olcu: "2,0 mm",   aciklama: "Yan yüzde ince, düz çizik" },
    { kod: "N-04", tur: "capak", bolge: "C", siddet: 4,  olcu: "0,3 mm",   aciklama: "İç yüzde ayrım çizgisinde ince çapak" },
    { kod: "N-05", tur: "cizik", bolge: "A", siddet: 5,  olcu: "2,5 mm",   aciklama: "Ön yüzde, logodan uzak kenar yakınında çizik" },
    { kod: "N-06", tur: "leke",  bolge: "B", siddet: 6,  olcu: "Ø 3,0 mm", aciklama: "Yan yüzde parlaklığı kesen mat leke" },
    { kod: "N-07", tur: "capak", bolge: "B", siddet: 7,  olcu: "0,6 mm",   aciklama: "Yan yüzde ayrım çizgisi boyunca çapak" },
    { kod: "N-08", tur: "cizik", bolge: "C", siddet: 8,  olcu: "4,0 mm",   aciklama: "İç yüzde uzun, belirgin çizik" },
    { kod: "N-09", tur: "leke",  bolge: "A", siddet: 9,  olcu: "Ø 4,5 mm", aciklama: "Ön yüzde bulanık mat leke" },
    { kod: "N-10", tur: "cizik", bolge: "A", siddet: 10, olcu: "6,0 mm",   aciklama: "Ön yüzde logo çevresinde derin çizik" },
    { kod: "N-11", tur: "capak", bolge: "A", siddet: 11, olcu: "1,0 mm",   aciklama: "Ön yüz kenarında elle hissedilen çapak" },
    { kod: "N-12", tur: "leke",  bolge: "A", siddet: 12, olcu: "Ø 8,0 mm", aciklama: "Ön yüzün ortasında geniş mat leke" }
  ],

  /* İlk tur. Üretici N-01…N-08 geçer, sonrası geçmez (tutarlı). */
  uretici: _kararlar("gggg gggg xxxx"),

  /* Alıcı tarafı, 8 katılımcı. Çoğunluk N-01…N-04 geçer,
   * N-05…N-07 bölünmüş, sonrası geçmez.
   * K6 tutarsız: N-03'e geçmez deyip daha ağır N-04, N-06, N-10'a geçer demiş. */
  katilimcilar: [
    { ad: "K1", kararlar: _kararlar("gggg ggkx xxxx") },
    { ad: "K2", kararlar: _kararlar("gggg gggx xxxx") },
    { ad: "K3", kararlar: _kararlar("gggg kxxx xxxx") },
    { ad: "K4", kararlar: _kararlar("gggg gggg kxxx") },
    { ad: "K5", kararlar: _kararlar("gggk xxxx xxxx") },
    { ad: "K6", kararlar: _kararlar("ggxg kgxk xgxx") },
    { ad: "K7", kararlar: _kararlar("gggg xxxx xxxx") },
    { ad: "K8", kararlar: _kararlar("gkgg kkkx xxxx") }
  ],

  /* İkinci tur (uzlaşma sonrası). İki sınır N-05 ile N-06 arasına yaklaşır:
   * alıcı çoğunluğu N-05'e kadar geçer, üretici N-06'ya kadar.
   * Gri bölgede yalnız N-06 kalır. K6 hâlâ tutarsız (N-10). */
  ikinciTur: {
    uretici: _kararlar("gggg ggxx xxxx"),
    katilimcilar: [
      { ad: "K1", kararlar: _kararlar("gggg gkxx xxxx") },
      { ad: "K2", kararlar: _kararlar("gggg ggxx xxxx") },
      { ad: "K3", kararlar: _kararlar("gggg gxxx xxxx") },
      { ad: "K4", kararlar: _kararlar("gggg ggkx xxxx") },
      { ad: "K5", kararlar: _kararlar("gggg kxxx xxxx") },
      { ad: "K6", kararlar: _kararlar("gggg gkxx xgxx") },
      { ad: "K7", kararlar: _kararlar("gggg xxxx xxxx") },
      { ad: "K8", kararlar: _kararlar("gggg gkxx xxxx") }
    ]
  },

  /* Jüri telefonda bu altı numuneyi görür. */
  juriSeti: ["N-02", "N-04", "N-05", "N-07", "N-09", "N-11"],

  /* Protokol belgesinin sabit bilgileri. */
  protokol: {
    belgeNo: "KP-2026-014",
    revizyon: "1",
    tarih: "19.12.2026",
    alici: "Örnek Alıcı A.Ş.",
    uretici: "Örnek Plastik Ltd. Şti.",
    revizyonlar: [
      { rev: "0", tarih: "18.12.2026", aciklama: "İlk değerlendirme turu: 8 katılımcı, 12 numune. Gri bölge 4 numune (N-05…N-08).", hazirlayan: "Alıcı kalite" },
      { rev: "1", tarih: "19.12.2026", aciklama: "Uzlaşma turu. Sınırlar N-05 ile N-06 arasına yaklaştı; N-06 açık kaldı.", hazirlayan: "Ortak" }
    ],
    kosullar: [
      "C bölgesinde 3 mm'ye kadar çizik geçer; daha uzunu geçmez.",
      "B bölgesinde 2 mm'ye kadar çizik geçer.",
      "A bölgesinde logo çevresi 10 mm içinde hiçbir çizik geçmez.",
      "A bölgesinde logodan 10 mm'den uzakta 2,5 mm'ye kadar tek çizik geçer.",
      "B ve C bölgesinde 0,3 mm'ye kadar çapak geçer. A bölgesinde çapak geçmez.",
      "C bölgesinde Ø 2 mm'ye kadar mat leke geçer. A bölgesinde mat leke geçmez.",
      "Aynı parçada birden fazla kusur varsa en ağır olanı esas alınır."
    ],
    degerlendirme: [
      { ad: "Bakış mesafesi", deger: "50 cm" },
      { ad: "Bakış süresi", deger: "5 sn" },
      { ad: "Işık", deger: "1000 lüks" },
      { ad: "Bakış açısı", deger: "Dik ve 45°" },
      { ad: "Görüş", deger: "Normal, gözlükle" }
    ]
  }
};


/* ------------------------------------------------------------------
 * ORTAK: üç ekranın paylaştığı hesaplar ve görsel üretimi
 * ------------------------------------------------------------------ */
const ORTAK = {
  depoAnahtari: "ortak.kararlar",

  turAdi: { cizik: "çizik", capak: "çapak", leke: "leke" },
  bolgeAdi: { A: "görünen ön yüz", B: "yan yüz", C: "görünmeyen iç yüz" },
  kararAdi: { gecer: "GEÇER", kararsiz: "KARARSIZ", gecmez: "GEÇMEZ" },

  numune(kod) {
    return VERI.numuneler.find(n => n.kod === kod) || null;
  },

  sirali() {
    return VERI.numuneler.slice().sort((a, b) => a.siddet - b.siddet);
  },

  gecerliKarar(k) {
    return k === "gecer" || k === "kararsiz" || k === "gecmez";
  },

  cihazKararlariOku() {
    try {
      const ham = localStorage.getItem(this.depoAnahtari);
      const o = ham ? JSON.parse(ham) : {};
      return o && typeof o === "object" && !Array.isArray(o) ? o : {};
    } catch (e) {
      return {};
    }
  },

  cihazKararlariYaz(o) {
    try {
      localStorage.setItem(this.depoAnahtari, JSON.stringify(o));
      return true;
    } catch (e) {
      return false;
    }
  },

  /* Şiddet sırasına dizilmiş kararlardan tek bir "buraya kadar geçer" sınırı çıkar.
   * Geçmez denmiş bir numuneden daha ağır birine geçer denmişse sınır yoktur.
   * KARARSIZ ve boş kararlar sıralamayı bozmaz.
   * Dönüş: { tutarli: true, sinir: k }  (ilk k numune geçer tarafında)
   *     ya { tutarli: false } */
  sinirBul(dizi) {
    let gecmezGoruldu = false;
    let sonGecer = -1;
    for (let i = 0; i < dizi.length; i++) {
      const k = dizi[i];
      if (k === "gecmez") gecmezGoruldu = true;
      else if (k === "gecer") {
        if (gecmezGoruldu) return { tutarli: false };
        sonGecer = i;
      }
    }
    return { tutarli: true, sinir: sonGecer + 1 };
  },

  /* Bir turun bütün hesabı. no: 1 ya da 2. cihazDahil: bu cihazın kararı eklensin mi. */
  tur(no, cihazDahil) {
    const kaynak = no === 2 ? VERI.ikinciTur : VERI;
    const sira = this.sirali();
    const katilimcilar = kaynak.katilimcilar.map(k => ({ ad: k.ad, kararlar: k.kararlar, cihaz: false }));

    if (cihazDahil) {
      const ham = this.cihazKararlariOku();
      const temiz = {};
      Object.keys(ham).forEach(kod => {
        if (this.gecerliKarar(ham[kod]) && sira.some(n => n.kod === kod)) temiz[kod] = ham[kod];
      });
      if (Object.keys(temiz).length) katilimcilar.push({ ad: "Siz", kararlar: temiz, cihaz: true });
    }

    katilimcilar.forEach(k => {
      k.sinir = this.sinirBul(sira.map(n => k.kararlar[n.kod] || null));
    });

    const sayimlar = sira.map(n => {
      const s = { gecer: 0, kararsiz: 0, gecmez: 0, n: 0, sonuc: null };
      katilimcilar.forEach(k => {
        const v = k.kararlar[n.kod];
        if (this.gecerliKarar(v)) { s[v]++; s.n++; }
      });
      if (s.n) s.sonuc = s.gecer > s.n / 2 ? "gecer" : (s.gecmez > s.n / 2 ? "gecmez" : "kararsiz");
      return s;
    });

    const ureticiDizi = sira.map(n => kaynak.uretici[n.kod] || null);
    const ureticiSinir = this.sinirBul(ureticiDizi);
    const aliciSinir = this.sinirBul(sayimlar.map(s => s.sonuc));

    let gri = null;
    if (ureticiSinir.tutarli && aliciSinir.tutarli) {
      const bas = Math.min(ureticiSinir.sinir, aliciSinir.sinir);
      const son = Math.max(ureticiSinir.sinir, aliciSinir.sinir);
      gri = { bas, son, adet: son - bas, kodlar: sira.slice(bas, son).map(n => n.kod) };
    }

    return { no, sira, katilimcilar, sayimlar, ureticiDizi, ureticiSinir, aliciSinir, gri };
  },

  /* ---------------- Görsel ---------------- */

  /* Bir numunenin görseli. Gerçek fotoğrafa geçiş GORSEL_AYAR üzerinden.
   * secenek.kor: true ise erişilebilir adda kusur bilgisi verilmez (kör değerlendirme). */
  gorselHTML(n, secenek) {
    const s = secenek || {};
    const ad = s.kor
      ? "Numune " + n.kod + " görseli"
      : "Numune " + n.kod + ": " + this.turAdi[n.tur] + ", " + n.bolge + " bölgesi, " + n.olcu;
    if (GORSEL_AYAR.gercekFotograf) {
      const yol = GORSEL_AYAR.klasor + n.kod + GORSEL_AYAR.uzanti;
      return '<div class="gorsel"><img src="' + yol + '" alt="' + ad + '" decoding="async"></div>';
    }
    return '<div class="gorsel">' + this.yerTutucuSVG(n, ad) +
      '<span class="yer-tutucu" aria-hidden="true">YER TUTUCU</span></div>';
  },

  _sayac: 0,

  _rastgele(tohum) {
    let t = tohum >>> 0;
    return function () {
      t = (t + 0x6D2B79F5) >>> 0;
      let x = Math.imul(t ^ (t >>> 15), 1 | t);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  },

  /* Parlak siyah yüzey, soldan yan ışık; şiddet arttıkça kusur büyür.
   * 400×400 birimlik çizim, kutuyu kesip doldurur (slice). */
  yerTutucuSVG(n, ad) {
    const id = "yt" + (++this._sayac);
    const r = this._rastgele(n.siddet * 9973 + 17);
    const s = n.siddet;
    const g = (s - 1) / 11;           // 0 … 1 güç
    const f = v => v.toFixed(1);

    let defs =
      '<linearGradient id="' + id + 'y" x1="0" y1="0" x2="1" y2=".35">' +
        '<stop offset="0" stop-color="#55575c"/><stop offset=".16" stop-color="#1e1f22"/>' +
        '<stop offset=".5" stop-color="#0c0c0d"/><stop offset="1" stop-color="#050506"/></linearGradient>' +
      '<radialGradient id="' + id + 'p" cx=".2" cy=".28" r=".55">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<filter id="' + id + 'b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>';

    /* Ön yüz kadrajı: parçanın kenarı sağ altta görünür; logo sol üstte */
    const KX = 120, KY = 110, KR = 300, LX = 165, LY = 160;
    const logoYakini = n.aciklama.indexOf("logo çevresinde") !== -1;
    const logoUzagi = n.aciklama.indexOf("logodan uzak") !== -1;

    let taban = "";
    if (n.bolge === "A") {
      taban =
        '<rect width="400" height="400" fill="#2c2d30"/>' +
        '<circle cx="' + KX + '" cy="' + KY + '" r="' + KR + '" fill="url(#' + id + 'y)"/>' +
        '<circle cx="' + KX + '" cy="' + KY + '" r="' + KR + '" fill="url(#' + id + 'p)"/>' +
        '<circle cx="' + KX + '" cy="' + KY + '" r="' + (KR - 1) + '" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>' +
        /* Ön yüzdeki kabartma logo (yer tutucu) */
        '<g fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="2">' +
          '<circle cx="' + LX + '" cy="' + LY + '" r="40"/><circle cx="' + LX + '" cy="' + LY + '" r="26"/>' +
          '<path d="M' + (LX - 26) + ' ' + LY + 'h52"/></g>';
    } else if (n.bolge === "B") {
      defs += '<linearGradient id="' + id + 's" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#0a0a0b"/><stop offset=".22" stop-color="#46484d"/>' +
        '<stop offset=".34" stop-color="#18191b"/><stop offset=".7" stop-color="#0a0a0b"/>' +
        '<stop offset="1" stop-color="#16171a"/></linearGradient>';
      taban =
        '<rect width="400" height="400" fill="#2c2d30"/>' +
        '<rect y="30" width="400" height="34" fill="#101012"/>' +
        '<rect y="64" width="400" height="336" fill="url(#' + id + 's)"/>' +
        '<path d="M0 64H400" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/>';
    } else {
      defs += '<radialGradient id="' + id + 'i" cx=".62" cy=".55" r=".62">' +
        '<stop offset="0" stop-color="#060607"/><stop offset=".7" stop-color="#0e0f10"/>' +
        '<stop offset=".93" stop-color="#3a3c40"/><stop offset="1" stop-color="#1a1b1d"/></radialGradient>';
      taban =
        '<rect width="400" height="400" fill="#141517"/>' +
        '<circle cx="200" cy="200" r="250" fill="url(#' + id + 'i)"/>' +
        '<circle cx="200" cy="200" r="250" fill="url(#' + id + 'p)"/>' +
        '<circle cx="200" cy="200" r="249" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.5"/>';
    }

    let kusur = "";

    if (n.tur === "cizik") {
      const cizik = (cx, cy, L, aci, w) => {
        const dx = Math.cos(aci) * L / 2, dy = Math.sin(aci) * L / 2;
        const bk = (r() - 0.5) * L * 0.18;
        const qx = cx - Math.sin(aci) * bk, qy = cy + Math.cos(aci) * bk;
        const d = "M" + f(cx - dx) + " " + f(cy - dy) + "Q" + f(qx) + " " + f(qy) + " " + f(cx + dx) + " " + f(cy + dy);
        return '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity="' + f(0.1 + g * 0.14) +
            '" stroke-width="' + f(w * 5) + '" stroke-linecap="round" filter="url(#' + id + 'b)"/>' +
          '<path d="' + d + '" fill="none" stroke="#000" stroke-opacity=".85" stroke-width="' + f(w + 1.4) + '" stroke-linecap="round"/>' +
          '<path d="' + d + '" transform="translate(-.7 -.7)" fill="none" stroke="#e8e8ea" stroke-opacity="' +
            f(0.5 + g * 0.4) + '" stroke-width="' + f(Math.max(0.6, w * 0.6)) + '" stroke-linecap="round"/>';
      };
      const L = 46 + s * 24;
      const aci = (-28 + r() * 40) * Math.PI / 180;
      let cx = 200 + (r() - 0.5) * 50, cy = 200 + (r() - 0.5) * 50;
      if (logoYakini) { cx = LX + 18; cy = LY + 22; }
      if (logoUzagi) { cx = 268; cy = 262; }
      const w = 0.8 + s * 0.24;
      kusur += cizik(cx, cy, L, aci, w);
      if (s >= 7) kusur += cizik(cx + 22, cy + 26, L * 0.42, aci + 0.12, w * 0.6);
      if (s >= 10) kusur += cizik(cx - 40, cy - 30, L * 0.25, aci - 0.3, w * 0.5);
    }

    if (n.tur === "capak") {
      const len = 80 + s * 20;
      const h = 3 + s * 2.4;
      const N = 20;
      const ust = [];
      if (n.bolge === "A") {
        /* Ön yüzün kenarı boyunca, dışa taşan çapak */
        const merkez = Math.atan2(290, 280);
        const yari = (len / KR) / 2;
        const alt = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N;
          const a = merkez - yari + 2 * yari * t;
          const zarf = Math.pow(Math.sin(Math.PI * t), 0.6);
          const rr = KR + h * zarf * (0.55 + 0.45 * r());
          ust.push(f(KX + Math.cos(a) * rr) + "," + f(KY + Math.sin(a) * rr));
          alt.unshift(f(KX + Math.cos(a) * (KR - 1)) + "," + f(KY + Math.sin(a) * (KR - 1)));
        }
        kusur += '<polygon points="' + ust.concat(alt).join(" ") + '" fill="#3a3c40" fill-opacity=".9"/>' +
          '<polyline points="' + ust.join(" ") + '" fill="none" stroke="#e6e6e6" stroke-opacity="' +
          f(0.55 + g * 0.4) + '" stroke-width="1.6"/>';
      } else {
        /* Kalıp ayrım çizgisi boyunca çapak */
        const y0 = 232;
        const x0 = 200 - len / 2 + (r() - 0.5) * 40;
        for (let i = 0; i <= N; i++) {
          const t = i / N;
          const zarf = Math.pow(Math.sin(Math.PI * t), 0.6);
          ust.push(f(x0 + len * t) + "," + f(y0 - h * zarf * (0.55 + 0.45 * r())));
        }
        kusur +=
          '<path d="M0 ' + y0 + 'H400" stroke="#fff" stroke-opacity=".16" stroke-width="1"/>' +
          '<path d="M0 ' + (y0 + 1.2) + 'H400" stroke="#000" stroke-opacity=".5" stroke-width="1"/>' +
          '<polygon points="' + ust.join(" ") + " " + f(x0 + len) + "," + y0 + " " + f(x0) + "," + y0 + '" fill="#3a3c40" fill-opacity=".85"/>' +
          '<polyline points="' + ust.join(" ") + '" fill="none" stroke="#e6e6e6" stroke-opacity="' +
          f(0.55 + g * 0.4) + '" stroke-width="1.6"/>';
      }
    }

    if (n.tur === "leke") {
      defs +=
        '<radialGradient id="' + id + 'l">' +
          '<stop offset="0" stop-color="#9a9b9e" stop-opacity="' + f(0.35 + g * 0.25) + '"/>' +
          '<stop offset=".65" stop-color="#77797c" stop-opacity="' + f(0.22 + g * 0.15) + '"/>' +
          '<stop offset="1" stop-color="#6a6b6e" stop-opacity="0"/></radialGradient>' +
        '<filter id="' + id + 'd" x="-50%" y="-50%" width="200%" height="200%">' +
          '<feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="' + s + '" result="t"/>' +
          '<feDisplacementMap in="SourceGraphic" in2="t" scale="' + (14 + s * 2) + '" xChannelSelector="R" yChannelSelector="G"/>' +
          '<feGaussianBlur stdDeviation="1.5"/></filter>';
      const rx = 14 + s * 7;
      const ry = rx * (0.7 + r() * 0.3);
      const cx = 200 + (r() - 0.5) * 40, cy = 200 + (r() - 0.5) * 40;
      kusur += '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(rx) + '" ry="' + f(ry) +
        '" fill="url(#' + id + 'l)" filter="url(#' + id + 'd)"/>';
      if (s >= 6) {
        for (let i = 0; i < 3; i++) {
          const a = r() * Math.PI * 2, uz = rx * (1.1 + r() * 0.4), kr = 4 + r() * s * 0.8;
          kusur += '<ellipse cx="' + f(cx + Math.cos(a) * uz) + '" cy="' + f(cy + Math.sin(a) * uz) +
            '" rx="' + f(kr) + '" ry="' + f(kr * 0.8) + '" fill="url(#' + id + 'l)" filter="url(#' + id + 'd)"/>';
        }
      }
    }

    return '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      ad + '"><defs>' + defs + "</defs>" + taban + kusur + "</svg>";
  },

  /* Parça kesiti: A dış üst yüz, B dış yan yüz, C iç yüz. Etkin bölge kalın çizilir. */
  bolgeSemasi(bolge, renk) {
    const soluk = renk && renk.soluk || "#5a5d63";
    const etkin = renk && renk.etkin || "#e9e9e5";
    const yol = {
      A: "M14 8H66",
      B: "M8 46V14Q8 8 14 8M66 8Q72 8 72 14V46",
      C: "M16 46V20Q16 16 20 16H60Q64 16 64 20V46"
    };
    let svg = '<svg class="bolge-semasi" viewBox="0 0 80 52" aria-hidden="true">';
    svg += '<path d="M8 46V14Q8 8 14 8H66Q72 8 72 14V46M16 46V20Q16 16 20 16H60Q64 16 64 20V46M8 46H16M64 46H72" fill="none" stroke="' + soluk + '" stroke-width="1.5"/>';
    svg += '<path d="' + yol[bolge] + '" fill="none" stroke="' + etkin + '" stroke-width="4.5" stroke-linecap="round"/>';
    svg += "</svg>";
    return svg;
  }
};
