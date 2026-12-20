# Final provası

**Canlı jüri için** Mac’te `Juri.command` dosyasını açın. Güvenilen bir Wi-Fi üzerinden 2’yi seçin ve Mac’in IP adresini kontrol edin. Açılan sekmede “Canlı jüriyi aç”a basın. Yalnız karekodu paylaşın. Önce iki telefonla oy verip sayacı doğrulayın. Prova oylarını temizlemek için Ctrl+C ile durdurup yeniden başlatın ve yeni karekodu kullanın. Ağ cihazlar arası erişime izin vermiyorsa güvenilen bir kişisel erişim noktası deneyin. Ticari akışı göstermek için “Uygulamaya dön”e basın. Aynı sunucuda kalın, IP veya port değişirse tarayıcı depolaması değişir.

Canlı sunucuda ticari ekranlar ve sunum kontrolleri yalnız sunucu bilgisayarına açıktır. Ayrı bir statik önizleme çalışıyorsa sunumdan önce kapatın veya 127.0.0.1 ile sınırlayın. Yazı tipleri paketten yüklenir.

Sonuçlar açılınca çizik boyu soldan sağa artar. Her daire bir Geçer, her baklava bir Kararsız, her kare bir Geçmez oyudur. Gri sütunda iki karşıt karar da verilmiştir. Beyaz çerçeve, Geçer ve Geçmez oranlarının birbirine en yakın olduğu örneği gösterir. Karşıt oy yoksa çerçeve gösterilmez.

**Canlı jüri olmadan** statik prova için proje kökünde çalıştırın.

```sh
python3 -m http.server 4193 --bind 127.0.0.1 --directory app
```

Yeni bir tarayıcı profilinde [girişi](http://127.0.0.1:4193/ortak/) açın. Alıcı yolunda örnek ABS kapak talebini gönderin. Yanıtlar tamamlanınca U-09 ile oturum açın. İlk dört numuneye GEÇER, kalanlara GEÇMEZ deyin. Aynı profilde üretici görünümünden U-09'u seçin. İlk altıya GEÇER, kalanlara GEÇMEZ deyin. Ortak karar vermeden durun.

Aynı profilde giriş, üretici listesi, oturum ve [sonuçları](http://127.0.0.1:4193/ortak/gri-bolge.html#2) ayrı sekmelerde hazırlayın. [Örnek sahneyi](http://127.0.0.1:4193/ortak/gri-bolge.html?sahne) ve kaydedilmiş PDF'yi yedekte tutun.

## 75 saniyelik akış

- 0–15 sn. Girişten hazırladığınız listeye geçin. Talebi ve U-09 teklifini gösterin.
- 15–25 sn. Oturumdaki 12 numuneyi gösterin. İki rolün kararlarını önceden verdiğinizi belirtin.
- 25–40 sn. Sonuçlarda N-05 ve N-06 ayrışmalarını gösterin.
- 40–55 sn. Uzlaşmaya geçin. İkisine de GEÇMEZ deyin. Sonraki düğmesiyle protokolü açın.
- 55–65 sn. İki çözüm, sıfır açık uyuşmazlık ve revizyon B'yi gösterin.
- 65–75 sn. Teslimat sonrası kayıtta Kabul'ü kaydedin. Oturum bağlantısından hafıza uyarısına dönün.

## İsteğe bağlı canlı jüri

Güvenilen Wi-Fi ağında bilgisayarın kendi IPv4 adresini kullanın. Tek cihaz provasında IP seçeneğini atlayın.

```sh
python3 -B canli/sunucu.py --ip 192.168.1.25 --ac
```

Terminaldeki özel adresi sahnede açın. Yalnız karekodu paylaşın. Okunmazsa yanındaki katılım adresini kullanın. Altı karar tamamlanınca sonuçları açın. İnternet gerekmez. Ağ kesilirse tekrar deneyin veya örnek sahnede 1, 2, 3 tuşlarını kullanın. PDF açılmazsa protokolü ekranda gösterin. Tekrar kaydetmek için yazdırma menüsünde A4 dikey ve PDF seçin, tarayıcı üst ve alt bilgilerini kapatın.

Her sunucuyu kendi terminalinde Ctrl+C ile kapatın. Jüri yeniden başladığında eski bağlantılar geçersizdir. Statik kayıtlar kalır. Yalnız prova profilinde girişte “Baştan başla” ile silmeyi onaylayın veya yeni profil açın.
