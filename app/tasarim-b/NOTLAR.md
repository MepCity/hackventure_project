# Tasarım B: Editoryal

Muayene kabininde parça ışık altındadır, geri kalan her şey karanlıkta kalır. Telefon ve sahne ekranı grafit zemin üzerinde. Görsel en büyük öğe, yazı ise müze ya da ürün kataloğu etiketi gibi dizildi. Protokol basılı bir belge olduğu için kâğıt beyazında, ama aynı yazı tiplerini ve aynı düzeni kullanıyor.

## Dosyalar
- `degerlendirme.html`: kör değerlendirme (telefon)
- `gri-bolge.html`: sahne ekranı (1920×1080 tuval)
- `protokol.html`: kalite protokolü (A4, 2 sayfa)
- `stil.css`: üç ekranın ortak stili
- `veri.js`: örnek veri, görsel kaynağı ayarı, ortak hesaplar (sınır bulma, çoğunluk, gri bölge) ve yer tutucu çizimi

## Tasarım kararları
- **Renk yalnız karar için.** Yeşil GEÇER, sarı KARARSIZ, kırmızı GEÇMEZ. Bunların dışındaki her şey grafit, gri ya da kâğıt tonu. Vurgu rengi yok.
- **Renk tek başına taşımaz.** Her karar ayrıca biçimle de ayrılıyor: daire geçer, eşkenar dörtgen kararsız, kare geçmez. Bu üç biçim telefonda, sahnede ve protokolde aynı.
- **Telefon.** Görsel kenardan kenara ve ekranın büyük kısmını kaplıyor. Çerçeve, kart ve gölge yok. Üstte numune kodu büyük, sıra (`03 / 06`) küçük yazılı. Altta parçanın kesiti var, ilgili bölge kalın çizgiyle gösteriliyor. Kör değerlendirme olduğu için kusur türü ve ölçü telefonda gösterilmiyor, görselin erişilebilir adında da yok. Üç karar düğmesi ekranın altında eşit genişlikte ve 76 px yüksekliğinde. Seçilen düğme kendi rengiyle 0,24 sn dolup sıradaki numuneye geçiyor; hareket azaltma açıksa bu bekleme yok.
- **Sahne.** Sahnedeki imza öğe, şiddete göre dizili 12 görselden oluşan şerit. Her sütunun altında üretici satırı, alıcı tarafının katılımcı satırları (K1…K8 ve varsa "Siz") ve "geçer diyen" sayısı var. Satırlar katılımcıya göre hizalı, böylece bir katılımcının tutarlı olup olmadığı soldan sağa okunabiliyor. Üreticinin sınırı düz çizgi, alıcı tarafının (çoğunluk) sınırı kesik çizgi. İki çizginin arası daha açık bir grafit bantla gösteriliyor ve altında büyük harfle "GRİ BÖLGE" ile numune sayısı yazıyor. 2. ve 3. durumda gri bölge dışındaki görseller kısılıyor, ışık yalnız tartışmalı parçalarda kalıyor.
- **Tek hareket.** Yalnız 2'den 3'e geçerken iki çizgi ve bant 1,6 saniyede yaklaşır. Dışarıda kalan görsellerin kısılması hareket bittikten sonra bir anda olur, ayrı bir animasyon değildir. Diğer geçişler anında olur. `prefers-reduced-motion` açıkken hareket hiç oynamaz.
- **Kural.** Bir tarafın kararları şiddet sırasıyla çelişirse (geçmez dediği bir numuneden daha ağırına geçer demişse) o tarafın çizgisi çizilmez. Yerine "bu kararlardan tek bir sınır çıkmıyor" notu çıkar ve gri bölge hesaplanmaz. KARARSIZ ve boş kararlar sıralamayı bozmaz. Alıcı tarafının sınırı, katılımcıların yarısından fazlasının geçer dediği numunelerden çıkar. Tutarsız katılımcının satır etiketinde "tutarsız" yazar ve altta bir dipnot açıklar. 1. durumda (kararlar gizli) bu not da gizli kalır, çünkü sonuç hakkında bilgi verir.
- **Sahne okunurluğu.** Tuval 1920×1080 olarak tasarlandı ve pencereye orantılı olarak ölçekleniyor, dolayısıyla 1280'de de oranlar aynı kalıyor. Durum başlığı 88 px, gri bölge sayısı 50 px, numune kodları 26 px, karar işaretleri 20 px (üreticininki 28 px).
- **Protokol.** Teknik resim geleneğinde: ince bir çerçeve var, antet (başlık bloğu) her sayfanın altında. Sayfa 1'de referans görseller iki satırda, GEÇER sınırı ve GEÇMEZ sınırı olarak. Her görselin yanında müze etiketi gibi bir künye var: numara, numune kodu, kusur, bölge, uzlaşma turundaki kararlar ve koşul. Sayfa 2'de kabul koşulları (K1…K7), açık kalan uyuşmazlıklar, değerlendirme koşulları, revizyon tablosu ve imza yerleri var. Referanslar ve uyuşmazlıklar elle yazılmadı, ikinci tur verisinden hesaplanıyor: iki tarafın da geçer dediği en ağır iki numune, geçmez dediği en hafif iki numune ve gri bölgede kalanlar.
- **Kaçınılanlar.** Kart yığını, gölge, renk geçişli arka plan, ikon seti, emoji, ilerleme çubuğu, grafik kütüphanesi ve süs olarak cetvel ya da barkod yok. Yer tutucu görsellerin içinde ışık geçişi var, ama bunlar fotoğrafın yerine geçen çizimlerin parçası, arayüz süsü değil.

