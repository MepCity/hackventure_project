/* Tasarım A: örnek veri ve ortak yardımcılar.
   Üç ekran da bu dosyayı kullanır. Arka uç yok; veri sayfaya gömülüdür. */
'use strict';

/* ------------------------------------------------------------------
   Görsel kaynağı: gerçek fotoğraflara geçiş yalnız buradan yapılır.
   gercekFotograf true olunca her numune için gorseller/N-01.jpg gibi
   dosyalar kullanılır; false iken kusur, SVG yer tutucu olarak çizilir.
   ------------------------------------------------------------------ */
const GORSEL_AYARI = {
  gercekFotograf: false,
  yol: (kod) => `gorseller/${kod}.jpg`,
};

const KODLAR = ['N-01', 'N-02', 'N-03', 'N-04', 'N-05', 'N-06',
                'N-07', 'N-08', 'N-09', 'N-10', 'N-11', 'N-12'];

/* Kısa yazım: "GGKR..." dizgisi şiddet sırasıyla N-01…N-12 kararlarına açılır.
   G = gecer, K = kararsiz, R = gecmez (ret). Ortaya çıkan nesne şartnamedeki
   biçimdedir: { "N-01": "gecer", ... } */
function kararlariAc(dizgi) {
  const harf = { G: 'gecer', K: 'kararsiz', R: 'gecmez' };
  const sonuc = {};
  [...dizgi].forEach((h, i) => { sonuc[KODLAR[i]] = harf[h]; });
  return sonuc;
}

const VERI = {
  urun: 'Parlak siyah ABS kapak, Ø64 mm',
  numuneler: [
    { kod: 'N-01', tur: 'cizik', bolge: 'C', siddet: 1,  olcu: '1,2 mm',    aciklama: 'İç yüzde kısa, sığ çizik' },
    { kod: 'N-02', tur: 'leke',  bolge: 'B', siddet: 2,  olcu: 'Ø1,5 mm',   aciklama: 'Yan yüzde soluk, mat leke' },
    { kod: 'N-03', tur: 'cizik', bolge: 'B', siddet: 3,  olcu: '2,8 mm',    aciklama: 'Yan yüzde tek, ince çizik' },
    { kod: 'N-04', tur: 'capak', bolge: 'C', siddet: 4,  olcu: '4 mm boy',  aciklama: 'İç kenarda alçak çapak' },
    { kod: 'N-05', tur: 'cizik', bolge: 'A', siddet: 5,  olcu: '3,1 mm',    aciklama: 'Ön yüzde ışığa karşı görünen ince çizik' },
    { kod: 'N-06', tur: 'leke',  bolge: 'A', siddet: 6,  olcu: 'Ø3 mm',     aciklama: 'Ön yüzde mat leke, parlaklık kaybı' },
    { kod: 'N-07', tur: 'capak', bolge: 'B', siddet: 7,  olcu: '7 mm boy',  aciklama: 'Ayırma çizgisinden taşan çapak' },
    { kod: 'N-08', tur: 'cizik', bolge: 'A', siddet: 8,  olcu: '6,5 mm',    aciklama: 'Ön yüzde logo yakınında çizik', logo: true },
    { kod: 'N-09', tur: 'leke',  bolge: 'B', siddet: 9,  olcu: 'Ø5 mm',     aciklama: 'Yan yüzde geniş, mat leke' },
    { kod: 'N-10', tur: 'capak', bolge: 'A', siddet: 10, olcu: '11 mm boy', aciklama: 'Ön yüz kenarında taşkın çapak' },
    { kod: 'N-11', tur: 'cizik', bolge: 'A', siddet: 11, olcu: '12 mm',     aciklama: 'Ön yüzde çapraz, derin çizik' },
    { kod: 'N-12', tur: 'leke',  bolge: 'A', siddet: 12, olcu: 'Ø8 mm',     aciklama: 'Ön yüzde geniş, belirgin leke' },
  ],

  /* İlk tur. Üretici N-01…N-08 geçer, sonrası geçmez (tutarlı). */
  uretici: kararlariAc('GGGGGGGGRRRR'),

  /* Çoğunluk N-01…N-04 geçer, N-05…N-07 bölünmüş, N-08 ve sonrası geçmez.
     K6 tutarsız: N-03 için geçmez, daha ağır N-04 için geçer demiş. */
  katilimcilar: [
    { ad: 'K1', kararlar: kararlariAc('GGGGGKRRRRRR') },
    { ad: 'K2', kararlar: kararlariAc('GGGGKKKRRRRR') },
    { ad: 'K3', kararlar: kararlariAc('GGGGGGKRRRRR') },
    { ad: 'K4', kararlar: kararlariAc('GGGKRRRRRRRR') },
    { ad: 'K5', kararlar: kararlariAc('GGGGGGGKRRRR') },
    { ad: 'K6', kararlar: kararlariAc('GGRGKGGRRRRR') },
    { ad: 'K7', kararlar: kararlariAc('GGGGKRRRRRRR') },
    { ad: 'K8', kararlar: kararlariAc('GGGGGKKRRRRR') },
  ],

  /* Uzlaşma sonrası ikinci tur. Üretici N-06'ya kadar geçer; çoğunluk
     N-05'e kadar geçer, N-06 bölünmüş. Gri bölge tek numuneye (N-06) iner,
     kapanmaz. K6 bu turda da tutarsız kalıyor. */
  ikinciTur: {
    uretici: kararlariAc('GGGGGGRRRRRR'),
    katilimcilar: [
      { ad: 'K1', kararlar: kararlariAc('GGGGGKRRRRRR') },
      { ad: 'K2', kararlar: kararlariAc('GGGGGKRRRRRR') },
      { ad: 'K3', kararlar: kararlariAc('GGGGGGRRRRRR') },
      { ad: 'K4', kararlar: kararlariAc('GGGGKRRRRRRR') },
      { ad: 'K5', kararlar: kararlariAc('GGGGGGKRRRRR') },
      { ad: 'K6', kararlar: kararlariAc('GGGGRGRRRRRR') },
      { ad: 'K7', kararlar: kararlariAc('GGGGGRRRRRRR') },
      { ad: 'K8', kararlar: kararlariAc('GGGGGKRRRRRR') },
    ],
  },
};

