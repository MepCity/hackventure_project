# Hackventure projesi

Tanımadığı üreticiye iş verecek alıcı ile üreticinin, **sipariş verilmeden önce** kalite sınırında anlaşmasını sağlayan sistemin çalışan ön sürümü ve bu fikre nasıl varıldığının kayıtları.

## Fikir, üç adımda

1. **Bul.** Alıcının bildiği üreticiler dolu. Talep, işi yapabilecek ve alıcının henüz tanımadığı üreticilere gider. Yeri olmayan üretici yalnızca "yerim yok" demez; tanıdığı bir üreticiyi önerebilir.
2. **Anlaş.** İş verilmeden önce iki taraf aynı sınır numunelerine birbirinin kararını görmeden "geçer / kararsız / geçmez" der. Ayrıştıkları numuneler **gri bölge**dir; orada uzlaşırlar ve sonuç siparişin kalite protokolü olur.
3. **Hatırla.** Teslimat sonucu yalnızca iki tarafın gördüğü bir kayıt olarak tutulur; puan ya da sıralama olarak kullanılmaz.

## Çalıştırma

Kurulum, derleme ya da bağımlılık yok; düz HTML, CSS ve JavaScript.

```bash
python3 -m http.server 4173 --directory app
```

Sonra tarayıcıda `http://localhost:4173/ortak/` adresini açın. Dosyaları çift tıklayarak açmayın; üretici verisi `fetch` ile okunduğu için bir sunucu gerekir.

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

Bu bir ön sürümdür; tek tarayıcıda çalışır.

- **Bütün kayıtlar tarayıcının `localStorage` alanında.** Sunucu ve veritabanı yok. Aynı tarayıcının sekmeleri birbirini günceller; **farklı cihazlar birbirini görmez**. Karekod bu yüzden başka bir telefondan çalışmaz.
- **Numune görselleri yer tutucu.** Gerçek ürün fotoğrafı yok.
- **Üreticiler kurgusal;** bilgileri "beyan" olarak gösterilir.
- **Üretici yanıtlarının çoğu önceden yazılmış senaryo.** Üretici ekranından verilen yanıt o üretici için senaryonun yerine geçer.

### Bilinen hesaplama sorunları (düzeltilecek)

1. Alıcının kararı sekiz hazır örnek katılımcının oyuyla birlikte sayılıyor; ticari akışta alıcının kararı tek başına geçerli olmalı. Ticari, jüri ve sahne kipleri ayrılmalı.
2. Çizik, leke ve çapak tek bir şiddet ekseninde sıralanmış. Her kusur türünün kendi ölçüsü ve kendi sınırı olmalı.
3. Uzlaşma sonrası ikinci tur hazır örnek veriden geliyor; ölçülmüş bir iyileşme değil.

### Denenmeyenler

Gerçek telefon, yazdırma, projeksiyonda okunaklılık, Safari ve Firefox, ekran okuyucu.

## Testler

```bash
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