## Yazı tipleri
- **Archivo** (Google Fonts, değişken genişlik ve kalınlık): başlıklar, kodlar, düğmeler ve sayılar. Dar genişlikte (`font-stretch` %78–85) büyük ve kararlı başlıklar kuruyor; uzak mesafeden okunabilen, endüstriyel ama soğuk olmayan bir grotesk. Türkçe karakterleri (latin-ext) destekliyor. Ölçü ve kodlarda eş aralıklı rakamlar için ayrı bir eş aralıklı yazı tipi yerine `font-variant-numeric: tabular-nums` kullanıldı.
- **Newsreader** (Google Fonts, italik): künyelerin açıklama satırları, bölge adları ve dipnotlar. Müze etiketi ya da katalog notu sesi veriyor ve Archivo'dan açıkça ayrılıyor.
- Sunum günü için iki yazı tipi dosyalarının yerele alınması ve `<link>` yerine `@font-face` kullanılması gerekiyor.

## Görsellerin değiştirilmesi
`veri.js` başındaki `GORSEL_AYAR.gercekFotograf` değeri `true` yapılınca bütün ekranlar `gorseller/N-01.jpg` gibi dosyaları yükler. Klasör ve uzantı da aynı yerden değiştirilir. O zamana kadar her görsel SVG ile çizilen bir yer tutucudur: parlak siyah yüzey, soldan yan ışık; bölgeye göre ön yüz kenarı, yan yüz silindiri ya da iç yüz çanağı. Üzerinde çizik, çapak ya da mat leke var ve şiddet arttıkça kusur büyüyor. Her yer tutucunun sağ üst köşesinde "YER TUTUCU" yazıyor.

## Örnek veri
- 12 numune, şiddet 1–12; çizik, çapak ve leke; bölgeler A, B ve C.
- İlk tur: üretici N-01…N-08 için geçer diyor. Alıcı çoğunluğu N-01…N-04 için geçer diyor, N-05…N-07'de bölünüyor, sonrasında geçmez diyor. Sınırlar N-04|N-05 ve N-08|N-09 arasında, gri bölge 4 numune.
- K6 tutarsız: N-03'e geçmez deyip daha ağır N-04, N-06 ve N-10'a geçer diyor. İkinci turda da N-10 yüzünden tutarsız kalıyor.
- İkinci tur: alıcı sınırı N-05|N-06, üretici sınırı N-06|N-07 arasında. Gri bölge 1 numune (N-06) ve kapanmıyor.
- Bu cihazın kararları (`localStorage` içinde `ortak.kararlar`) sahnede dokuzuncu satır olarak ("Siz") eklenir, işaretlerin etrafında bir halka olur. Bu cihaz ikinci turda karar vermediği için 3. durumda satırı boş kalır ve "2. turda yok" yazar. Bu dokuzuncu karar, verideki sınırları değiştirecek kadar ağır basamaz.

## Kullanım
- Telefon: dokununca görsel, dokunulan noktadan 2,6 kat yakınlaşır; tekrar dokununca ya da Esc ile geri döner. Klavyede 1, 2 ve 3 tuşları sırasıyla geçer, kararsız ve geçmez kararı verir. Görsel alanı odaktayken Enter ya da boşluk ortadan yakınlaştırır. Yarıda kalınırsa kaldığı numuneden devam eder. Bu cihazın kararlarını silmek için adresin sonuna `?sifirla` eklenir.
- Sahne: sol ve sağ ok tuşları, 1, 2, 3 tuşları ya da alttaki üç düğme ile durum değişir. Adres `#2` ile açılırsa o durumdan başlar. Telefon aynı tarayıcıda başka sekmede karar verirse sahne `storage` olayıyla kendini yeniler.
- Protokol: tarayıcıdan yazdırıldığında A4, kenar boşluğu sıfır, 2 sayfa çıkması amaçlandı.

## Bilinen eksikler ve denenmeyenler
- **Hiçbir sayfa tarayıcıda açılıp bakılmadı.** Bu iş sırasında tarayıcı ya da önizleme aracı kullanılmadı. Doğrulama şunlarla sınırlı kaldı: kod okundu, `node --check` ile sözdizimi denetlendi ve sayfa betikleri sahte bir DOM üzerinde Node ile çalıştırıldı. Bu çalıştırmada sahnenin üç durumundaki çizgi konumları, gri bölge sayısı, tutarsız notu, telefonun altı numunelik akışı, `localStorage` kaydı, protokoldeki referans seçimi ve uyuşmazlık metni denetlendi. Yer tutucu SVG'ler macOS Quick Look ile resme çevrilip yalnız görsel olarak kontrol edildi.
- Yerleşim yükseklikleri hesapla tahmin edildi: sahne tuvalinin 1080 px'e, protokolün iki A4 sayfasına sığması gibi. Taşma ya da çakışma olabilir. Protokol sayfaları `overflow: hidden` olduğu için taşan kısım kesilir; bu özellikle denetlenmeli.
- Archivo'nun `tabular-nums` özelliğini gerçekten sağladığı ve `font-stretch` değerlerinin Google Fonts değişken dosyasıyla beklendiği gibi çalıştığı denenmedi.
- Karekod gerçek değil, yalnız yer tutucu bir kare.
- Sahne yalnız bu tarayıcının `localStorage` kaydını görür. Arka uç olmadığı için başka telefonlardan gelen kararlar sahneye ulaşmaz.
- Sahnedeki iki çizgi çok yaklaşırsa ya da en uca (0 ya da 12) düşerse çizgi etiketleri taşabilir veya "sınır çıkmıyor" notuyla çakışabilir. Örnek veride bu durum yok.
- Ekran okuyucu ile deneme yapılmadı. Karar işaretlerinin metin karşılıkları gizli metin olarak eklendi.
- Yazdırma çıktısı (renklerin ve SVG süzgeçlerinin baskıda nasıl göründüğü) denenmedi.
