# Portal ekranları: giriş, talep, alıcı listesi, üretici gelen kutusu

Talep açma, yanıtları görme ve üretici tarafında yanıt verme ekranları elden geçti. Kalite değerlendirmesi (değerlendirme, gri bölge, uzlaşma, protokol) hesaplarına dokunulmadı; yalnız devir noktaları çalışır tutuldu.

## Bulunan sorunlar (önem sırasıyla)
1. Üretici ekranı tek bir talepti, gelen kutusu değildi; "yetiştiremediğim iş" yolu yoktu; beyan sütunu işin yanında yer kaplıyordu.
2. Alıcı yanıtları karşılaştıramıyordu: senaryo tekliflerinde termin yoktu, "oturum aç" kapalı ayrıntının içindeydi, "sırada ne var" sayfanın sonundaydı.
3. Telefonda (390 px) `ureticiler.html` yana taşıyordu (434 px; uzaklık düğmeleri). Şema etiketleri telefonda ~7 px'ti.
4. Talep formunda uzaklık seçimi ve canlı sayı yoktu, tek satırlık genel hata vardı, ek ve gönderim öncesi özet yoktu.
5. Girişte 40 kelimelik bir başlık vardı; üretici yolu küçük bir bağlantıydı.
6. Önerilen üretici yalnız onaylanabiliyordu, reddedilemiyordu.
7. Tanıdık üreticiler listesi gerçek radyo düğmeleriydi ama her birinin erişilebilir adı tek uzun dizeydi.

## Ne değişti
- **Giriş (`index.html`):** kısa başlık ("İşi vermeden önce numuneye birlikte bakın."), altında iki eşit yol: "Parça ürettireceğim" ve "Üreticiyim, gelen taleplere bakacağım". Kayıt varsa üstte "Kaldığın yerden sürdür" ve sıradaki adım cümlesi (`AKIS.siradaki()`); talebi bir üretici açtıysa bu da yazar. "Sahne kipi" ve "Baştan başla" altta, sessiz.
- **Talep (`talep.html`):** form solda üç adım (Parça / Adet ve tarih / Teslim yeri ve uzaklık), sağda yerinde kalan "Talep özeti" (telefonda altta). Her alanın altında düz hata ("Düzeltin: …"), `aria-invalid`, odak ilk hatalı alana; özet hata satırı alanlar düzeldikçe güncellenir. Uzaklık seçimi radyo düğmeleriyle; her seçeneğin altında o sınırdaki üretici sayısı; özette canlı cümle ("8 üretici bu işi 250 km içinde yapabilir; en yakını 7 km"), kimse yoksa en yakın uzaklık, malzemeyi kimse beyan etmemişse beyan edilen malzemeler. İsteğe bağlı fotoğraf/çizim: yalnız bu sayfada önizlenir, hiçbir yere yüklenmez, talepte yalnız adı kalır.
- **Yetiştiremediğim iş:** üretici ekranındaki "Yetiştiremediğim iş için talep aç" → `talep.html?gonderen=U-xx`. Aynı form; yöntem üreticinin yöntemine kilitli, teslim yeri üreticinin ili. Talep gönderen üreticiye gitmez, öneri listelerinde de çıkmaz. Gönderen ve rolü talebin göründüğü her yerde yazar (talep, üreticiler, üretici kutusu, giriş, oturum; protokol anteti `AKIS.alici` üzerinden).
- **Tek açık talep:** başka bir gönderenle kaydedilen talep öncekinin yerine geçer; form bunu kaydetmeden önce söyler. Yöntem, malzeme, yer ya da gönderen değişirse gönderim ve seçilen üretici silinir.
- **Alıcı listesi (`ureticiler.html`):** sütunlar Üretici / Yanıt / Termin / Uzaklık; termin istenen tarihe göre ("9 gün geç", "istenen gün"); önceden yazılmış terminler "örnek" diye işaretli. Üreticinin notu satırın altında; teklif verenin satırında görünür "Bu üreticiyle oturum aç". Durum renkle değil biçim ve yazıyla: dolu halka teklif, boş halka bekliyor, eğik çizgili halka yerim yok, kesik halka onay bekleyen öneri. Öneri satırında "Talebi ilet" ve yeni "İletme"; iletilmeyen öneri soluk, "Yine de ilet" ile geri alınabilir. Listenin üstünde durum ve "Sırada: …" cümlesi, birincil eylem orada. Boş durum nedenini ve en yakın üreticiyi söyler, "100 km'ye çıkar (1 üretici)" düğmesi sunar. Uzaklık seçimi talebe yazılır; gönderildikten sonra kilitli olduğu yazar. Şema: lejant biçimlerle, telefonda etiketler büyütülür, liste ile üzerine gelme/odak/seçim eşleşir.
- **Üretici (`uretici.html`):** "Gelen talepler" kutusu: canlı talep en üstte, altında üç "Örnek talep" (yanıt bekliyor / yanıtladınız / oturum açıldı). Durum kare işaretle ve yazı kalınlığıyla. Birini açınca ayrıntı ve üç yanıt; örnek taleplere verilen yanıt yalnız bu ekranda kalır. Adres `#ornek-2` gibi değişince ilgili talep açılır. Bu üretici bir talep açtıysa "Açtığınız talep" bölümü. Beyan katlanır bir bölüme taşındı. Tanıdıklar: gerçek radyo, adı `aria-labelledby` ile (kimlik + ad), yer/malzeme/uzaklık `aria-describedby` ile; "Yalnız ABS beyan edenler" süzgeci.
- **Her ekranda:** rol yazısı, "Sırada: …" cümlesi, 390 px'te yana taşma yok, görünür odak, ≥48 px dokunma alanları.

## Verdiğim kararlar (sahibinin bilmesi gerekenler)
- `AKIS.alici` artık talebi açana göre değişiyor; üretici açtıysa protokol antetinde ve oturumda alıcı o üretici.
- Senaryo yanıtlarına termin eklendi (istenen tarihe göre −6…+14 gün, kimliğe göre sabit) ve "örnek" diye işaretlendi.
- Alıcıya "İletme" seçeneği eklendi; eskiden öneri yalnız onaylanabiliyordu.
- Örnek talepler yanıtlanabilir, ama kimseye gitmez ve canlı akışı değiştirmez.
- Uzaklık artık talep formunda seçiliyor ve üreticiler ekranıyla eşleşiyor (varsayılan 250 km).

## Nasıl doğrulandı
- Playwright ile 1440×900 ve 390×844'te sayfalar gerçekten açılıp ekran görüntüsüyle bakıldı: giriş, talep (hatalar, ek önizleme, üretici kipi), üreticiler (gönderim öncesi, yanıtlar, öneri iletme/iletmeme, boş durum ve genişletme), üretici kutusu (örnek yanıt, öneri formunda klavyeyle ok tuşları ve odak halkası). 390 px'te index, talep, talep?gonderen=U-09, ureticiler, uretici, oturum için `scrollWidth` 390. Konsolda yalnız favicon 404.
- `uretici-test/mantik.js`: HATA YOK. `uretici-test/sayfalar.js` değişmeden çalıştırılınca bilinçli değişiklikler yüzünden 7 denetim düşüyor ve 196. satırda (artık satırda duran "oturum aç" düğmesini eski yerinde arıyor) duruyor; güncellenmiş kopyası `portal-test/sayfalar.js` 122 denetimle HATA YOK (değişen her beklenti dosyada "DEĞİŞTİ" diye işaretli). Yeni `portal-test/portal.js`: 49 denetim, HATA YOK.

## Doğrulanmayanlar
- Gerçek ekran okuyucuyla (VoiceOver/NVDA) dinlenmedi; yalnız erişilebilirlik ağacı ve öznitelikler denetlendi.
- Safari ve Firefox'ta açılmadı (yalnız Playwright Chromium). `:has()` kullanan dosya düğmesi odak halkası eski tarayıcılarda görünmeyebilir.
- `protokol.html` 390 px'te yana taşıyor (A4 belge; bu işin kapsamı dışında, eskisi gibi).
- Ek olarak yalnız PNG denendi; PDF/DWG seçimi denenmedi.

# Üretici tarafı

Akışın yalnız alıcı tarafı vardı: üreticilerin yanıtları senaryo, üreticinin numune kararları örnek veriydi. Şimdi tek bilgisayarda iki sekmeyle (ya da aynı sekmede görünüm değiştirerek) üretici de oynanabiliyor. Arka uç yine yok; iki taraf aynı tarayıcının `localStorage`'ını paylaşıyor, sekmeler `storage` olayıyla birbirini canlı yeniliyor.

