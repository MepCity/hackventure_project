# Şartname: çekirdek ekranlar (tasarım keşfi)

Bu dosya, tasarım alternatiflerini ve örnek veriyi üreten herkesin ortak başvurusudur.

## Ürün ne
Tanımadığı bir üreticiyle ilk kez çalışacak firma, iş verilmeden önce iki tarafın aynı kaliteyi anlayıp anlamadığını sınar. İki taraf aynı sınırdaki parça fotoğraflarına birbirini görmeden karar verir; ayrıştıkları yer ("gri bölge") görünür olur; uzlaşılan set bir kalite protokolüne dönüşür.

Sunumda jüri karekod okutup telefonundan alıcı rolünde karar verir; sonuç sahne ekranında belirir.

## Bu aşamada istenen
Çalışan statik ekranlar: saf HTML, CSS ve JavaScript. Çatı (framework), derleme adımı, paket yöneticisi yok. Dosyalar bir statik sunucudan açılınca çalışmalı. Arka uç yok; veri sayfaya gömülü ya da `localStorage` içinde.

Üç ekran:

### 1. `degerlendirme.html` — kör değerlendirme (telefon, 390 px genişlik esas; masaüstünde ortalanmış telefon genişliği)
- Tek seferde tek numune. Görsel ekranın büyük kısmını kaplar; çerçeve, kart, gölge yok.
- Görünen bilgiler: numune kodu (ör. `N-04`), sıra (`04 / 06`), yüzey bölgesi (A görünen ön yüz, B yan yüz, C görünmeyen iç yüz) için küçük bir parça şeması.
- Görsele dokununca yakınlaştırma.
- Üç karar: **GEÇER**, **KARARSIZ**, **GEÇMEZ**. Karar verilince sıradaki numuneye geçer.
- Son numuneden sonra kısa bir bitiş durumu: "Kararların kaydedildi. Sonuçlar sahne ekranında." Kendi sonucunu ya da başkasınınkini burada göstermez.
- Kararlar `localStorage` anahtarı `ortak.kararlar` altında `{ "N-01": "gecer" | "kararsiz" | "gecmez", ... }` biçiminde saklanır.
- Jüri seti 6 numune: N-02, N-04, N-05, N-07, N-09, N-11.

### 2. `gri-bolge.html` — sahne ekranı (1920×1080 esas, 1280'e kadar düzgün küçülmeli)
Ürünün imza görseli. Grafik kütüphanesi, çubuk ya da pasta grafik yok; sonuç parçaların kendisiyle gösterilir.
- 12 numune, kusur şiddetine göre soldan sağa (hafiften ağıra) dizili küçük görseller.
- Her numunenin altında katılımcı kararları birer nokta olarak (yeşil, sarı, kırmızı). Örnek veride 8 katılımcı; `localStorage`'da bu cihazın kararı varsa dokuzuncu olarak eklenir ve ayırt edilir.
- Üreticinin kararları ayrı bir satırda.
- İki sınır işareti: üreticinin "buraya kadar geçer" çizgisi ve alıcı tarafının (çoğunluk kararı) çizgisi. İkisinin arası **GRİ BÖLGE** olarak vurgulanır; kaç numunenin içinde kaldığı yazılır.
- **Kural:** bir tarafın kararları şiddet sırasına göre tutarlı değilse (geçmez dediğinden daha ağır birine geçer demişse) o taraf için çizgi çizilmez; yerine "bu kararlardan tek bir sınır çıkmıyor" notu düşer. Yapay sınır üretilmez.
- Üç durum arasında geçiş (klavye ok tuşları ve ekranda sade bir denetim): `1 Kararlar gizli` (yalnız katılımcı sayısı ve ilerleme), `2 İlk değerlendirme` (noktalar, çizgiler, gri bölge), `3 Uzlaşma sonrası` (çizgiler yaklaşmış, gri bölge daralmış; ikinci tur verisiyle).
- Tek anlamlı hareket: 2'den 3'e geçerken çizgilerin yaklaşması. Başka süs animasyonu yok.
- Bir köşede karekod yeri (yer tutucu kare yeterli) ve "N katılımcı" sayacı.