/* ------------------------------------------------------------------
   Sözlükler
   ------------------------------------------------------------------ */
const KARAR_ADI = { gecer: 'geçer', kararsiz: 'kararsız', gecmez: 'geçmez', bolunmus: 'bölünmüş' };
const KARAR_BUYUK = { gecer: 'GEÇER', kararsiz: 'KARARSIZ', gecmez: 'GEÇMEZ' };
const TUR_ADI = { cizik: 'çizik', capak: 'çapak', leke: 'leke' };
const BOLGE_ADI = { A: 'Görünen ön yüz', B: 'Yan yüz', C: 'Görünmeyen iç yüz' };
const GECERLI_KARARLAR = new Set(['gecer', 'kararsiz', 'gecmez']);

/* ------------------------------------------------------------------
   Hesap
   ------------------------------------------------------------------ */
function sirala(numuneler) {
  return [...numuneler].sort((a, b) => a.siddet - b.siddet);
}

/* Şiddet sırasına dizili kararlardan "buraya kadar geçer" sınırı.
   Bir geçmez kararından daha ağır bir numuneye geçer denmişse sınır çıkmaz;
   yapay sınır üretilmez. k: sınırın solunda kalan numune sayısı. */
function sinirBul(dizi) {
  const ilkGecmez = dizi.indexOf('gecmez');
  if (ilkGecmez >= 0) {
    for (let j = ilkGecmez + 1; j < dizi.length; j++) {
      if (dizi[j] === 'gecer') return { tutarli: false, gecmez: ilkGecmez, gecer: j };
    }
  }
  return { tutarli: true, k: dizi.lastIndexOf('gecer') + 1 };
}

/* Tek numune için çoğunluk: yarıdan fazlası aynı kararı vermişse o karar,
   yoksa "bolunmus". Karar verilmemişse null. */
function cogunlukKarari(liste) {
  const sayi = { gecer: 0, kararsiz: 0, gecmez: 0 };
  let n = 0;
  liste.forEach((k) => { if (GECERLI_KARARLAR.has(k)) { sayi[k]++; n++; } });
  if (!n) return null;
  for (const k of ['gecer', 'gecmez', 'kararsiz']) if (sayi[k] * 2 > n) return k;
  return 'bolunmus';
}

/* ------------------------------------------------------------------
   Karar simgeleri: renk tek başına taşımaz, biçim de ayrışır.
   geçer: dolu daire · geçmez: üstü çizili daire · kararsız: yarım dolu daire
   ------------------------------------------------------------------ */