## Yeni ve değişen dosyalar
- **`uretici.html`** (yeni): üretici görünümü.
- `degerlendirme.html`: üretici kipi `?rol=uretici`.
- `ureticiler.html`: gerçek yanıtlar, "Talebi ilet", şemada öneri durumu, canlı yenileme.
- `gri-bolge.html`, `uzlasma.html`, `protokol.html`: gerçek üretici kararları, kilit, üretici tutarsızlığı.
- `oturum.html`: üretici tarafının ilerlemesi (yalnız sayı).
- `index.html`: "Üretici olarak gir"; "Baştan başla" onay metni.
- `veri.js`: `ORTAK.tur` ilk turda gerçek üretici kararını kullanabiliyor; `AKIS` içinde yanıt modeli, üretici kayıtları, görünüm anahtarı, üretici çizgisi.
- `stil.css`: görünüm anahtarı, üretici ekranı, öneri satırı. Yeni renk yok.
- `veri/ureticiler.json`, `tasarim-a/`, `tasarim-b/` değiştirilmedi.

## Üretici görünümü (`uretici.html`)
- **Kim olarak bakılıyor:** üstte sessiz bir seçim dizisi, yalnız üretici kimlikleri. Seçenekler talebin gittiği üreticiler, alıcının onayıyla iletilenler ve (talep gönderilmeden) alıcının oturum açtığı üretici. Varsayılan U-09; listede yoksa ilki. Giriş değil; sayfada "Üretici görünümü" düz yazıyla durur, başlıkta kimlik ve ad.
- **Gelen talep:** parça, yöntem, malzeme (beyanda yoksa "Beyanınızda yok"), adet, teslim tarihi, teslim yeri, bu üreticiye uzaklık. Gönderen alıcı; yönlendirilmişse kimin önerdiği ve önerenin notu.
- **Üç yanıt:** "Teklif ver" (termin tarihi, isteğe bağlı tek satır not; fiyat yok), "Karşılayamıyorum" (yerim yok; gönderirken "başka üretici öner" hatırlatılır), "Başka üretici öner" ("Tanıdığınız üreticiler": aynı yöntemle çalışanlar, bu üreticiye yakından uzağa; talebi zaten almış olanlar listede yok; her satırda talep edilen malzemenin beyanı ve uzaklık; veride bu üreticinin daha önce yönlendirdiği üretici varsa başta ve işaretli; isteğe bağlı tek satır not). Öneri formunda "Talep, yalnız alıcı onaylarsa önerdiğiniz üreticiye iletilir" yazar. Üç düğme renksiz; seçilen açık zemine döner.
- **Gönderildikten sonra:** ne gönderildiği (termin ve istenen tarihten sonraysa bu, not, önerilen üretici ve onay durumu) ve "Yanıtı geri al". Talep iletildiyse geri almanın iletimi geri almadığı yazar.
- **Beyan:** yöntem, malzemeler, makine, çalışan, belgeler, ürün örnekleri, bulunduğu yer; her satır "beyan" işaretli, salt okunur.
- **Hafıza:** bu üreticinin hafıza kaydı varsa üretici dilindeki uyarı satırı ve "Bu satırı yalnız siz ve alıcı görürsünüz. Eşleştirmeyi etkilemez."
- **Kör değerlendirme:** alıcı bu üreticiyle oturum açtıysa (üreticiler adımında seçti ya da oturum kaydı var) "Değerlendirmeye başla" / "sürdür"; açmadıysa bunu söyler, bağlantı yok. Bitirdiyse: alıcı da bitirdiyse "Sonuçları gör" (`gri-bolge.html?sahne#2`), bitirmediyse "sonuçlar iki taraf da bitirince açılır".
- Kayıt yoksa (talep gönderilmemiş) "Size gelmiş bir talep yok" ve alıcı görünümüne bağlantı.

## İki taraf nasıl bağlanıyor
- **Yanıtlar (`AKIS.yanitDurumu`):** bir üreticinin `ortak.uretici.yanitlar` içinde bu gönderime ait yanıtı varsa o geçer ve hemen görünür; yoksa senaryo, eski zamanlamasıyla. Gerçek teklifte termin satırda yazar ("Teklif verdi, termin 10.03.2027"); not ve "Üretici görünümünde verildi / Önceden yazılmış örnek yanıt" ayrıntıda.
- **Yönlendirme:** "onerdi" yanıtı (gerçek ya da senaryo) listede önerilen üretici için ayrı bir satır açar: kesik halkalı işaret, "U-09 önerdi; talep henüz iletilmedi", önerenin notu ve "Talebi ilet". Onaylanınca `gonderim.iletilen`e yazılır; satır "U-09 yönlendirdi" etiketiyle yanıt beklemeye geçer. İletilen üreticinin yanıtı: biri üretici görünümünde o üretici olarak yanıt verdiyse o, yoksa onaydan 1,4 sn sonra senaryo teklifi. Talebi zaten almış bir üreticiye öneri satırı açılmaz.
- **Şema:** aynı durumlar. Teklif dolu nokta, yer yok soluk halka, bekleyen beyaz halka, onay bekleyen öneri kesik halka; önerenden önerilene noktalı çizgi, onay beklerken soluk, iletildikten sonra tam.
- **Canlı:** `ureticiler.html` `ortak.uretici.yanitlar` ve `ortak.akis.gonderim` değişince; `uretici.html` herhangi bir `ortak.` anahtarı değişince yenilenir. Üretici ekranında yanıt formu yalnız yanıtın durumu değişince yeniden çizilir; yazılmakta olan not silinmesin diye. Değişen yanıtlar `aria-live` ile okunur.
- **Kör kararlar (`AKIS.ureticiKararDurumu`):**
  - `ornek`: oturumdaki üreticinin tam kaydı yok → her yerde eskisi gibi örnek veri.
  - `bekliyor`: üretici bitirdi, alıcı (bu cihazın 12 kararı) bitirmedi → üreticinin kararı hiçbir hesapta kullanılmaz ve alıcıya gösterilmez. Akıştaki sahne 1. durumda kilitli (2 ve 3 kapalı, "Değerlendirmeyi bitir"), uzlaşma açılmaz, protokolün üstünde (kâğıdın dışında) "belgede üreticinin kararları örnek veridir" notu.
  - `gercek`: iki taraf da bitirdi → `ORTAK.tur(1)` üreticinin gerçek kararlarını kullanır: sahnenin 2. durumu, uzlaşma kümesi ve ekranı, protokolün iki hesabı (Rev. A özeti ve uzlaşmadan hesap). Tutarsız üreticide çizgi çizilmez, gri bölge hesaplanmaz, sahne dipnotu ("Üretici: N-03 için geçmez, daha ağır N-04 için geçer demiş.") ve protokol notu bunu söyler; uzlaşma "sınır yok" yoluna geçer.
  - Kayıt, oturumdaki üreticiye ait değilse (`uretici` alanı farklıysa) kullanılmaz.
  - İkinci tur (sahnenin 3. durumu, uzlaşma ekranı olmayan protokol) iki taraf için de örnek veri olarak kaldı; gerçek ikinci tur yok.
- **Gizlilik:** üretici kipi alıcının kararını hiçbir yerde göstermez. Bitişte alıcı bitirmediyse sonuç bağlantısı yoktur; alıcı başka sekmede bitirince bağlantı canlı açılır. Alıcı tarafında oturum ekranı üreticinin ilerlemesini yalnız sayı olarak gösterir ("6 / 12"). Sahnenin 1. durumunda üretici satırı, kayıt varsa onun ilerlemesini gizli işaretlerle gösterir; etikette üretici kimliği yazar. Kayıt yarımken alıcı sonuçları açarsa 2. durumda "Üretici henüz bitirmedi (6 / 12); üretici satırı şimdilik örnek veri." yazar.

