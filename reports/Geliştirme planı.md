# Geliştirme planı

Hedef: örnek veriyle baştan sona çalışan, geçici bir sunucuda duran ve jürinin karekod okutup kendi telefonundan deneyebildiği bir sistem. Görsel olarak güçlü yanımızı, yani iki tarafın aynı kaliteyi anlamadığının gözle görülür hâle gelmesini öne çıkaracak.

Bilmediğim iki şey planı etkiliyor: teslim tarihi ve ekipte kod yazabilen kişi sayısı. Aşağıdaki sıralama bunlardan bağımsız; süreleri siz söyleyince takvime dökerim.

## 1. Sunumun doruk anı

Bütün sistemi tek bir an için kuruyoruz:

1. Sahnedeki ekranda bir karekod belirir.
2. Jüri üyeleri telefonlarıyla okutur, hesap açmadan "alıcı" olarak oturuma girer.
3. Herkes aynı 12 parça fotoğrafına bakar ve her birine "kabul" ya da "ret" der. Yaklaşık bir buçuk dakika sürer.
4. Büyük ekranda sonuçlar canlı belirir: jüri üyelerinin kendi aralarında ve üreticiyle hangi parçalarda ayrıştığı.

Jüri sorunu dinlemez, kendi üzerinde yaşar. Bu an çalışıyorsa sunum çalışıyor demektir; diğer her şey bunu destekler.

## 2. İmza görsel: gri bölge

Projenin akılda kalacak tek görseli şu olmalı: parçalar en hafif kusurdan en ağırına doğru yatay bir şerit hâlinde dizilir. Üreticinin "buraya kadar kabul" çizgisi ve alıcının çizgisi şeridin üzerinde iki ayrı yerde durur. Aradaki bölge renklenir: **gri bölge**, yani teslimattan sonra kavga çıkacak parçalar.

Uzlaşma adımında iki çizgi birbirine yaklaşır, doğrulama turunda gri bölgenin daraldığı görülür. Sorun, çözüm ve sonuç aynı görselin üç hâli olur.

Görsel dil için önerim: koyu grafit zemin, tek bir sinyal rengi, ölçü etiketlerinde eş aralıklı yazı tipi, ve asıl kahraman olarak kusurların yakın çekim fotoğrafları. Ölçüm cihazı ekranı hissi; süslü gösterge paneli değil.

## 3. Ekranlar

| # | Ekran | Ne gösteriyor | Veri |
|---|---|---|---|
| 1 | Talep ve keşif | Alıcı ihtiyacını girer; haritada o ürünü yapan üreticiler belirir; talep gider, boş olanlardan cevap gelir. Bir cevabın üzerinde "şu üretici yönlendirdi" etiketi. | Örnek |
| 2 | Kör değerlendirme | Telefonda tek tek parça fotoğrafı; yakınlaştırma, yüzey bölgesi göstergesi, kabul ya da ret. | Gerçek fotoğraf, gerçek karar |
| 3 | Gri bölge | Yukarıdaki imza görsel; uyuşmazlıkların kusur türüne ve yüzey bölgesine göre dökümü. | Canlı |
| 4 | Uzlaşma | Ayrışılan parçalar sırayla; iki taraf birlikte karar verir, koşul ekler (görünmeyen yüzeyde kabul, en fazla iki adet gibi). | Canlı |
| 5 | Kalite protokolü | Anlaşılan referans görsellerle tek sayfalık belge; indirilebilir. | Canlı |
| 6 | Doğrulama turu | Daha önce gösterilmemiş 8 parça; uyum oranının öncesi ve sonrası. | Canlı |
| 7 | Hafıza | Teslimat sonrası bir ret kaydı girilir; bir sonraki siparişte üreticiye uyarı çıkar. | Örnek |
| 8 | Sahne ekranı | Karekod, katılan kişi sayısı, canlı sonuçlar. | Canlı |

Ekran 2 ile 6 arası gerçekten çalışır. Ekran 1 ve 7 örnek veriyle, senaryolu olarak oynar.

## 4. Örnek veri ve dürüstlük kuralı

