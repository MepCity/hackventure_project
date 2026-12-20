# Tasarım A: TEKNİK

Teknik resim ve muayene föyü dili. Açık zemin (teknik kâğıt beyazı), grafit çizgi, ince hat işçiliği. Renk yalnız üç anlam için var: yeşil geçer, sarı kararsız, kırmızı geçmez. Görseller koyu, parlak siyah yüzey olduğu için sayfanın en güçlü öğesi kendiliğinden onlar oluyor.

## Dosyalar
- `degerlendirme.html`: kör değerlendirme, telefon (390 px esas).
- `gri-bolge.html`: sahne ekranı, 1920 × 1080 esas; pencereye orantılı ölçeklenir.
- `protokol.html`: kalite protokolü, iki sayfa A4 dikey, yazdırılabilir.
- `stil.css`: üç ekranın ortak stili.
- `veri.js`: örnek veri, hesap (sınır, çoğunluk), karar simgeleri, parça şeması ve yer tutucu görsel çizimi.

## Verilen tasarım kararları
- **Teknik öğe yalnız iş görüyorsa var.** Sahnede iki sınır çizgisi teknik resimdeki "uzatma çizgisi" gibi davranır; aralarına oklu bir ölçü çizgisi çekilir ve üzerine `GRİ BÖLGE  4 numune` yazılır. Gri bölgenin kendisi kesit taraması (45° tarama) ile gösterilir. Cetvel, vida, barkod gibi süs yok.
- **Sınır çizgileri ayrışır:** üretici sınırı düz, alıcı sınırı (çoğunluk) kesik çizgi. Etiketler çizgilerin dışına yazılır (soldaki sola, sağdaki sağa), böylece çizgiler yaklaşırken çakışmaz.
- **Karar noktaları biçimle de ayrışır:** geçer dolu daire, geçmez üstü çizili daire, kararsız yarısı dolu daire, çoğunluk yok kesik halka. Renk körlüğünde ve siyah beyaz baskıda da okunur. Aynı simgeler telefon düğmelerinde, sahnede ve protokolde kullanılır.
- **Sahne bir muayene matrisi:** sütunlar şiddet sırasına dizili numuneler, satırlar katılımcılar (K1…K8), varsa "Bu cihaz", sonra çizgiyle ayrılmış iki taraf satırı: "Alıcı çoğunluğu" ve "Üretici". Çoğunluk satırı, alıcı çizgisinin nereden çıktığını açıkça gösterir.
- **Tutarsızlık kuralı:** bir taraf (üretici ya da çoğunluk) şiddet sırasına göre tutarsızsa o tarafın çizgisi çizilmez, ölçü bandına "bu kararlardan tek bir sınır çıkmıyor" notu düşer. Örnek veride iki taraf da tutarlı; kuralı göstermek için tek tutarsız katılımcı K6 dipnotla işaretlenir (satır etiketinde üst simge, alt bilgide açıklama). Bu cihazın kararları tutarsızsa o da aynı şekilde dipnot alır.
- **Tek hareket:** 2 ile 3 arasında sınır çizgileri, tarama alanı ve ölçü çizgisi 1,4 sn'de kayar. 1'e girip çıkarken ya da 1'den 3'e atlarken geçiş yok. `prefers-reduced-motion` açıksa hareket hiç yok.
- **Durum 1 (Kararlar gizli):** noktalar yerine gri işaretler (karar verildi, değeri gizli) ve ölçü bandında "Kararlar gizli. 96 / 96 karar alındı." İlerleme çubuğu kullanılmadı.
- **Bu cihaz:** `localStorage` içindeki `ortak.kararlar` okunur, dokuzuncu satır olarak eklenir; satır hafif gri zeminli, noktalarında ince dış halka var. İlk tur çoğunluğuna sayılır. İkinci turda bu cihazın verisi olmadığı için satır boş (çizgi) kalır ve sayaç 8'e döner. Aynı tarayıcının başka sekmesinde karar verilirse `storage` olayıyla sahne kendini günceller.
- **Telefon ekranı:** üstte numune kodu ve sıra (eş aralıklı), ortada kenardan kenara görsel (çerçeve, kart, gölge yok), altında kapağın kesit görünüşü üzerinde etkin bölge kalın çizgiyle ve harf halkasıyla işaretli, en altta üç büyük karar düğmesi (84 px). Görsele dokunulan nokta 2,6 kat yakınlaşır; yeniden dokununca geri döner. Klavye: görsel üzerinde Enter/boşluk, kararlar için 1, 2, 3; Esc uzaklaştırır. Yarıda bırakılan değerlendirme, ilk kararsız numuneden sürer. Çift dokunuşun sonraki numuneye karar yazmaması için 350 ms kilit var.
- **Protokol:** teknik resim geleneğine uygun olarak antet (başlık bloğu) her sayfanın altında, çerçeveye bitişik; revizyon tablosu sağ üstte. Referans görseller R1…R6 olarak numaralı, iki grupta (GEÇER sınırı, GEÇMEZ sınırı); her birinin altında kusur, bölge ve ilgili koşul maddesi. Koşul maddeleri referanslara geri atıf verir. Bölge tanımı için kapağın kesit görünüşü Ø64 ölçüsüyle birlikte verildi. Açık uyuşmazlık (U1, N-06) küçük görseli ve iki tarafın kararıyla tabloda. Değerlendirme koşulları (50 cm, 5 sn, 1000 lüks) koşulların yanında küçük bir kutuda.
- **Veri ile belge tutarlı:** protokoldeki sınırlar ikinci tur verisinden çıkıyor (ikisi de N-05'e kadar geçer, N-07'den sonra geçmez; N-06 açık).