## Görünüm anahtarı
- Akış sayfalarının süreç çizgisinde en sağda: "Alıcı görünümü" (şimdiki; kalın, altı çizili düz yazı) ve "Üretici görünümü" (bağlantı → `uretici.html`). Üretici sayfalarında tersi; alıcı görünümü bağlantısı `ureticiler.html`e gider. Üretici çizgisi: Giriş, üretici kimliği, "1 Gelen talep", "2 Değerlendirme" (oturum yoksa bağlantısız).
- Renk yok; yalnız yazı ve altı çizgisi.
- `index.html`: "Talep oluştur"un yanında "Üretici olarak gir".
- Süreç çizgisi artık satır kırabiliyor (`flex-wrap`): adımlar kendi genişliğinde kalır, sığmayan anahtar alt satıra iner; telefonda ve 720 px altında hep kendi satırında. Sahne akış kipinde tuvalin üst payı artık sabit 57 px değil, çizginin ölçülen yüksekliği (yazı tipi yüklenince de yeniden ölçülür).
- Sahne kipinde (`?sahne`) ve jüri kipinde görünüm anahtarı yok: sahne iki tarafın ortak ekranı, jüri telefonu zaten "Alıcı olarak karar verin" diyor.

## Verdiğim kararlar (sahibinin bilmesi gerekenler)
1. **Senaryodaki yönlendirme de onay istiyor.** Eskiden senaryodaki önerilen üretici listeye kendiliğinden ekleniyordu. Üretici ekranı "yalnız alıcı onaylarsa iletilir" dediği için iki yol aynı kurala bağlandı: her öneri "Talebi ilet" bekler. Gönderimde senaryonun kendiliğinden yönlendirme olayı artık yazılmıyor (`AKIS.senaryo` aynen duruyor, olay `ureticiler.html` içinde süzülüyor).
2. **Alıcı bitirmeden gerçek üretici kararı kullanılmaz** (yukarıda `bekliyor`). Akış sayfaları kilitlenir; sahne kipi kilitlenmez ama o durumda örnek veriyi gösterir. Sahne kipinin bağlantısını bilen biri yine de örnek veriyi görür; gerçek kararı göremez.
3. **Kayıt yarımken örnek veriye dönülür**, istendiği gibi; yalnız bunun söylendiği yerler eklendi (alıcı bitişi, sahne 2. durum alt başlığı, oturum ekranı).
4. **Yanıtlar gönderime bağlı.** Gönderim geri alınır ya da talebin yöntem/malzeme/yeri değişirse eski gerçek yanıtlar kendiliğinden geçersiz olur; bir sonraki yazımda atılır.
5. **İletim geri alınmaz.** Önerici yanıtını geri alsa da alıcının onayladığı iletim kalır; listede "U-xx yönlendirdi" etiketi durur.
6. **Üretici kimliği tarayıcı başına tek** (`ortak.uretici.kim`). Aynı tarayıcıda iki üretici sekmesi açılırsa ikisi de son seçilene geçer.
7. **Hafıza satırı** alıcının tek olduğu varsayımıyla üretici kimliğine göre okunur (akıştaki hafıza zaten böyle saklanıyor).
8. Talep değişince `ortak.uretici.kararlar` silinmiyor; alıcının `ortak.kararlar`ı da silinmediği için öyle bırakıldı. Kayıt yalnız oturumdaki üreticiyle eşleşirse kullanılır.

## Nasıl doğrulandı
- `node --check`: `veri.js`, `karekod.js` ve on sayfanın satır içi betikleri.
- **Mantık (node, sahte `localStorage`), 52 denetim:** senaryo + gerçek yanıt birleşimi (gerçek yanıt hemen ve senaryonun yerine; diğerleri zamanında), öneri satırı, onay, ikinci onayın reddi, iletilenin senaryo yanıtının 1,4 sn sonra gelmesi, iletilenin gerçek yanıtı, geri alma, talebi almış üreticiye önerinin satır açmaması, bozuk/geçersiz kayıtlar (geçersiz tarih, eksik öneri, kendini önerme, bozuk JSON, başka gönderimin yanıtı, tekrarlanan iletim); üretici kayıtlarında oturum eşleşmesi, `ornek/bekliyor/gercek`, gerçek kararlarla sınır, gri bölge, uzlaşma kümesi ve protokol (iki yol), tutarsız üretici (çizgi ve gri bölge yok, protokol notu), yarım kayıt, başka üreticinin kaydı; gerçek üretici kararıyla alıcının 3¹² = 531.441 karar birleşiminin hepsinde uzlaşma kümesi hatasız ve hepsinde gerçek kararla hesaplandı; "Baştan başla"nın üç yeni anahtarı silip başkasına dokunmaması; görünüm anahtarı ve üretici çizgisinin bağlantıları.
- **Sahte DOM (jsdom 29, bu makinede başka bir aracın içinde kurulu; projeye eklenmedi), 122 denetim.** İki sekme aynı anda açık tutuldu; birinde değişen anahtarlar öbürüne kopyalanıp tarayıcıdaki gibi `StorageEvent` gönderildi. Yürünen yol: boş depoyla üretici ekranı; alıcı gönderir → üretici U-09 teklif verir (boş termin hatası, not kırpma, odak) → alıcı listesi, duyuru, şema ve ayrıntı canlı değişir → üretici geri alır → alıcıda senaryoya döner → üretici U-12'yi notla önerir → alıcıda öneri satırı, kesik halka, soluk çizgi, özet → alıcı "Talebi ilet" → U-12 "U-09 yönlendirdi" ile bekliyor, üretici ekranında onay canlı → üretici U-12 olarak "sizi önerdi" bilgisini ve notu görür, teklif verir → alıcıda gerçek teklif; senaryodaki U-01 → U-03 önerisinin de onay beklediği, onaydan 1,4 sn sonra teklif geldiği; alıcı U-09 ile oturum açar → üretici ekranında "Değerlendirmeye başla" canlı belirir; hafıza satırı; üretici kipinde soru metni, yarıda bırakıp sürdürme, alıcının anahtarına dokunmama; oturumda ilerleme sayısı; alıcı bitirmeden sahnenin kilidi (düğme, ok ve sayı tuşları), uzlaşma kilidi, protokol notu, sahne kipinin örnek veri göstermesi; alıcı bitirince üretici bitişinde "Sonuçları gör"ün canlı açılması; sahnede gerçek üretici satırı, çizgi konumu (813 px), gri bölge N-05…N-06; üretici başka sekmede tutarsız karar verince sahnenin canlı olarak çizgisiz ve gri bölgesiz kalması, dipnot; uzlaşma ve protokolün gerçek kararları kullanması; giriş bağlantısı ve "Baştan başla"; boş depoyla on üç sayfa/kip açılışı (görünen HTML'de `undefined`, `NaN` yok). Ayrıca önceki akış sınaması (`akis-test/sayfalar.js`) yeniden koşuldu: 7 beklentisi tutmuyor, hepsi eski veriye (U-10'un ABS'siz olduğu 7 üreticilik 250 km listesi, U-09 → U-10 yönlendirmesi) ya da yönlendirmenin artık onay istemesine bağlı; bu işe başlamadan önce de U-10 veri değişikliği yüzünden aynı listeler düşüyordu. Geri kalan bütün denetimleri (değerlendirme, sahne, uzlaşma, protokol, hafıza, süreç çizgisi) geçti.
- Test dosyaları proje dışında: `/private/tmp/claude-501/s/434249032167/scratchpad/uretici-test/` (`mantik.js`, `sayfalar.js`).

## Doğrulanmayanlar
- **Hiçbir sayfa tarayıcıda açılmadı;** önizleme ya da tarayıcı aracı kullanılmadı, resim olarak da bakılmadı. Özellikle görülmesi gerekenler: üretici ekranının yerleşimi (iki sütun, 1000 ve 700 px kırılmaları), üç yanıt düğmesinin yüksekliği, tanıdık listesinin uzunluğu (13 satır), `:has()` ile seçili satır görünümü, tarih alanının koyu temada görünüşü.
- **Süreç çizgisinin satır kırması** genişlik tahminine dayanıyor: adımların tamamı yaklaşık 980 px, görünüm anahtarı yaklaşık 270 px. Buna göre 1440 px'lik ekranda "Uzlaşmaya geç" gibi bir ileri düğmesi varsa anahtar ikinci satıra iner. Ölçülmedi. Sahnede çizgi yüksekliğinin ölçülüp tuvalin buna göre ölçeklendiği yalnız kodda var; sahte DOM yerleşim hesaplamaz.
- Telefonda (430 px) üretici değerlendirmesinin üst çizgisinin üç satıra düşüp düşmediği ölçülmedi; 480 px altında "Giriş" gizleniyor.
- Gerçek iki sekmede `storage` olayı denenmedi; sahte DOM'da olay elle gönderildi (tarayıcı aynı sekmeye olay göndermez, başka sekmeye gönderir; kod buna göre yazıldı).
- Ekran okuyucu, gerçek klavye gezinmesi ve `prefers-reduced-motion` gerçek tarayıcıda denenmedi. Yeni bir hareket eklenmedi.