function kararSimgesi(tur, s = {}) {
  const cihaz = s.cihaz ? '<circle class="s-cihaz" cx="9" cy="9" r="8.3"/>' : '';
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
    case 'gizli':
      ic = '<circle class="s-gizli" cx="9" cy="9" r="3.4"/>'; break;
    default:
      ic = '<path class="s-yok" d="M6.5 9 H11.5"/>';
  }
  return `<svg class="simge" viewBox="0 0 18 18" aria-hidden="true" focusable="false">${cihaz}${ic}</svg>`;
}

/* ------------------------------------------------------------------
   Parça şeması: kapağın kesit görünüşü. A dış üst yüz, B dış yan yüz,
   C iç yüz. aktif verilirse o bölge kalın çizilir; null ise üçü de tanım
   için eşit gösterilir. olcu: true altına Ø64 ölçüsünü ekler.
   ------------------------------------------------------------------ */
let svgSayaci = 0;

function bolgeSemasi(aktif, s = {}) {
  const p = 'bs' + (++svgSayaci);
  const H = s.olcu ? 102 : 76;
  const kesit = 'M12 70 L12 32 Q12 20 24 20 L136 20 Q148 20 148 32 L148 70 L142 70 L142 33 Q142 26 135 26 L25 26 Q18 26 18 33 L18 70 Z';
  const yollar = {
    A: 'M24 20 L136 20',
    B: 'M12 70 L12 32 Q12 20 24 20 M136 20 Q148 20 148 32 L148 70',
    C: 'M18 70 L18 33 Q18 26 25 26 L135 26 Q142 26 142 33 L142 70',
  };
  const harfler = { A: [80, 12], B: [158, 50], C: [80, 50] };
  let cizgiler = '';
  let yazi = '';
  for (const b of ['A', 'B', 'C']) {
    const sinif = aktif == null ? 'bs-tanim' : (b === aktif ? 'bs-aktif' : 'bs-pasif');
    cizgiler += `<path class="${sinif}" d="${yollar[b]}"/>`;
    const [x, y] = harfler[b];
    const harfSinifi = (aktif == null || b === aktif) ? 'bs-harf etkin' : 'bs-harf';
    if (b === aktif) yazi += `<circle class="bs-halka" cx="${x}" cy="${y - 3.4}" r="7.4"/>`;
    yazi += `<text class="${harfSinifi}" x="${x}" y="${y}" text-anchor="middle">${b}</text>`;
  }
  let olcu = '';
  if (s.olcu) {
    olcu = `<path class="bs-olcu" d="M12 74 L12 92 M148 74 L148 92 M12 87 L148 87"/>
      <path class="bs-ok" d="M12 87 L21 85 L21 89 Z M148 87 L139 85 L139 89 Z"/>
      <text class="bs-olcu-yazi" x="80" y="83" text-anchor="middle">Ø64</text>`;
  }
  const etiket = aktif ? `Parça şeması: bölge ${aktif}, ${BOLGE_ADI[aktif].toLocaleLowerCase('tr')}` : 'Parça şeması: A, B ve C bölgeleri';
  return `<svg class="bolge-semasi" viewBox="0 0 170 ${H}" role="img" aria-label="${etiket}">
    <defs><pattern id="${p}t" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="4" class="bs-tarama"/></pattern></defs>
    <path d="${kesit}" fill="url(#${p}t)" class="bs-kesit"/>
    ${cizgiler}${yazi}${olcu}
  </svg>`;
}

/* ------------------------------------------------------------------
   Numune görseli. Tek giriş noktası: gerçek fotoğraf ya da SVG yer tutucu.
   s.etiket: ekran okuyucu metni. s.kirp: false ise görsel kırpılmaz.
   ------------------------------------------------------------------ */
