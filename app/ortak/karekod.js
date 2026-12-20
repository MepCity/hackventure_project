/*
 * karekod.js — küçük, kendi içinde karekod (QR) üreticisi
 * Bayt kipi (UTF-8), sürüm 1–10, hata düzeltme L / M / Q / H, sekiz maske ve
 * ceza puanıyla maske seçimi. Dış kaynak yok. Algoritma ISO/IEC 18004 yapısını
 * izler; tablolar sürüm 1–10 ile sınırlı tutuldu (bu projedeki adresler kısa).
 *
 * Kullanım:
 *   const m = KAREKOD.matris('https://…', 'M');   // dizi dizisi, true = koyu modül
 *   const svg = KAREKOD.svg('https://…', { modul: 4, kenar: 4 });
 */
'use strict';

const KAREKOD = (function () {
  /* Düzey sırası: L, M, Q, H. Biçim bitleri: L=01, M=00, Q=11, H=10 */
  const DUZEY = { L: 0, M: 1, Q: 2, H: 3 };
  const BICIM_BITI = [1, 0, 3, 2];

  /* Blok başına hata düzeltme kod sözcüğü ve blok sayısı, sürüm 1–10 (indeks 0 boş) */
  const EC_SOZCUK = [
    [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18],
    [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
    [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24],
    [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28]
  ];
  const BLOK = [
    [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4],
    [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5],
    [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8],
    [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8]
  ];
  const EN_BUYUK_SURUM = 10;

  /* Veri modülü sayısı (işlev desenleri dışında kalan modüller) */
  function hamModul(s) {
    let r = (16 * s + 128) * s + 64;
    if (s >= 2) {
      const a = Math.floor(s / 7) + 2;
      r -= (25 * a - 10) * a - 55;
      if (s >= 7) r -= 36;
    }
    return r;
  }
  function veriSozcukSayisi(s, d) {
    return Math.floor(hamModul(s) / 8) - EC_SOZCUK[d][s] * BLOK[d][s];
  }

  /* GF(2^8), indirgeme çokterimlisi 0x11D */
  function carp(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11D);
      z ^= ((y >>> i) & 1) * x;
    }
    return z & 0xFF;
  }
  function bolen(derece) {
    const r = new Array(derece).fill(0);
    r[derece - 1] = 1;
    let kok = 1;
    for (let i = 0; i < derece; i++) {
      for (let j = 0; j < r.length; j++) {
        r[j] = carp(r[j], kok);
        if (j + 1 < r.length) r[j] ^= r[j + 1];
      }
      kok = carp(kok, 0x02);
    }
    return r;
  }
  function kalan(veri, b) {
    const r = new Array(b.length).fill(0);
    for (const x of veri) {
      const f = x ^ r.shift();
      r.push(0);
      for (let i = 0; i < b.length; i++) r[i] ^= carp(b[i], f);
    }
    return r;
  }

  function utf8(metin) {
    if (typeof TextEncoder !== 'undefined') return Array.from(new TextEncoder().encode(metin));
    return Array.from(Buffer.from(metin, 'utf8'));
  }

  function hizalamaKonumlari(s) {
    if (s === 1) return [];
    const n = Math.floor(s / 7) + 2;
    const boy = s * 4 + 17;
    const adim = Math.ceil((s * 4 + 4) / (n * 2 - 2)) * 2;
    const r = [6];
    for (let p = boy - 7; r.length < n; p -= adim) r.splice(1, 0, p);
    return r;
  }

  function maskeUygula(m, x, y) {
    switch (m) {
      case 0: return (x + y) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
      case 5: return (x * y) % 2 + (x * y) % 3 === 0;
      case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
      default: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
    }
  }

  function kur(s, d, sozcukler, maske) {
    const boy = s * 4 + 17;
    const mod = [], islev = [];
    for (let y = 0; y < boy; y++) { mod.push(new Array(boy).fill(false)); islev.push(new Array(boy).fill(false)); }
    const koy = (x, y, v) => { mod[y][x] = v; islev[y][x] = true; };

    for (let i = 0; i < boy; i++) { koy(6, i, i % 2 === 0); koy(i, 6, i % 2 === 0); }
    const bulucu = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= boy || y >= boy) continue;
        const u = Math.max(Math.abs(dx), Math.abs(dy));
        koy(x, y, u !== 2 && u !== 4);
      }
    };
    bulucu(3, 3); bulucu(boy - 4, 3); bulucu(3, boy - 4);
    const h = hizalamaKonumlari(s);
    for (let i = 0; i < h.length; i++) for (let j = 0; j < h.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === h.length - 1) || (i === h.length - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++)
        koy(h[i] + dx, h[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    /* Biçim alanlarını şimdilik ayır, maske sonrası yaz */
    bicimYaz(mod, islev, boy, d, 0, koy);
    if (s >= 7) {
      let r = s;
      for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      const bitler = (s << 12) | r;
      for (let i = 0; i < 18; i++) {
        const b = ((bitler >>> i) & 1) === 1;
        const a = boy - 11 + (i % 3), c = Math.floor(i / 3);
        koy(a, c, b); koy(c, a, b);
      }
    }

    /* Kod sözcüklerini zikzakla yerleştir */
    let i = 0;
    for (let sag = boy - 1; sag >= 1; sag -= 2) {
      if (sag === 6) sag = 5;
      for (let dik = 0; dik < boy; dik++) {
        for (let j = 0; j < 2; j++) {
          const x = sag - j;
          const yukari = ((sag + 1) & 2) === 0;
          const y = yukari ? boy - 1 - dik : dik;
          if (!islev[y][x] && i < sozcukler.length * 8) {
            mod[y][x] = ((sozcukler[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
            i++;
          }
        }
      }
    }
    for (let y = 0; y < boy; y++) for (let x = 0; x < boy; x++)
      if (!islev[y][x] && maskeUygula(maske, x, y)) mod[y][x] = !mod[y][x];
    bicimYaz(mod, islev, boy, d, maske, koy);
    return mod;
  }

  function bicimYaz(mod, islev, boy, d, maske, koy) {
    const veri = (BICIM_BITI[d] << 3) | maske;
    let r = veri;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((veri << 10) | r) ^ 0x5412;
    const bit = i => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) koy(8, i, bit(i));
    koy(8, 7, bit(6)); koy(8, 8, bit(7)); koy(7, 8, bit(8));
    for (let i = 9; i < 15; i++) koy(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) koy(boy - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) koy(8, boy - 15 + i, bit(i));
    koy(8, boy - 8, true);
  }

  /* Ceza puanı: ardışık aynı renk, 2×2 bloklar, bulucuya benzeyen dizi, renk dengesi */
  function ceza(m) {
    const n = m.length;
    let p = 0;
    const satirCeza = dizi => {
      let q = 0, uz = 1;
      for (let i = 1; i <= dizi.length; i++) {
        if (i < dizi.length && dizi[i] === dizi[i - 1]) uz++;
        else { if (uz >= 5) q += 3 + (uz - 5); uz = 1; }
      }
      const s = dizi.map(v => (v ? '1' : '0')).join('');
      const desen = /(?=(10111010000|00001011101))/g;
      q += (s.match(desen) || []).length * 40;
      return q;
    };
    for (let y = 0; y < n; y++) p += satirCeza(m[y]);
    for (let x = 0; x < n; x++) p += satirCeza(m.map(r => r[x]));
    let koyu = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (m[y][x]) koyu++;
      if (x < n - 1 && y < n - 1) {
        const c = m[y][x];
        if (m[y][x + 1] === c && m[y + 1][x] === c && m[y + 1][x + 1] === c) p += 3;
      }
    }
    const k = Math.abs(koyu * 20 - n * n * 10);
    p += Math.floor(k / (n * n)) * 10;
    return p;
  }

  /* Ana giriş: metni kodlar, en küçük uygun sürümü seçer. */
  function matris(metin, duzeyAdi, sabitMaske) {
    const d = DUZEY[duzeyAdi || 'M'];
    if (d === undefined) throw new Error('Geçersiz düzey');
    const baytlar = utf8(metin);
    let s = 1;
    for (; s <= EN_BUYUK_SURUM; s++) {
      const sayacBit = s <= 9 ? 8 : 16;
      if (4 + sayacBit + baytlar.length * 8 <= veriSozcukSayisi(s, d) * 8) break;
    }
    if (s > EN_BUYUK_SURUM) throw new Error('Metin karekoda sığmıyor (sürüm 1–10)');

    const sayacBit = s <= 9 ? 8 : 16;
    const bitler = [];
    const ekle = (v, n) => { for (let i = n - 1; i >= 0; i--) bitler.push((v >>> i) & 1); };
    ekle(4, 4);
    ekle(baytlar.length, sayacBit);
    baytlar.forEach(b => ekle(b, 8));
    const kapasite = veriSozcukSayisi(s, d) * 8;
    ekle(0, Math.min(4, kapasite - bitler.length));
    ekle(0, (8 - bitler.length % 8) % 8);
    for (let dolgu = 0xEC; bitler.length < kapasite; dolgu ^= 0xEC ^ 0x11) ekle(dolgu, 8);
    const veri = [];
    for (let i = 0; i < bitler.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bitler[i + j];
      veri.push(v);
    }

    /* Bloklara böl, hata düzeltme ekle, iç içe geçir */
    const blokSayisi = BLOK[d][s], ecUz = EC_SOZCUK[d][s];
    const ham = Math.floor(hamModul(s) / 8);
    const kisaSayisi = blokSayisi - ham % blokSayisi;
    const kisaUz = Math.floor(ham / blokSayisi);
    const b = bolen(ecUz);
    const bloklar = [];
    for (let i = 0, k = 0; i < blokSayisi; i++) {
      const dat = veri.slice(k, k + kisaUz - ecUz + (i < kisaSayisi ? 0 : 1));
      k += dat.length;
      const ec = kalan(dat, b);
      if (i < kisaSayisi) dat.push(0);
      bloklar.push(dat.concat(ec));
    }
    const sozcukler = [];
    for (let i = 0; i < bloklar[0].length; i++) {
      for (let j = 0; j < bloklar.length; j++) {
        if (i !== kisaUz - ecUz || j >= kisaSayisi) sozcukler.push(bloklar[j][i]);
      }
    }

    if (sabitMaske !== undefined) return kur(s, d, sozcukler, sabitMaske);
    let enIyi = null, enAz = Infinity;
    for (let m = 0; m < 8; m++) {
      const aday = kur(s, d, sozcukler, m);
      const p = ceza(aday);
      if (p < enAz) { enAz = p; enIyi = aday; }
    }
    return enIyi;
  }

  /* SVG: koyu modüller tek yol; açık zemin ve sessiz bölge (kenar) dahil. */
  function svg(metin, secenek) {
    const o = secenek || {};
    const m = matris(metin, o.duzey || 'M');
    const kenar = o.kenar === undefined ? 4 : o.kenar;
    const boy = m.length + kenar * 2;
    let yol = '';
    for (let y = 0; y < m.length; y++) {
      for (let x = 0; x < m.length; x++) {
        if (!m[y][x]) continue;
        let uz = 1;
        while (x + uz < m.length && m[y][x + uz]) uz++;
        yol += 'M' + (x + kenar) + ' ' + (y + kenar) + 'h' + uz + 'v1h-' + uz + 'z';
        x += uz - 1;
      }
    }
    const etiket = o.etiket ? ' role="img" aria-label="' + String(o.etiket).replace(/[&<>"]/g, '') + '"' : ' aria-hidden="true"';
    return '<svg class="karekod-svg" viewBox="0 0 ' + boy + ' ' + boy + '" shape-rendering="crispEdges"' + etiket + ' xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="' + boy + '" height="' + boy + '" fill="' + (o.acik || '#fcfcfa') + '"/>' +
      '<path d="' + yol + '" fill="' + (o.koyu || '#141517') + '"/></svg>';
  }

  return { matris, svg, _ic: { hamModul, veriSozcukSayisi, bolen, kalan, carp } };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { KAREKOD };