## Örnek veri
- 12 numune, şiddet 1…12, kod sırası şiddet sırasıyla aynı. Ürün: parlak siyah ABS kapak, Ø64 mm.
- İlk tur: üretici N-01…N-08 geçer. Çoğunluk N-01…N-04 geçer, N-05…N-07 bölünmüş, N-08 ve sonrası geçmez. Gri bölge N-05…N-08, 4 numune.
- İkinci tur: üretici N-06'ya kadar, çoğunluk N-05'e kadar geçer. Gri bölge yalnız N-06, 1 numune; kapanmıyor.
- K6 iki turda da tutarsız (ilk turda N-03 geçmez / N-04 geçer, ikinci turda N-05 geçmez / N-06 geçer).
- Bu değerler `node` ile `veri.js` üzerinden hesaplatılarak doğrulandı (bkz. aşağı).
- Jüri cihazı N-05'e "geçer" derse ilk turda çoğunluk 5/9 ile N-05'i geçer sayar ve alıcı çizgisi bir sütun sağa kayar. Bu canlı verinin doğru sonucu; hata değil.

## Görseller
- Gerçek fotoğraf yok. `veri.js` içindeki `yerTutucuSvg` her numune için SVG çizer: yandan (soldan) ışık alan parlak siyah yüzey, yansıma bandı, ince doku; çizik ışıkta parlayan ince iz, çapak ayırma çizgisi üzerinde tırtıklı taşma, leke mat ve bulanık bir alan. Şiddet arttıkça kusur büyür. B bölgesinde yuvarlatılmış kenar ışığı, C bölgesinde daha mat zemin ve itici pim izi, N-08'de kabartma logo halkası var.
- Her görselin sağ alt köşesinde HTML ile yazılmış "YER TUTUCU" ibaresi var (ölçeklenince okunmaz hale gelmesin diye SVG'nin dışında).
- **Gerçek fotoğrafa geçiş tek yerden:** `veri.js` başındaki `GORSEL_AYARI.gercekFotograf` değerini `true` yapmak yeterli; görseller `gorseller/N-01.jpg` biçiminde aranır (`GORSEL_AYARI.yol`). İbare bu durumda çıkmaz.

## Yazı tipleri
- **IBM Plex Sans Condensed** (400, 500, 600, 700): etiketler, başlıklar, metin. Dar kesimi teknik resim ve form yazısının sıkışık düzenine yakın; dar sütunlara ve antet hücrelerine sığıyor. Türkçe karakter desteği tam.
- **IBM Plex Mono** (400, 500, 600): numune kodları, sıra, sayılar, ölçüler, belge no. Eş aralıklı rakamlar alt alta hizalanır.
- Aynı ailenin iki kesimi olduğu için birbiriyle uyumlu, ama rolleri açıkça ayrı.
- Şu an Google Fonts bağlantısıyla yükleniyor. **Sunum günü için dosyalar yerele alınmalı** (`@font-face` ile). Bağlantı yoksa "Arial Narrow" ve sistem eş aralıklı yazı tipine düşer; dar yazı tipi yoksa bazı satırlar genişleyebilir.

## Doğrulanan
- Üç HTML dosyasındaki betikler ve `veri.js`, `node --check` ile sözdizimi hatası vermedi.
- `veri.js` node içinde çalıştırılarak: ilk tur sınırları (üretici 8, çoğunluk 4), ikinci tur (üretici 6, çoğunluk 5), K6 tutarsızlığı hesaplandı ve şartnamedeki dağılıma uyduğu görüldü; 12 yer tutucu SVG'de `NaN`/`undefined` yok.
- Yer tutucu SVG'ler macOS Quick Look ile resme çevrilip gözle bakıldı (şiddet ilerlemesi, kusur türleri).

## Denenmeyen ve bilinen eksikler
- **Sayfalar hiçbir tarayıcıda açılıp görülmedi.** Bu turda tarayıcı ya da önizleme aracı kullanılmadı; yerleşim, taşma, hizalar ve animasyon yalnız kod okunarak kontrol edildi. İlk açılışta özellikle bakılması gerekenler:
  - Sahnede alt bilgi ile tablonun alt kenarı arasındaki boşluk (dar). Hem K6 hem bu cihaz dipnot alırsa alt bilgi uzayıp çizgi etiketlerine yaklaşabilir.
  - Protokolün ikinci sayfası A4'e sığıyor mu (tahminen sığar, ölçülmedi). Taşarsa koşul satır aralığı ya da uyuşmazlık görseli küçültülmeli.
  - Gri bölge 1 numuneye inince `GRİ BÖLGE  1 numune` yazısı ölçü çizgisinden geniş kalır, iki yana taşar; bilerek böyle bırakıldı, görsel olarak kontrol edilmedi.
- Yazdırma (tarayıcıdan PDF) denenmedi; `@page` A4 ve renklerin basılması için `print-color-adjust` tanımlı.
- Telefonda gerçek dokunmatik denenmedi. Yakınlaştırılmış görselde sürükleyerek gezinme yok; başka bir noktaya bakmak için önce uzaklaştırıp sonra o noktaya dokunmak gerekiyor.
- Ekran okuyucu ile denenmedi. Sahnede her nokta `role="img"` ve açıklama taşıyor, durum özeti `aria-live` ile okunuyor; matris tablo semantiğinde değil.
- Karekod yalnız yer tutucu kare.
- İkinci tur verisi elle yazıldı; ikinci turun gerçekte nasıl toplanacağı (aynı telefon ekranı mı) bu aşamada tanımlı değil.