function kacis(m) {
  return String(m).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function numuneGorseli(n, s = {}) {
  const etiket = kacis(s.etiket || `${n.kod} numunesinin yüzey görseli`);
  if (GORSEL_AYARI.gercekFotograf) {
    return `<div class="gorsel"><img src="${GORSEL_AYARI.yol(n.kod)}" alt="${etiket}" decoding="async"></div>`;
  }
  return `<div class="gorsel">${yerTutucuSvg(n, etiket, s.kirp !== false)}<span class="yer-tutucu-ibare" aria-hidden="true">YER TUTUCU</span></div>`;
}

/* Basit, tekrar üretilebilir rastgelelik: aynı kod hep aynı görseli verir. */
function tohum(kod) {
  let h = 2166136261;
  for (const c of kod) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rastgele(t) {
  return function () {
    t = (t + 0x6D2B79F5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const yuvarla = (v) => Math.round(v * 10) / 10;

/* Parlak siyah yüzey, soldan gelen yan ışık; şiddet arttıkça kusur büyür. */
function yerTutucuSvg(n, etiket, kirp) {
  const p = 'ng' + (++svgSayaci);
  const r = rastgele(tohum(n.kod));
  const s = n.siddet;
  const tumAlan = 'filterUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="520"';
  let bolge = '';
  let kusur = '';

  /* Bölgeye göre yüzeyin kendi izleri */
  if (n.bolge === 'B') {
    // Ön yüzden yan yüze dönen yuvarlatılmış kenar ışığı yakalar.
    bolge += `<rect width="400" height="64" fill="#fff" opacity=".035"/>
      <path d="M-20 70 C120 56 280 56 420 70" stroke="#fff" stroke-opacity=".2" stroke-width="12" fill="none" filter="url(#${p}b6)"/>
      <path d="M-20 70 C120 56 280 56 420 70" stroke="#fff" stroke-opacity=".22" stroke-width="1.2" fill="none"/>`;
  } else if (n.bolge === 'C') {
    // İç yüz daha mat; itici pim izi görünür.
    bolge += `<rect width="400" height="400" fill="#000" opacity=".28"/>
      <circle cx="318" cy="96" r="24" fill="#fff" fill-opacity=".015" stroke="#fff" stroke-opacity=".09" stroke-width="1.4"/>
      <circle cx="318" cy="96" r="21" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1"/>`;
  }
  if (n.logo) {
    // Ön yüzdeki kabartma logo halkası.
    bolge += `<circle cx="300" cy="112" r="40" fill="none" stroke="#000" stroke-opacity=".7" stroke-width="3" transform="translate(1.5 1.5)"/>
      <circle cx="300" cy="112" r="40" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="2.4"/>
      <path d="M284 112 H316 M300 96 V128" stroke="#fff" stroke-opacity=".09" stroke-width="5"/>`;
  }

  /* Kusur */
  if (n.tur === 'cizik') {
    const adet = s >= 11 ? 2 : 1;
    for (let i = 0; i < adet; i++) {
      const aci = (i === 0 ? -30 + r() * 16 : 34 + r() * 12) * Math.PI / 180;
      const L = 46 + s * 21;
      const cx = 205 + (r() - 0.5) * 40;
      const cy = n.logo ? 160 + (r() - 0.5) * 20 : 212 + (r() - 0.5) * 40;
      const dx = Math.cos(aci) * L / 2;
      const dy = Math.sin(aci) * L / 2;
      const bukum = (r() - 0.5) * L * 0.18;
      const kx = cx - Math.sin(aci) * bukum;
      const ky = cy + Math.cos(aci) * bukum;
      const d = `M${yuvarla(cx - dx)} ${yuvarla(cy - dy)} Q${yuvarla(kx)} ${yuvarla(ky)} ${yuvarla(cx + dx)} ${yuvarla(cy + dy)}`;
      const w = yuvarla(0.7 + s * 0.13);
      // Hafif çizikler kesik kesik parlar; ağırlar kesintisiz.
      const kesik = s <= 4 ? `stroke-dasharray="${yuvarla(L * 0.34)} 4 ${yuvarla(L * 0.22)} 6 ${L}"` : '';
      kusur += `<path d="${d}" stroke="#cfd7df" stroke-opacity="${yuvarla(0.1 + s * 0.012)}" stroke-width="${yuvarla(w * 5)}" fill="none" stroke-linecap="round" filter="url(#${p}b2)"/>
        <path d="${d}" transform="translate(1.2 1.4)" stroke="#000" stroke-opacity=".75" stroke-width="${w}" fill="none" stroke-linecap="round" ${kesik}/>
        <path d="${d}" stroke="#eef2f6" stroke-opacity="${yuvarla(Math.min(0.95, 0.55 + s * 0.035))}" stroke-width="${w}" fill="none" stroke-linecap="round" ${kesik}/>`;
      if (s >= 8) {
        kusur += `<path d="${d}" transform="translate(-3.5 4)" stroke="#e6ebf0" stroke-opacity=".28" stroke-width="${yuvarla(w * 0.45)}" fill="none" stroke-linecap="round" stroke-dasharray="${yuvarla(L * 0.4)} 9 ${L}"/>`;
      }
    }
  } else if (n.tur === 'capak') {
    const y0 = n.bolge === 'C' ? 300 : 286;
    const L = 28 + s * 19;
    const x0 = 200 - L / 2 + (r() - 0.5) * 30;
    const h = 1.5 + s * 1.25;
    const adim = Math.max(8, Math.round(L / 6));
    const ust = [];
    for (let j = 0; j <= adim; j++) {
      const x = x0 + (L * j) / adim;
      const daralma = Math.pow(Math.sin((Math.PI * j) / adim), 0.6);
      ust.push([yuvarla(x), yuvarla(y0 - h * daralma * (0.55 + r() * 0.45))]);
    }
    const ustYol = ust.map(([x, y], j) => `${j ? 'L' : 'M'}${x} ${y}`).join(' ');
    const govde = `${ustYol} L${yuvarla(x0 + L)} ${y0} L${yuvarla(x0)} ${y0} Z`;
    kusur += `<line x1="0" y1="${y0}" x2="400" y2="${y0}" stroke="#fff" stroke-opacity=".08" stroke-width="1.2"/>
      <path d="M${yuvarla(x0)} ${y0 + 1} H${yuvarla(x0 + L)}" stroke="#000" stroke-opacity=".8" stroke-width="${yuvarla(1 + h * 0.3)}" filter="url(#${p}b1)"/>
      <path d="${govde}" fill="#25282c"/>
      <path d="${ustYol}" stroke="#dfe5eb" stroke-opacity=".22" stroke-width="${yuvarla(2 + s * 0.4)}" fill="none" filter="url(#${p}b2)"/>
      <path d="${ustYol}" stroke="#e8edf2" stroke-opacity="${yuvarla(Math.min(0.9, 0.5 + s * 0.03))}" stroke-width="1.1" fill="none" stroke-linejoin="round"/>`;
  } else if (n.tur === 'leke') {
    const rr = 10 + s * 5.6;
    const cx = yuvarla(215 + (r() - 0.5) * 30);
    const cy = yuvarla(205 + (r() - 0.5) * 30);
    kusur += `<g filter="url(#${p}l)">
        <ellipse cx="${cx}" cy="${cy}" rx="${yuvarla(rr)}" ry="${yuvarla(rr * 0.78)}" fill="#a3aab2" fill-opacity="${Math.round(Math.min(0.26, 0.1 + s * 0.012) * 100) / 100}"/>
        <ellipse cx="${yuvarla(cx + rr * 0.12)}" cy="${yuvarla(cy - rr * 0.06)}" rx="${yuvarla(rr * 0.55)}" ry="${yuvarla(rr * 0.42)}" fill="#b8bec6" fill-opacity="${Math.round((0.04 + s * 0.005) * 100) / 100}"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${yuvarla(rr)}" ry="${yuvarla(rr * 0.78)}" fill="none" stroke="#cdd3d9" stroke-opacity=".2" stroke-width="2.4"/>
      </g>`;
  }

  return `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid ${kirp ? 'slice' : 'meet'}" role="img" aria-label="${etiket} (yer tutucu çizim)" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="${p}z" x1="0" y1="0" x2="1" y2="0.55">
      <stop offset="0" stop-color="#3a3e44"/><stop offset=".16" stop-color="#1b1d21"/>
      <stop offset=".42" stop-color="#0d0e10"/><stop offset="1" stop-color="#050506"/>
    </linearGradient>
    <linearGradient id="${p}y" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="${p}v" cx=".42" cy=".45" r=".78">
      <stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/>
    </radialGradient>
    <filter id="${p}b6" ${tumAlan}><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="${p}b2" ${tumAlan}><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="${p}b1" ${tumAlan}><feGaussianBlur stdDeviation="1"/></filter>
    <filter id="${p}d" filterUnits="userSpaceOnUse" x="0" y="0" width="400" height="400">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${tohum(n.kod) % 97}"/>
      <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .1 0 0 0 0"/>
    </filter>
    <filter id="${p}l" ${tumAlan}>
      <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${tohum(n.kod) % 53}" result="t"/>
      <feDisplacementMap in="SourceGraphic" in2="t" scale="${18 + s * 2}" xChannelSelector="R" yChannelSelector="G"/>
      <feGaussianBlur stdDeviation="3.2"/>
    </filter>
  </defs>
  <rect width="400" height="400" fill="url(#${p}z)"/>
  <rect width="400" height="400" filter="url(#${p}d)"/>
  ${bolge}
  <g transform="rotate(24 200 200)">
    <rect x="-40" y="-220" width="150" height="840" fill="url(#${p}y)"/>
    <rect x="56" y="-220" width="5" height="840" fill="#fff" opacity=".1" filter="url(#${p}b2)"/>
  </g>
  ${kusur}
  <rect width="400" height="400" fill="url(#${p}v)"/>
</svg>`;
}