# Ortak sürüm: tek akış

Üç durağan ekran, baştan sona yürünebilen tek bir akışa bağlandı. Arka uç yok; durum bu tarayıcının `localStorage`'ında. Bütün veri örnek ve öyle yazıyor. Akış ekranları sahneyle aynı grafit kabinde (Archivo + Newsreader), protokol kâğıt. Renk yalnız üç karar anlamında.

Sayfalar bir statik sunucudan açılmalı (üretici verisi `fetch` ile okunuyor). Örnek: `app/` klasöründe `python3 -m http.server 8000`, sonra `http://localhost:8000/ortak/`.

## Akış

| Adım | Sayfa | Ne yapar |
|---|---|---|
| — | `index.html` | Tek cümle, tek eylem: "Talep oluştur". Küçük bağlantılar: "Sahne kipi" (`gri-bolge.html?sahne`), "Baştan başla" (yalnız `ortak.` önekli anahtarları siler; satır içinde onay ister). Kayıt varsa "Kaldığınız yerden sürdürün" bağlantısı. |
| 1 | `talep.html` | Üç adımlık kısa föy: parça (ürün, yöntem, malzeme), adet ve tarih, teslim yeri. Örnekle dolu, değiştirilebilir. Yöntem, malzeme ya da yer değişirse eski gönderim ve seçim silinir. |
| 2 | `ureticiler.html` | `../veri/ureticiler.json` okunur. Yöntem ve malzemeyle süzülür, teslim yerine büyük daire uzaklığı ve yön hesaplanır, üst sınır 25/50/100/250 km ya da sınırsız. Solda mesafe şeması, sağda liste; üzerine gelme, odak ve seçim ikisinde birden vurgulanır. "Talebi gönder" ile yanıtlar birkaç saniyede gelir (üretici görünümünde verilmiş yanıt varsa o, hemen). Yönlendirme önerisi "Talebi ilet" ile onaylanır. Teklif veren satırda "Bu üreticiyle oturum aç". |
| 3 | `oturum.html` | Taraflar, 12 numunelik set (üreticinin en benzer geçmiş işi), değerlendirme koşulları, gerçek karekod, "Değerlendirmeye başla". Bu üreticiyle önceki işin hafıza kaydı varsa uyarı satırı burada görünür. |
| 4 | `degerlendirme.html` | Akış kipi (parametresiz): 12 numunenin hepsi; bitişte "Sonuçları gör" → `gri-bolge.html#2`, ayrıca "Kararları silip yeniden değerlendir". Jüri kipi (`?juri`, karekodun adresi): eskisi gibi 6 numune, süreç çizgisi yok, bitişte sonuç gösterilmez. Üretici kipi (`?rol=uretici`): bkz. "Üretici tarafı". |
| 5 | `gri-bolge.html` | Akış kipi: üstte süreç çizgisi, tuval kalan alana ölçeklenir; 2. ve 3. durumda "Uzlaşmaya geç". Sahne kipi (`?sahne`): eskisi gibi yalnız tuval. Karekod yer tutucusu gerçek karekodla değişti (jüri adresi). |
| 6 | `uzlasma.html` | Gri bölgedeki numuneler tek tek: büyük görsel, kusur künyesi, üreticinin kararı, alıcı çoğunluğu ve sayıları, bu cihazın kararı. Ortak karar GEÇER / AÇIK BIRAK / GEÇMEZ; GEÇER'e isteğe bağlı koşul: "yalnız C bölgesinde" (C dışı numunede), "logo çevresi hariç" (A'da), "en fazla 2 adet", "tek kusur varsa". Protokole girecek madde canlı gösterilir. Son numuneden sonra doğrudan protokole gider. |
| 7 | `protokol.html` | Ortak karar varsa referanslar, koşullar, açık uyuşmazlıklar ve revizyon B onlardan hesaplanır; yoksa önceki hesap (örnek verinin 2. turu). Antetteki üretici, ürün ve malzeme akıştan. Üstte süreç çizgisi ve "Teslimat sonrası kayıt" (baskıda yok). |
| 8 | `hafiza.html` | Sipariş için tek sonuç: kabul / kısmi ret / ret; retlerde kusur türü ve bölge (bölge kesit çiziminde gösterilir). Üretici kimliğine göre saklanır. Sonraki siparişte iki tarafın göreceği satır önizlenir; sayfada "yalnız iki tarafa görünür, eşleştirmeyi etkilemez" yazar. |

Neden uzlaşmadan sonra sahnenin 3. durumu değil de protokol: 3. durum örnek verinin ikinci turunu gösteriyor, kullanıcının uzlaşma kararlarından türemiyor. Oraya gitmek az önce verilen kararlarla ilgisiz bir sonuç gösterirdi. 3. durum sahne kipinde sunum için duruyor.

Ortak karar düğmelerinin sırası telefondakiyle aynı (yeşil solda, sarı ortada, kırmızı sağda; klavyede 1/2/3). "Açık bırak" sarı eşkenar dörtgenle gösteriliyor: anlamı "henüz karar yok", yani kararsız ailesi. Bu, üç anlam rengi kuralının bir yorumu; ayrı bir renk eklenmedi.

### Süreç çizgisi
Her akış sayfasının üstünde: Talep, Üreticiler, Oturum, Değerlendirme, Gri bölge, Uzlaşma, Protokol, Hafıza. Tamamlanan adımın numarası dolu kare, şimdiki adımın altı çizili, sonrakiler soluk. Bütün adımlar bağlantıdır (her sayfa eksik durumda örnek değerlerle açılır). 1180 px altında ve telefonda yalnız önceki ve şimdiki adım ile "4 / 8" kalır. Tamamlanma ölçütleri `AKIS.tamamlananlar()` içinde. En sağda görünüm anahtarı ("Alıcı görünümü / Üretici görünümü"); sığmazsa çizgi iki satıra iner (bkz. "Üretici tarafı").

### Sırasız giriş
Her sayfa önceki durum olmadan açılabilir. Talep yoksa örnek talep; seçilen üretici yoksa örnek talebin senaryosunda teklif veren ilk (en yakın) üretici kullanılır (bugünkü veride U-09; U-10'un ABS beyanı eklenmeden önce U-07'ydi). Bu varsayılan seçim `varsayilan: true` ile yazılır ve "Üreticiler" adımını tamamlanmış saymaz. Uzlaşma kaydı yoksa protokol önceki hesaba döner.

### localStorage anahtarları
| Anahtar | İçerik |
|---|---|
| `ortak.kararlar` | Bu cihazın kör kararları `{ "N-01": "gecer" … }` (eski anahtar; jüri ve akış kipi aynı anahtarı kullanır) |
| `ortak.akis.talep` | `{ urun, yontem, malzeme, adet, teslimTarihi, teslimYeri: { il, ilce, enlem, boylam }, maxKm?, gonderen?, ek? }`. Son üçü portal işiyle geldi, eski kayıtlarda yoksa varsayılan: `maxKm` 250, `gonderen` `{ rol: "alici" }` ya da `{ rol: "uretici", id, ad }`, `ek` `{ ad, tur: gorsel/belge, boyut }` ya da yok (dosyanın kendisi saklanmaz) |
| `ortak.akis.gonderim` | `{ maxKm, alicilar: [id], olaylar: [{ id, durum, oneri?, ms }], iletilen: [{ id, yonlendiren, ms }], reddedilen?: [id], baslangic }`. `reddedilen`: alıcının "İletme" dediği öneriler (yeni). `iletilen`: alıcının "Talebi ilet" ile onayladığı yönlendirmeler; `ms` gönderimden sonraki onay anı. Eski kayıtlardaki `yonlendiren` alanlı olaylar artık kullanılmaz. |
| `ortak.akis.secilen` | Oturum açılan üreticinin kısa kaydı `{ id, ad, il, ilce, km, malzemeler, urunOrnekleri, yonlendiren, varsayilan? }` |
| `ortak.akis.oturum` | `{ tarih, uretici }`, "Değerlendirmeye başla" ile yazılır |
| `ortak.akis.gorulen` | Görülen adımlar: `gri-bolge`, `protokol` |
| `ortak.akis.uzlasma` | `{ kume: [kod], kararlar: { kod: { karar: gecer/gecmez/acik, kosullar: [id] } }, tarih, tamam }` |
| `ortak.akis.hafiza` | `{ "U-02": [ { tarih, sonuc: kabul/kismi/ret, tur?, bolge?, siparis } ] }` |
| `ortak.uretici.kim` | Üretici görünümünde hangi üretici olarak bakıldığı, ör. `"U-09"` |
| `ortak.uretici.yanitlar` | Üreticilerin gerçek yanıtları `{ "U-09": { durum: teklif/yer-yok/onerdi, termin?, not?, oneri?, gonderim, zaman } }`. `gonderim` yanıtın verildiği gönderimin `baslangic` değeri; başka gönderime ait yanıt geçersizdir |
| `ortak.uretici.kararlar` | Üreticinin kör kararları `{ uretici: "U-09", kararlar: { "N-01": "gecer" … } }` |
| `ortak.uretici.ornekYanitlar` | (yeni) Gelen kutusundaki örnek taleplere verilen alıştırma yanıtları `{ "U-09\|ornek-1": { durum, termin?, not?, oneri?, zaman } }`. Canlı yanıtlara ve alıcı ekranına karışmaz |