### 3. `protokol.html` — kalite protokolü (A4 dikey, yazdırılabilir; ekranda sayfa olarak görünür)
Süslü rapor değil, teknik resim geleneğinde bir belge.
- Antet (başlık bloğu): belge no, revizyon, tarih, taraflar (Alıcı / Üretici), ürün, malzeme, yüzey, sayfa no.
- Revizyon tablosu.
- Numaralı referans görseller iki grupta: GEÇER sınırı ve GEÇMEZ sınırı; her birinin altında kusur türü, bölge, koşul.
- Koşullar listesi (ör. "C bölgesinde 3 mm'ye kadar çizik geçer", "A bölgesinde logo çevresi 10 mm içinde hiçbir çizik geçmez").
- "Açık kalan uyuşmazlıklar" bölümü.
- Değerlendirme koşulları: bakış mesafesi 50 cm, süre 5 sn, ışık 1000 lüks (örnek değer).
- Altta not: "Bu belge örnek veriyle üretilmiştir."

## Örnek veri biçimi
Ürün: parlak siyah ABS kapak, 64 mm çap. Kusur türleri: `cizik`, `capak`, `leke`.

```json
{
  "numuneler": [
    { "kod": "N-01", "tur": "cizik", "bolge": "C", "siddet": 1, "olcu": "1,2 mm", "aciklama": "İç yüzde kısa, sığ çizik" }
  ],
  "uretici": { "N-01": "gecer" },
  "katilimcilar": [ { "ad": "K1", "kararlar": { "N-01": "gecer" } } ],
  "ikinciTur": { "uretici": { }, "katilimcilar": [ ] }
}
```

- 12 numune, `siddet` 1'den 12'ye benzersiz (sıralama anahtarı).
- Üretici N-01…N-08 için geçer, sonrası geçmez (tutarlı).
- Katılımcı çoğunluğu N-01…N-04 için geçer, N-05…N-07'de bölünmüş, sonrası geçmez. Bir katılımcı tutarsız olsun (kuralı göstermek için).
- İkinci turda iki sınır N-05 ile N-06 arasına yaklaşır; gri bölge 1 numuneye iner. Tamamen kapanmasın; dürüst dursun.

## Görseller
Elde gerçek fotoğraf yok. Yer tutucu olarak kusurlu yüzeyi CSS, SVG ya da canvas ile çizin: parlak siyah yüzey, yandan ışık, üzerinde çizik, çapak ya da leke; şiddet arttıkça kusur büyüsün. Her yer tutucunun köşesinde küçük "YER TUTUCU" ibaresi olsun. Gerçek fotoğraflar sonra `gorseller/N-01.jpg` gibi dosyalarla değiştirilecek; kodda bu geçiş tek bir yerden yapılabilmeli.

## Tasarım ilkeleri (iki alternatif için ortak)
Konsept: **muayene odası**. Dil, teknoloji şirketi arayüzlerinden değil kalite kontrol masasından gelir.

- Renk yalnızca anlam taşır: yeşil GEÇER, kırmızı GEÇMEZ, sarı KARARSIZ. Bunların dışında marka rengi yok; geri kalan her şey grafit, gri ve kâğıt tonu.
- Görsel, arayüzün kendisidir.
- Dil atölyenin dili: "geçer", "geçmez", "numune", "bölge". Türkçe karakterler doğru; metinlerde İngilizce yok.
- Ölçü ve kodlarda eş aralıklı rakamlar.
- Kaçınılacaklar: emoji, hazır ikon seti, renk geçişli arka plan, yuvarlak köşeli gölgeli kart yığını, cam efekti, mor ya da turkuaz vurgu, "dashboard" görünümü, ilerleme çubuklu sonuç, dekor olarak serpiştirilmiş cetvel, vida, barkod. Teknik öğe ancak işlevi varsa kullanılır.
- Erişilebilirlik: yeşil ve kırmızı yalnız renkle ayrışmasın (biçim ya da yazı da taşısın); dokunma hedefleri en az 48 px; klavye ile kullanılabilir; `prefers-reduced-motion` gözetilsin.
- Yazı tipleri: Google Fonts bağlantısı bu aşamada kabul; hangi yazı tiplerini kullandığınızı ve nedenini not edin. Sunum günü için dosyaların yerele alınması gerekecek.

## Teslim
Kendi klasörünüzde üç HTML dosyası, ortak `stil.css` ve `veri.js`, ayrıca kısa bir `NOTLAR.md`: verilen tasarım kararları, kullanılan yazı tipleri, bilinen eksikler, denemediğiniz şeyler. Yapmadığınız bir şeyi yapılmış gibi yazmayın.