- **Parça fotoğrafları gerçek olmalı.** Tek bir ürün seçip (önerim parlak plastik bir kapak) 30–40 parçayı derecelendirerek çizer, aynı ışıkta fotoğraflarsınız. Üretilmiş görsel kullanmayalım; jüri fark ederse projenin temeli sarsılır.
- **Üretici tarafı önceden kaydedilir.** Jüri alıcı rolünde oynarken karşı tarafın kararları hazır durur. Bu kararları gerçek bir üreticiye verdirebilirseniz "karşınızdaki gerçek bir atölye sahibinin cevapları" diyebilirsiniz; bu çok güçlü olur.
- **Haritadaki üreticiler kurgusal olur** ve ekranda "örnek veri" diye yazar.
- **Uyum oranlarını uydurmuyoruz.** Ekrandaki yüzde, o an oynayan kişilerin gerçek kararlarından hesaplanır. Düşük çıkarsa düşük gösteririz.
- **Jüriden kişisel veri almıyoruz.** Yalnızca takma ad; oturum bitince silinir.

## 5. Teknik yapı

- **Tek web uygulaması,** telefonda ve büyük ekranda aynı adresten çalışır; uygulama indirmek gerekmez.
- **Canlı eşitleme gerekir:** telefonlardaki kararların sahne ekranına anında düşmesi için.
- **Önerim:** Next.js arayüz, veri ve canlı eşitleme için Supabase, yayın için Vercel. Üçünün de ücretsiz kademesi bu ölçek için yeterli olmalı; güncel sınırlarına bakmadım.
- **Hesapları siz açarsınız.** Sunucu ve veritabanı hesaplarını ben sizin adınıza açamam; kodu ben yazarım, yayına siz alırsınız ya da adım adım birlikte yaparız.

## 6. Yapım sırası

| Aşama | İçerik | Bitti sayılması için |
|---|---|---|
| 0. Girdiler | Ürün seçimi, fotoğraf çekimi, hesaplar | 30 fotoğraf elde, yüzey bölgeleri işaretli |
| 1. Çekirdek | Ekran 2 ve 3: kör değerlendirme ve gri bölge, iki kişiyle | İki telefonla baştan sona oynanıyor |
| 2. Canlı oturum | Karekod, çok kişili katılım, sahne ekranı | Altı telefon aynı anda, sonuç bir saniye içinde ekranda |
| 3. Uzlaşma ve protokol | Ekran 4, 5, 6 | Protokol indirilebiliyor, öncesi-sonrası oranı doğru |
| 4. Çerçeve | Ekran 1 ve 7, senaryolu | Hikâye talepten hafızaya kesintisiz akıyor |
| 5. Cila | Geçişler, yazı tipi, boş ve hata durumları, telefon ekran boyları | Üç farklı telefonda kusursuz |
| 6. Prova | Gerçek ortam denemesi, yedek plan | Aşağıdaki yedekler hazır |

Aşama 1 bitmeden diğerlerine geçmeyelim. Zaman daralırsa önce Aşama 4'ü, sonra 3'ün protokol belgesini kısarız; 1 ve 2 kısılmaz.

## 7. Sunum günü riskleri ve yedekleri

| Risk | Yedek |
|---|---|
| Salonda internet zayıf ya da yok | Kendi telefonunuzdan paylaşılan bağlantı; ayrıca önceden kaydedilmiş bir oturumu oynatan çevrimdışı kip |
| Jüri telefon çıkarmak istemez | Ekipten iki kişi sahnede canlı oynar; jüri ekrandan izler |
| Sunucu o an yanıt vermez | Aynı akışın ekran kaydı hazır durur |
| Jüri üyeleri tamamen aynı kararı verir | Fotoğraf seti önceden 8–10 kişiyle denenir, ayrışma çıkarmayan parçalar değiştirilir |

Son satır en önemlisi: sunumun gücü ayrışmanın gerçekten çıkmasına bağlı. Bunu sahnede değil, önceden sınamalıyız. Deneme turunda insanlar hemen hemen aynı kararı veriyorsa bu yalnızca demo sorunu değil, fikrin kendisi için bir uyarıdır.

## 8. Sizden gerekenler

1. Teslim ve sunum tarihi.
2. Ekipte kod yazabilen, tasarım yapabilen kişi var mı.
3. Ürün seçimi ve fotoğraf çekimi (çekim için kısa bir kılavuz yazabilirim).
4. Sunucu ve veritabanı hesapları.
5. Mümkünse bir üreticinin aynı sete verdiği kararlar.

## 9. Bu planın kapsamadıkları

- Rakip taraması ve üreticilerle görüşme hâlâ yapılmadı. Sistem ne kadar iyi görünürse görünsün, "bu sorun gerçekten yaşanıyor mu" sorusunun cevabını vermez.
- Gerçek üretici verisi, gerçek eşleştirme ve ödeme yok; bunlar örnek olarak kalır ve öyle sunulmalı.
- Renk tonu ve parlaklık farkı kapsam dışı; fotoğrafla güvenilir değerlendirilemez.
