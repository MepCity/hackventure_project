# Hackventure projesi

Tanımadığı üreticiye iş verecek alıcı ile üreticinin, **sipariş verilmeden önce** kalite sınırında anlaşmasını sağlayan sistemin çalışan ön sürümü ve bu fikre nasıl varıldığının kayıtları.

## Fikir, üç adımda

1. **Bul.** Alıcının bildiği üreticiler dolu. Talep, işi yapabilecek ve alıcının henüz tanımadığı üreticilere gider. Yeri olmayan üretici yalnızca "yerim yok" demez; tanıdığı bir üreticiyi önerebilir.
2. **Anlaş.** İş verilmeden önce iki taraf aynı sınır numunelerine birbirinin kararını görmeden "geçer / kararsız / geçmez" der. Ayrıştıkları numuneler **gri bölge**dir; orada uzlaşırlar ve sonuç siparişin kalite protokolü olur.
3. **Hatırla.** Teslimat sonucu yalnızca iki tarafın gördüğü bir kayıt olarak tutulur; puan ya da sıralama olarak kullanılmaz.

## Canlı sunumu başlatma

Mac’te `Juri.command` dosyasını açın. 1 ile bilgisayarda prova yapın veya 2 ile güvenilir yerel ağda telefonlara açın. Bilgisayarın Wi-Fi adresini doğrulayın. Açılan özel sekmede **Canlı jüriyi aç** düğmesine basın. Katılımcılar yalnız sahnedeki karekodu okutur. **Örnek sahne** sekiz kurgusal katılımcıyı gösterir, oy toplamaz. Sunum sayfasının özel adresini paylaşmayın.

Canlı sunucuda ticari ekranlar ve sunum kontrolleri yalnız sunucu bilgisayarına açıktır. Ayrı bir statik önizleme çalışıyorsa sunumdan önce kapatın veya 127.0.0.1 ile sınırlayın. Yazı tipleri paketten yüklenir.

Sonuçlar açılınca çizik boyu soldan sağa artar. Her daire bir Geçer, her baklava bir Kararsız, her kare bir Geçmez oyudur. Gri sütunda iki karşıt karar da verilmiştir. Beyaz çerçeve, Geçer ve Geçmez oranlarının birbirine en yakın olduğu örneği gösterir. Karşıt oy yoksa çerçeve gösterilmez.

Ticari prova aynı tarayıcıda iki rolle çalışır. Ürün ve üretici araması serbesttir. Kalite oturumu, protokol ve hafıza örnek ABS kapak çalışmasını gösterir. Bu numuneler gerçek üretici geçmişinden gelmez. Jüri sonuçları ticari kayıtlara yazılmaz.

## Yalnız statik uygulamayı çalıştırma

Kurulum, derleme ya da bağımlılık yok; düz HTML, CSS ve JavaScript.

```bash
python3 -m http.server 4193 --bind 127.0.0.1 --directory app
```

Sonra tarayıcıda `http://127.0.0.1:4193/ortak/` adresini açın. Dosyaları çift tıklayarak açmayın; üretici verisi `fetch` ile okunduğu için bir sunucu gerekir.

[75 saniyelik demo ve yedek plan](docs/DEMO_GUIDE.md) · [Final denetimi](docs/FINAL_AUDIT.md)

## Klasörler

| Yol | İçerik |
|---|---|
| `app/ortak/` | Ürünün kendisi. Ekranlar, ortak stil (`stil.css`), veri ve akış mantığı (`veri.js`), karekod üreteci (`karekod.js`). |
| `app/ortak/NOTLAR.md` | Geliştirme notları: kayıt anahtarları, neyin gerçek neyin senaryo olduğu, neyin denendiği. **Koda dokunmadan önce okuyun.** |
| `app/veri/ureticiler.json` | 36 kurgusal üretici. Gerçek firmaları temsil etmez. |
| `app/SARTNAME.md` | Ekranların ve tasarım kurallarının şartnamesi; kaçınılacaklar listesi burada. |
| `app/tasarim-a/`, `app/tasarim-b/` | Seçim için üretilen iki tasarım alternatifi. Kullanılmıyor, karşılaştırma için duruyor. |
| `testler/` | Mantık ve sayfa testleri. |
| `reports/` | Araştırma raporları, proje adayları, geliştirme planı. |
| `research_notes/` | Raporların dayandığı ham araştırma notları. |
| `konusma-analizi.md` | Mentor konuşmasının dökümü ve analizi. |

## Ekranlar

| Ekran | Dosya |
|---|---|
| Giriş | `index.html` |
| Talep açma (alıcı ya da üretici) | `talep.html` |
| Alıcının yanıt ekranı, mesafe şeması | `ureticiler.html` |
| Üreticinin gelen kutusu | `uretici.html` |
| Kalite oturumu, karekod | `oturum.html` |
| Kör değerlendirme (`?rol=uretici`, `?juri`) | `degerlendirme.html` |
| Gri bölge sahnesi (`?sahne`) | `gri-bolge.html` |
| Uzlaşma | `uzlasma.html` |
| Kalite protokolü (A4) | `protokol.html` |
| Teslimat sonrası hafıza | `hafiza.html` |

## Şu anki durum: neyin gerçek, neyin örnek olduğu

Statik uygulama kayıtları aynı tarayıcıdaki sekmeler arasında paylaşır. Üreticiler kurgusaldır. Üreticinin verdiği yanıt o üretici için hazır senaryonun yerini alır. Gerçek numune fotoğrafı yoktur. Görseller YER TUTUCU olarak işaretlidir.

### Ön demo