Okurken her kayıt doğrulanır; bozuk ya da eksik kayıt yok sayılır ve örnek değerlere dönülür. Başka bir üreticiyle oturum açılınca o oturuma ait olmayan `oturum`, `uzlasma`, `gorulen`, `ortak.kararlar` ve başka üreticiye ait `ortak.uretici.kararlar` silinir. "Baştan başla" `ortak.` önekli her şeyi, yani üç yeni anahtarı da siler.

### Önceden yazılmış (kurgusal) olanlar
- **Üreticiler** `veri/ureticiler.json` içinde kurgusal; sayfa bunu dosyanın `not` alanıyla yazıyor. Her üretici bilgisi "üreticinin beyanı; doğrulanmadı" diye etiketli. Puan, sıralama, eşleşme yüzdesi yok.
- **Yanıtlar** (`AKIS.senaryo`) gerçek değil; üretici görünümünde yanıt verilmiş üretici için o yanıt geçer (bkz. "Üretici tarafı"). Üretici kimliğinden türeyen sabit bir sayıyla teklif ya da "yerim yok"; en az bir teklif ve (üç ve daha çok alıcıda) en az bir "yer yok". Yanıtlar 0,9 sn'den başlayıp 0,7 sn arayla gelir; sayfa yenilense de başlangıç zamanından sürer.
- **Yönlendirme:** alıcılardan biri "Yerim yok" der ve veride `yonlendiren` alanı kendisini gösteren üreticiyi önerir. Öneri listede onay bekleyen satır olarak görünür; alıcı "Talebi ilet" derse önerilen "U-xx yönlendirdi" ile eklenir, onaydan 1,4 sn sonra teklif verir, şemada ikisi arasında noktalı çizgi çizilir (onay beklerken soluk). Kural: malzemeyi beyan eden aday varsa o seçilir, yoksa yöntemi tutan en yakın aday. **Veriyle ilgili not:** `veri/ureticiler.json` sonradan değiştirildi; U-10 artık ABS beyan ediyor. Bu yüzden U-10 doğrudan alıcı oldu ve örnek talepteki (250 km) senaryo yönlendirmesi artık U-01 → U-03 (U-03 ABS beyan etmiyor; listede "ABS beyanı yok" yazıyor). 250 km'de alıcılar U-09, U-10, U-01, U-07, U-02, U-20, U-19, U-14; senaryo yanıtları: teklif U-09, U-07, U-02, U-20; yer yok U-10, U-19, U-14; U-01 "yerim yok, U-03'ü önerdi". Bu iş sırasında veri dosyası değiştirilmedi.
- **Teslim yeri konumu:** Bursa, Nilüfer için yaklaşık ilçe merkezi (40,2135 K, 28,98 D) elle yazıldı. Diğer seçenekler veri dosyasındaki ilçelerden, o ilçedeki örnek üreticilerin ortalama konumuyla türetiliyor.
- **Numune seti** her üretici için aynı 12 örnek numune; "en benzer geçmiş iş" adı üreticinin beyan ettiği ilk ürün örneği.
- **Alıcı adı** "Örnek Alıcı A.Ş.", değerlendirme koşulları ve belge no örnek.

### Mesafe şeması
Harita karosu ya da harita kütüphanesi yok. Kutupsal çizim: teslim yeri ortada, kuzey yukarıda, halkalar 25 / 50 / 100 / 250 km. Ölçek 250 km'ye kadar karekök (yarıçap ∝ √uzaklık); doğrusal ölçekte Bursa'daki üreticiler merkezde üst üste biniyordu. Halkalar bu yüzden eşit aralıklı değil; şema altındaki açıklama bunu söylüyor. Seçilen üst sınır kesik ve kalın halka; süzgeç dışında kalanlar soluk, etiketsiz noktalar. 250 km ötesindekiler gerçek yönlerinde ince bir dış banda konur, uzaklıkları etiketlerinde yazılır, etiketleri içe doğru. Etiketler dışa doğru yazılır, çakışan etiket 12 birim adımlarla dışa itilir. Yön harfleri K, D, G, B. Yanıt durumu biçimle: teklif dolu daire, "yer yok" soluk halka, bekleyen beyaz halka.

Uzaklık: haversine, Yer yarıçapı 6371 km. Yön: ilk kerteriz, kuzeyden saat yönünde.

### Karekod
`karekod.js` bu iş için yazıldı (dış kütüphane yok, lisans sorunu yok). Bayt kipi (UTF-8), sürüm 1–10, düzey L/M/Q/H, sekiz maske ve ceza puanıyla maske seçimi. Kodladığı adres `new URL("degerlendirme.html?juri", location.href)`, yani o anki sunucudaki tam adres. Oturum ekranında 200 px, sahnede 112 px; açık zemin ve 4 modül sessiz bölge dahil. Adres `localhost` ise oturum ekranı "telefonla okutmak için ağdaki adresle açın" notunu gösterir.

### Protokol ortak kararlardan nasıl hesaplanıyor (`ORTAK.protokolHesaplaUzlasma`)
- Temel tur: sahnenin 2. durumu, yani ilk değerlendirme ve bu cihazın kararları. Gri bölge oradan çıktı.
- Uzlaşılan karar: gri bölgedeki numunede ortak karar (karar verilmemişse "açık"); dışındakilerde üretici ile alıcı çoğunluğunun açıkça aynı kararı verdiği numuneler.
- GEÇER sınırı: uzlaşılan geçerlerin en ağır üçü. GEÇMEZ sınırı: geçmezlerin en hafif üçü. Açık kalanlar U1, U2… olarak uyuşmazlık tablosuna girer ("Uzlaşmada açık bırakıldı" ya da "görüşülmedi").
- Uzlaşılan kararlar şiddet sırasıyla çelişirse (ör. N-07 geçmez, daha ağır N-08 geçer) belge "tek bir sınır çıkmıyor" der, grup başlıkları "GEÇER örnekleri / GEÇMEZ örnekleri" olur ve "ve daha hafifleri" denmez. Yapay sınır yok kuralı burada da geçerli.
- Koşullar: `VERI.protokol.kosullar` maddelerine, her dayanak numune için söyledikleri karar eklendi (`karar` alanı). Ortak karar bu kararla aynıysa ve koşul eklenmemişse madde kalır; değilse madde düşer, yerine ortak karardan üretilen madde gelir (ör. "C bölgesinde 4,0 mm'ye kadar çizik geçer; parça başına en fazla 2 adet."). Üretilen maddelerin atıf sütununda "uzlaşma" yazar.
- Revizyon A ilk değerlendirmenin özeti, B uzlaşmanın özeti ve tarihi ("Uzlaşma, 4 numune görüşüldü: geçer N-05; geçmez N-07, N-08; açık N-06."). Ortak kararı olmayan durumda eski hesap aynen çalışır.

## Dosyalar
- `index.html`: ürünün girişi (eski üç ekran listesi kaldırıldı).
- `talep.html`, `ureticiler.html`, `oturum.html`, `uzlasma.html`, `hafiza.html`: yeni akış ekranları.
- `degerlendirme.html`: kör değerlendirme, telefon; akış ve jüri kipi.
- `gri-bolge.html`: sahne ekranı. 1920×1080 tuval, pencereye orantılı ölçeklenir; akış ve sahne kipi.
- `protokol.html`: kalite protokolü, iki sayfa A4.
- `stil.css`: bütün ekranların ortak stili.
- `veri.js`: örnek veri, ortak hesaplar, protokol hesabı (iki yol), yer tutucu çizimi, parça kesiti, kâğıt simgeleri ve `AKIS` (durum, coğrafya, senaryo, uzlaşma, hafıza, süreç çizgisi).
- `karekod.js`: karekod üreticisi.

`tasarim-a/` ve `tasarim-b/` değiştirilmedi. `veri/ureticiler.json` akış işinde değiştirilmedi; sonradan U-10'a ABS eklendi (üretici tarafı işinde değil).

## Akışta nasıl doğrulandı
- `node --check`: `veri.js`, `karekod.js` ve dokuz sayfanın satır içi betikleri.
- **Karekod:**
  - Reed–Solomon kalanı ISO/IEC 18004 ekindeki örnekle (1-M, "01234567") karşılaştırıldı: `a5 24 d4 c1 ed 36 c7 87 2c 55`, birebir aynı.
  - 25 karekod (sürüm 1–10, dört düzey, Türkçe karakterli metin dahil) resme çevrilip OpenCV 4.8 ile çözüldü. 24'ü ilk denemede doğru çözüldü. Sürüm 10-Q bu boyutta standart çözücüde boş döndü; aynı resim 0,5 ve 0,75 ölçekte ve OpenCV'nin ikinci çözücüsüyle (`QRCodeDetectorAruco`) doğru çözüldü. Bunu çözücünün ölçek hassasiyeti olarak yorumluyorum, kesin değil. Sayfalarda kullanılan adresler sürüm 4–6'da kalıyor.
  - Oturum sayfasının ürettiği SVG (sahte DOM'da, adres `http://localhost:8000/ortak/…`) macOS Quick Look ile resme çevrildi ve iki OpenCV çözücüsüyle `http://localhost:8000/ortak/degerlendirme.html?juri` olarak çözüldü.
  - macOS Vision ile çözme denendi; bu makinede Swift derleyicisi SDK uyumsuzluğundan çalışmadı.
- **Coğrafya:** İstanbul–Ankara 349,4 km (beklenen yaklaşık 350); dört ana yön 0/90/180/270°. Örnek talepte 250 km içinde U-09, U-01, U-07, U-02, U-20, U-19, U-14; 100 km'de ilk dördü; sınırsızda 10 üretici.
- **Senaryo** (U-10'un ABS beyanından önceki veriyle): 250 km'de U-09 "Yerim yok, U-10'u önerdi", teklif U-07, U-02, U-20 ve U-10, yer yok U-01, U-19, U-14. Bütün üst sınırlarda en az bir teklif çıktığı görüldü. Bugünkü veriyle sonuç yukarıda, "Yönlendirme" maddesinde.
- **Mantık (node):** uzlaşma kümesi; dört ortak karar birleşimi (çelişkili, tutarlı, koşullu, yarım) için protokol referansları, koşullar, düşen maddeler, revizyon metinleri; uygun olmayan koşulun süzülmesi; bozuk `localStorage` kayıtları (talep, uzlaşma, seçilen, hafıza); "Baştan başla"nın yalnız `ortak.` anahtarlarını silmesi; bu cihazın 12 numuneye verebileceği 3¹² = 531.441 karar birleşiminin hepsinde uzlaşma kümesi hesaplandı (yalnız iki sonuç çıkıyor: N-05…N-08 ya da N-07…N-08; hiçbirinde hata yok).
- **Sayfalar sahte DOM'da (jsdom 29, bu makinede başka bir aracın içinde kurulu olan; projeye eklenmedi) baştan sona yürütüldü,** sayfalar arasında `localStorage` taşınarak: talep doğrulaması ve kaydı; üreticilerde süzgeç, şema–liste vurgusu, şemadan seçim, gönderim, gerçek zamanla 5,5 sn bekleyip yanıtlar, yönlendirme çizgisi, oturum açma, sayfa yeniden açılınca yanıtların korunması; oturumda üretici, 12 numune, karekod adresi, localhost notu; değerlendirmede jüri kipi (6 numune, sonuç yok) ve akış kipi (12, "Sonuçları gör"); sahnede akış ve sahne kipi, "Uzlaşmaya geç"in 1. durumda gizlenmesi; uzlaşmada karar, koşul, son numuneden protokole; protokolde ortak kararların yansıması; hafızada eksik alan uyarısı, kayıt, uyarı satırı ve sonraki oturumda görünmesi; boş depoyla dokuz sayfanın her birinin açılması (görünen HTML'de `undefined` ya da `NaN` yok). 64 denetim geçti.
- **Mesafe şeması** üç durumda (250 km yanıtlar gelmiş, 50 km, sınırsız) SVG olarak dışa aktarılıp Quick Look ile resme çevrilip bakıldı. Buna göre dış banttaki etiketler içe alındı, halka yazıları halkanın üstüne oturtuldu, bant inceltildi.
- Test dosyaları proje dışında: `/private/tmp/claude-501/s/434249032167/scratchpad/akis-test/`.

## Akışta doğrulanmayanlar
- **Yeni ekranlar hiçbir tarayıcıda açılmadı.** Yerleşim, taşma, yazı tiplerinin gerçek genişliği, `:has()` ile seçili radyo görünümü, tarih alanının koyu temada görünüşü, odak halkaları görülmedi. Mesafe şeması dışındaki ekranlara hiç resim olarak bakılmadı.
- Sahte DOM yerleşim hesaplamaz: sahnenin süreç çizgisiyle birlikte ölçeklenmesi, telefon genişliğinde dar süreç çizgisinin sığması (yaklaşık 360 px tahmin), uzlaşma görselinin yüksekliği ölçülmedi.
- Karekod gerçek bir telefonla okutulmadı. Sahnedeki 112 px karekod sürüm 4 (33 modül); 1920 px tuvalde modül başına yaklaşık 2,7 px. Projeksiyonda salonun arkasından okunup okunmadığı bilinmiyor.
- Gerçek dokunmatik ekranda, ekran okuyucuyla, klavyeyle gerçek tarayıcıda ve `prefers-reduced-motion` açıkken deneme yapılmadı.
- Protokol ortak kararlarla birden fazla açık uyuşmazlık ya da 9 madde içerirse 2. sayfanın A4'e sığıp sığmadığı ölçülmedi (sığmazsa ekranda sayfa uzar).
- Jüri kipi ve akış kipi aynı `ortak.kararlar` anahtarını kullanıyor. Aynı bilgisayarda önce jüri kipi denenirse o altı karar akışta hazır sayılır.

# Önceki iş: A ile B'nin birleşimi

Telefon ve sahne B'nin grafit "ışık kabini" üzerine kuruldu. Gri bölge A'nın teknik resim diliyle çizildi: 45° kesit taraması ve oklu ölçü çizgisi. Protokol A'nın teknik resim belgesi. Aşağıdakiler o işin notları; akışla değişenler yerinde düzeltildi.

## Nereden ne alındı

### B'den (Editoryal)
- Telefon ve sahnenin iskeleti, düzeni ve davranışı: grafit zemin, Archivo + Newsreader, katılımcı başına satırlar (K1…K8 ve "Siz"), "geçer diyen" sayımı, üç durum arasında geçiş (ok tuşları, 1/2/3 tuşları, alttaki düğmeler, adreste `#2`), `storage` olayıyla canlı güncelleme, `?sifirla`.
- Koyu ekranlarda karar biçimleri: daire geçer, eşkenar dörtgen kararsız, kare geçmez.
- Gri bölge dışındaki görsellerin kısılması (kısılma oranı değiştirildi, aşağıda).
- Tek hareket yalnız 2'den 3'e. Kısılma hareket bitince bir anda olur.
- Kör değerlendirmede görselin erişilebilir adında kusur bilgisi yok ("Numune N-04 görseli").
- Örnek veri (numuneler, iki turun kararları, jüri seti) ve `ORTAK.tur()` hesabı. Koşul metinleri B'nin verisine uyduğu için B'den alınıp genişletildi.

### A'dan (Teknik)
- Gri bölgenin çizimi: 45° kesit taraması, uzatma çizgisi gibi davranan sınır çizgileri, aralarında oklu ölçü çizgisi ve üstünde "GRİ BÖLGE  N numune". Koyu zemine uyarlandı (aşağıda).
- Protokolün tamamı: antet her sayfanın altında ve çerçeveye bitişik, revizyon tablosu sağ üstte, R1…R6 numaralı iki referans grubu, koşulların referanslara atfı, Ø64 ölçülü kesit görünüşü, değerlendirme koşulları kutusu, uyuşmazlık tablosu, onay kutuları.
- Kâğıt üstü karar simgeleri (yalnız protokolde): dolu daire geçer, üstü çizili daire geçmez, yarısı dolu daire kararsız, kesik halka bölünmüş.
- Kapağın kesit çizimi (`bolgeSemasi`): kesit yüzeyi taralı, etkin bölge kalın, harfi halkalı. Telefonda koyu zemine uyarlandı.
- Yer tutucu çizici (`yerTutucuSVG`). İki çizici aynı ızgarada resme çevrilip karşılaştırıldı. A'nınki seçildi: kusurlar ortada ve okunur duruyor, yansıma bandı, doku ve kenar kararması tutarlı. B'ninkinde bazı kusurlar köşede kalıyordu; N-11'in çapağı kadrajın kenarındaydı. B'nin "YER TUTUCU" ibare konumu (sağ üst) alındı.
- Telefonda çift dokunuş kilidi (350 ms).

## Ne değiştirildi

### Sahne
- **Görseller büyütüldü.** B'de 120×120 olan görseller 130×228 oldu, yaklaşık iki kat alan. Sütun aralığı 12'den 6 piksele indi. Satırlar sıkıştırıldı: katılımcı satırı 30'dan 24 piksele, künye 64'ten 58'e, üretici satırı 44'ten 40'a, işaretler 20'den 16 piksele. Başlık 88'den 76 piksele, karekod 128'den 112 piksele küçüldü.
- **Kısılma azaltıldı.** Gri bölge dışındaki görseller `opacity .42` yerine `.7` ile kısılıyor. Gri bölgedeki görselleri öne çıkaran şey artık yalnız parlaklık değil; çevrelerindeki tarama ve üstlerindeki ölçü çizgisi de onları ayırıyor.
- **Gri bölge, kesit gibi.** B'nin açık grafit bandı yerine `#232428` zemin üzerinde 45° tarama var. Tarama 2 px çizgi, yaklaşık 11 px aralık ve %22 açıklıkta; CSS'te SVG desen olarak tanımlı, renk geçişi kullanılmadı. Tarama görsellerin arkasında kalıyor. Görsel şeridinin üstünde, görsellerin arasındaki aralıklarda ve karar satırlarının arkasında görünüyor. Ölçü çizgisi 3 px, okları 22 px. Yazı 31–34 px, salonun arkasından okunsun diye A'dakinden (26/20 px) büyük.
- **Etiketler alta alındı.** Sınır çizgileri ölçü çizgisinin 14 px üstünden başlıyor, tablonun altına kadar iniyor ("uzatma çizgisi"). Etiketleri ("Üretici sınırı", "Alıcı sınırı") çizginin alt ucunda ve dışında duruyor. Böylece gri bölge 1 numuneye inince taşan ölçü yazısıyla çakışmıyorlar.
- **Çizgiler görsellerin üstünde.** Çizgiler görsellerin arasındaki 6 px'lik boşluğun ortasından geçiyor, görselin üstüne binmiyor.
- **Tek hareket.** 2'den 3'e geçerken iki çizgi, tarama alanı ve ölçü çizgisi birlikte kayıyor (1,6 sn). Ölçü çizgisi tarama alanının içinde olduğu için ayrı bir hareket değil.
- Tutarsızlık dipnotu artık kimin hangi numunelerde çeliştiğini söylüyor ("K6: N-03 için geçmez, daha ağır N-04 için geçer demiş."). Bu cihaz tutarsızsa "Siz: … dediniz." diye ekleniyor.
- Ekran okuyucu için durum özeti `aria-live` ile okunuyor ("İlk değerlendirme. Gri bölge 4 numune: N-05 ile N-08 arası.").
- Lejanta tarama örneği eklendi.

### Telefon
- Parça şeması B'nin küçük çizimi yerine A'nın kesit görünüşü oldu (132 px genişlik). Etkin bölge açık renkte ve kalın, harfi halkalı; diğer bölgeler soluk. Kesit yüzeyi taralı olduğu için sahnedeki gri bölgeyle aynı dili konuşuyor. Harfler küçük ekranda okunsun diye 10 birimden 12 birime büyütüldü.
- Çift dokunuş kilidi: karar verildikten sonra 350 ms boyunca yeni karar alınmaz. Sıradaki numune 240 ms'de görünür; arada kalan yaklaşık 110 ms'lik aralıkta gelen dokunuşlar bilerek yok sayılır. Hareket azaltılmışken de kilit çalışır (B'de bu durumda kilit yoktu).

### Protokol
- **Hata ve nedeni:** A'da `.sayfa` sabit `height: 297mm` taşıyordu ve içeriği sığdıran ya da sayfayı büyüten bir düzen yoktu. Hesapla tahminim, 2. sayfanın içeriğinin (koşullar ve yan kutular yaklaşık 94 mm, uyuşmazlık tablosu yaklaşık 56 mm, üç satırlık onay kutuları yaklaşık 52 mm, antet yaklaşık 33 mm) yazı tipine göre çerçevenin iç yüksekliğini (yaklaşık 277 mm) aştığı yönünde. Aynı hesapla 1. sayfa da sınırdaydı (kare referans görsellerle yaklaşık 306 mm). İçerik beyaz kâğıdın dışına taşıyor, baskıda ise kesiliyor ya da başka sayfaya kayıyordu. Bunu tarayıcıda görmedim; neden kod okunarak ve hesapla bulundu.
- **Düzeltme:**
  1. Ekranda `.sayfa` artık `min-height: 297mm`. İçerik sığmazsa kesilmez; sayfa uzar ve sorun görünür olur.
  2. Çerçeve `flex: 1 0 auto` ile sayfayı doldurur; antet yine sayfanın dibinde kalır.
  3. İçerik A4'e sığacak şekilde yeniden ölçülendirildi. Referans görseller kare yerine 4:3. Onay kutularında ad, imza ve tarih tek satırda.
  4. Baskıda sayfa tam 297 mm (`height`) ve `overflow` görünür bırakıldı; hiçbir şey gizlenmiyor.

  Tahmini doluluk 1. sayfada yaklaşık 245 / 270 mm, 2. sayfada yaklaşık 247 / 270 mm (çerçeve içi kullanılabilir yükseklik).
- **Her şey veriden hesaplanıyor** (`ORTAK.protokolHesapla()`, sahneyle aynı `ORTAK.tur()`):
  - Referanslar: ikinci turda üreticinin ve alıcı çoğunluğunun açıkça aynı kararı verdiği numuneler arasından, gri bölgenin solundaki en ağır üç numune (GEÇER sınırı) ve sağındaki en hafif üç numune (GEÇMEZ sınırı). Bugünkü veride R1 N-03, R2 N-04, R3 N-05, R4 N-07, R5 N-08, R6 N-09 çıkıyor.
  - Her referansın altında üreticinin kararı, alıcıların kaçta kaçının aynı karara vardığı ve dayandığı koşul maddesi yazıyor.
  - Açık uyuşmazlıklar gri bölgedeki numunelerden çıkıyor (U1 N-06: üretici geçer; alıcı bölünmüş, 2 geçer, 3 kararsız, 3 geçmez).
  - Koşulların sağındaki atıflar hesaplanıyor: referans olan numune R…, açık olan U…, ikisi de değilse numune kodu yazılıyor.
  - Revizyon tablosunun açıklamaları ilgili turdan üretiliyor ("Gri bölge N-05…N-08, 4 numune", "Geçer sınırı N-05, geçmez sınırı N-07; açık: N-06").
  - Tutarsız katılımcı notu hangi turlarda tutarsız olduğunu hesaplıyor.
  - Elle yazılan kısımlar yalnız `VERI.protokol` içinde: belge no, taraflar, revizyon tarihleri ve onay durumu, koşul metinleri, değerlendirme değerleri, sonraki adım cümlesi.
- Belge numarası A'dan (KP-0142, Rev. A/B), tarihler B'den.
- Protokol de Archivo ile dizildi (`font-stretch` %85). A'daki IBM Plex Sans Condensed ve Plex Mono kaldırıldı. Böylece üç ekran tek yazı ailesi kullanıyor ve yüklenen yazı tipi sayısı azaldı. Eş aralıklı rakamlar için `tabular-nums` kullanılıyor.
- Ekranda belgenin çevresi grafit (B), sayfa kâğıt beyazı.

### Veri
- Tek `veri.js`. Telefon, sahne ve protokol aynı numuneleri, aynı kararları ve aynı ikinci tur verisini okuyor.
- N-10'a `logo: true` eklendi; yer tutucu ön yüzdeki logo halkasını çiziyor.
- Çoğunluk sonucu artık "kararsız çoğunluk" ile "çoğunluk yok"u ayırıyor (`bolunmus`). İkisi de sınırı bozmaz.
- Yer tutucuda kusurlar ve bölge izleri yatayda 90…310 aralığına çekildi (logo halkası, itici pim izi). Sahnedeki dikey kırpımda (130×228) da görünüyorlar.

## Değişmeyen kurallar
- Bir tarafın kararları şiddet sırasıyla çelişirse o tarafın çizgisi çizilmez, gri bölge hesaplanmaz ve "bu kararlardan tek bir sınır çıkmıyor" notu düşer. Protokolde bu durumda referans seçilmez ve bu açıkça yazılır.
- 1. durumda (Kararlar gizli) karar değerleri, tutarsızlık notu ve sınırlar gizli. Yalnız katılımcı sayısı ve gelen karar sayısı görünür.
- Renk yalnız üç anlam için. Arayüzde renk geçişi, kart, gölge, emoji ve ikon seti yok. Yer tutucu SVG'lerin içindeki ışık geçişleri fotoğrafın yerine geçen çizimin parçası.
- `prefers-reduced-motion` açıkken hiçbir geçiş oynamaz.
- Dokunma hedefleri: telefon karar düğmeleri 76 px, sahne durum düğmeleri 52 px, akış ekranlarında düğme, bağlantı, seçim ve koşul düğmeleri en az 48 px (birincil düğme 56 px).
- Klavye:
  - Telefonda 1/2/3 karar verir; görsel odaktayken Enter/boşluk yakınlaştırır, Esc uzaklaştırır.
  - Sahnede ok tuşları ve 1/2/3 durumu değiştirir; durum düğmeleri sekmeyle gezilebilir.

## Gerçek fotoğraflara geçiş
`veri.js` başındaki `GORSEL_AYARI.gercekFotograf` değeri `true` yapılınca üç ekran da `gorseller/N-01.jpg` gibi dosyaları yükler ve "YER TUTUCU" ibaresi kalkar. Klasör ve uzantı aynı yerden değişir. Sahnede görseller dikey kırpılıyor (130×228, `object-fit: cover`, ortadan). Fotoğraflar kusur ortada kalacak şekilde çekilmeli.

## Yazı tipleri
- **Archivo** (değişken genişlik ve kalınlık): başlıklar, kodlar, düğmeler, sayılar, protokol metni.
- **Newsreader** (italik): açıklama satırları, dipnotlar.

İkisi de Google Fonts bağlantısıyla yükleniyor. Sunum günü için dosyalar yerele alınmalı (`@font-face`).

## Nasıl doğrulandı
- `node --check`: `veri.js` ve üç sayfadaki satır içi betikler sözdizimi hatası vermedi.
- `veri.js` node içinde çalıştırıldı:
  - 1. tur: üretici sınırı 8, alıcı sınırı 4, gri bölge N-05…N-08 (4 numune).
  - 2. tur: üretici 6, alıcı 5, gri bölge yalnız N-06 (1 numune).
  - K6 iki turda da tutarsız.
  - Jüri setindeki altı numuneye verilebilecek bütün karar birleşimleri (3⁶ = 729) denendi. Bu cihazın kararı hiçbir birleşimde iki sınırı değiştirmiyor.
  - Bozuk, dizi biçiminde ya da geçersiz değerli `localStorage` kaydı yok sayılıyor.
  - Üreticiye yapay bir tutarsızlık verildiğinde sınır çıkmıyor ve gri bölge `null` oluyor.
  - 12 yer tutucu, 4 kesit çizimi ve kâğıt simgeleri içinde `NaN` ya da `undefined` yok.
- Üç sayfanın betikleri küçük bir sahte DOM üzerinde node ile çalıştırıldı (test dosyaları proje dışında).
  - Sahne: üç durum, ok tuşu sınırları, 1'den 3'e atlama (hareketsiz), `#2` ile açılış, bu cihazın kararlarıyla dokuz satır ve 3. durumda "2. turda yok", `storage` olayı, düğme tıklaması. Kontrol edilenler: çizgi ve tarama konumları (2. durumda tarama 541 px'ten 544 px genişlik, 3. durumda 677 px'ten 136 px), kısılan sütunlar, dipnot ve özet metinleri, `yaklas` sınıfının yalnız 2→3'te eklenmesi.
  - Telefon: altı numunelik akış klavyeyle ve tıklamayla, `localStorage` kaydı, bitiş ekranı, yarıda kalan değerlendirmenin sürmesi, çift dokunuş kilidi, yakınlaştırma (dokunma, Enter, Esc).
  - Protokol: bütün hesaplanan metinlerin çıktısı okundu, 6 referans görsel çıktı, `undefined`/`NaN` yok.
- macOS Quick Look ile SVG'ler resme çevrilip bakıldı:
  - İki yer tutucu çizici yan yana.
  - Birleşik çizici kare ve sahnedeki dikey kırpımda.
  - Kesit çizimi koyu zeminde (A, B, C etkin) ve kâğıtta (Ø64 ölçülü).
  - Kâğıt simgeleri.
  - CSS ölçüleriyle elle çizilmiş bir sahne maketi (2. ve 3. durum). Bu maket tarayıcı yerleşimi değil, yalnız ölçülerin ve taramanın koyu zemindeki görünüşünün kaba bir sınaması. Maketle matrisin dokuz satırla y=928'de bittiği, alt bilginin üstünde yer kaldığı görüldü.

## Doğrulanmayanlar ve bilinen eksikler
- **Sayfalar hiçbir tarayıcıda açılmadı.** Bu iş sırasında tarayıcı ya da önizleme aracı kullanılmadı. Yerleşim, taşma, hizalar, yazı tiplerinin gerçek genişliği ve animasyon görülmedi. İlk açılışta özellikle bakılması gerekenler:
  - **Protokolün iki sayfası gerçekten A4'e sığıyor mu?** Düzeltme hesaba dayanıyor. Ekranda sığmazsa sayfa uzar (kesilmez). Baskıda sığmazsa içerik bir sonraki kâğıda taşar. Birden fazla açık uyuşmazlık çıkarsa 2. sayfa her biri için yaklaşık 25 mm uzar.
  - Sahnede alt bilgi ile matrisin arası: hem K6 hem bu cihaz tutarsızsa dipnot iki satıra çıkar. Hesapla 1080 px'e sığıyor, ölçülmedi.
  - Gri bölge 1 numuneye inince "GRİ BÖLGE  1 numune" yazısı ölçü çizgisinden geniş kalıyor ve iki yana taşıyor. Bilerek böyle bırakıldı; komşu sütunların üstü boş.
  - Bir sınır en uca (0 ya da 12) düşerse çizgi etiketi tuvalin ya da etiket sütununun dışına taşabilir. Örnek veride bu durum yok.
- Tarama yoğunluğunun ve %70 kısılmanın salonun arkasından gerçekten okunup okunmadığı projeksiyonda denenmedi.
- Koyu ekranlarda karar biçimleri (daire, dörtgen, kare) ile kâğıttaki simgeler (dolu, çizili, yarım daire) farklı. Bu istenen karışımın sonucu. Sahnede ve protokolde aynı karar farklı biçimde görünüyor; ikisinin de kendi lejantı var. Tek dile indirilip indirilmeyeceği ayrıca karar verilmeli.
- Koşul metinleri elle yazılıyor; yalnız atıfları hesaplanıyor. Veri değişir de N-06 açık olmaktan çıkarsa 7. madde metni eskir.
- Ortak karar yokken protokol bu cihazın kararlarını kullanmıyor (iki tur da yalnız örnek katılımcılarla hesaplanıyor). Bu cihazın kararı sınırları değiştiremediği için sonuç sahnedekiyle aynı, ama sayılar (ör. 1. turdaki katılımcı sayısı) sahnede 9, protokolde 8 olabilir.
- Gerçek dokunmatik ekranda, ekran okuyucuyla ve yazdırmada deneme yapılmadı.
- Archivo'nun `font-stretch` ve `tabular-nums` davranışı tarayıcıda görülmedi.
- Karekod artık gerçek (bkz. Karekod). Sahne yine yalnız aynı tarayıcının `localStorage` kaydını görüyor; arka uç yok, telefondaki jüri kararları sahneye ulaşmaz.