1. Girişte alıcı yolunu seçin. Örnek taleple üreticileri görüntüleyin, talebi gönderin ve teklif veren bir üreticiyle oturum açın. Üretici kodunu not edin.
2. Alıcı olarak 12 karar verin. Aynı tarayıcıda üretici görünümünü açın, aynı kodu seçin ve değerlendirmeyi tamamlayın. Prova için alıcı ilk dört, üretici ilk altı numuneye geçer, diğerlerine geçmez diyebilir.
3. Sonuçları açın. Üretici ve alıcı sınır çizgileri arasındaki gri bölgede N-05 (2,2 mm) ve N-06 (2,6 mm) kalır. Bu ikisi için ortak kararları verip kalite protokolünü yazdırın. Ticari akışta yalnız iki tarafın kararları sayılır. Numune seti tek seridir: A bölgesinde (görünen ön yüz) çizik, 0,5 mm'den 8,0 mm'ye uzunluk sırasıyla. Sınır ölçülen uzunluktan hesaplanır.
4. Çevrimdışı sahne için `/ortak/gri-bolge.html?sahne` adresinde 1, 2 ve 3 tuşlarını kullanın. Bu bir örnek sunumdur. İkinci tur hazır veridir. Bu sahnede karekod yoktur.

### Bilinen hesaplama sorunları

Giderilenler:

- Önceki 12 numune üç kusur türü ve üç bölgeye dağılmıştı (9 grup, çoğunda tek numune). Ticari sonuçta gruplar "Tek numune, sınır yok" diyordu, protokol neredeyse boştu ve gri bölge görseli yalnız sahne kipinde kalmıştı. Set şimdi tek seridir (A bölgesinde çizik). Her tarafın sınırı en uzun geçer ile en kısa geçmez arasındadır. Sonuç ekranında iki sınır çizgisi ve gri bölge gerçek kararlardan çizilir. Protokolün referansları ve koşulları dolar.
- Yatay eksen artık "kusur şiddeti" değil, ölçülen çizik uzunluğudur.
- Ticari sonuç ekranındaki anlamsız "1 katılımcı" sayacı kaldırıldı.

Kalanlar:

- Sınır yalnız gözlenen uzunluklar arasındadır. Aradaki uzunluklar denenmedi; ara değer üretilmez.
- Bir taraf tutarsızsa ya da kararsız kaldığı numune varsa o tarafın çizgisi çizilmez, gri bölge hesaplanmaz. Uzlaşma yine farklı kararlardan açılır.
- Başka kusur türleri (çapak, leke) ve bölgeler henüz yok. Her biri kendi numuneleriyle ayrı seri olacak. Gruplama mantığı bunun için duruyor.
- Numune fotoğrafları yer tutucu çizimdir.
- Sahne kipindeki katılımcılar ve ikinci tur örnek veridir.
- Kayıtlar yalnız bu tarayıcıdadır. Cihazlar arası tek yol, yerel ağdaki canlı jüri sunucusudur.

### İsteğe bağlı canlı jüri

Güvenilen aynı Wi-Fi ağında, örnekteki IP yerine bilgisayarın yerel IPv4 adresini yazın.

```bash
python3 -B canli/sunucu.py --ip 192.168.1.25 --ac
```

Tek bilgisayarda prova için `python3 canli/sunucu.py` yeterlidir. Özel uygulama adresi sunum sekmesinde açılır. Canlı jüriyi aç düğmesini kullanın. Oturum yenilendiyse yeni özel uygulama bağlantısını kullanın. Yalnız katılım karekodunu paylaşın. Altı kör karar boyunca sonuçları gizli tutun, ardından “Sonuçları göster”e basın. Sayaç yalnız canlı katılımcıları içerir. En dengeli ayrışma, Geçer ve Geçmez oylarının birbirine oransal olarak en yakın olduğu numunedir. Eşitlikte bu iki yöndeki toplam oy sayısına öncelik verilir. Kararsız oylar ayrı gösterilir.

Her başlatma yeni bir oturum açar. Ctrl+C ile oylar silinir ve eski adresler geçersiz olur. Telefon yalnız oturuma özgü anonim kimliği saklar. Tarayıcı verilerini silen kişi yeniden katılabilir. HTTP şifresizdir. İnternete açmayın. Ağ cihazlar arası erişimi engelliyorsa çevrimdışı sahneyi kullanın.

### Denenmeyenler

Gerçek telefonda karekod ve çok cihazlı ağ provası, fiziksel yazıcı, projeksiyonda okunaklılık, Safari ve Firefox, ekran okuyucu.

## Testler

```bash
python3 -B -m unittest testler.test_canli
node testler/mantik.js "$PWD/app"
```

`sayfalar.js` ve `portal.js` için `jsdom` gerekir:

```bash
npm install --no-save jsdom
```

```bash
node testler/sayfalar.js "$PWD/app"
```

```bash
node testler/portal.js "$PWD/app"
```

## Tasarım kuralları (kısa)

- Koyu grafit "muayene odası"; protokol kâğıt üzerinde.
- Renk yalnızca üç karar için: geçer, kararsız, geçmez.
- Puan, yıldız, eşleşme yüzdesi yok. Ret geçmişi yalnızca iki tarafa görünür.
- Simge kitaplığı, gradyan, gölgeli kart, emoji yok.

Ayrıntı için `app/SARTNAME.md`.

## Sahada doğrulanması gereken sorular

- Üretici "yerim yok" derken başka birini gerçekten önerir mi?
- Kalite yorumu farkından doğan anlaşmazlık KOBİ'ler için ne kadar sık ve pahalı?
- Alıcı sipariş öncesi değerlendirmeye vakit ayırır mı?
- Üretici sınırdaki numunelerini paylaşır mı?
