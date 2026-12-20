# READY WITH LIMITATIONS

Ana demo girişten teslimat hafızasına kadar Chrome’da çalıştı. Dış kaynaklar engelliyken kayıtlar yenilemede korundu. İki rol tamamlanmadan sonuç açılmadı. İki uyuşmazlık çözüldü ve yeniden açılan oturumda teslimat uyarısı göründü.

## Giderilen kritik sorunlar

- Süreç ve jüri düğmelerindeki okunmayan metinler, mobil protokol taşması ve baskı sayfa sonları düzeltildi.
- Depolama hatasında ilerleme ve yanıltıcı kayıt bildirimi engellendi. Talep veya üretici değişince eski sekme teslimat yazamıyor.
- Ticari Rev. A artık hazır imza ve tarih almıyor. Oturum tarihi kullanılıyor ve imza bekleniyor.

## Doğrulama

264 kontrol geçti. Mantık 82, sayfalar 127, portal 52, canlı jüri 3. Çıktılar hata satırları için incelendi. Altı eş zamanlı HTTP istemcisinde her numunede her karar için iki oy sayıldı. Tekrar, yeniden katılım ve geçersiz oturum denendi. Chrome’da bağlantı hatası sonrası aynı oy yeniden gönderildi. Karekod görüntüden çözüldü. Prova sunucusu kapatıldı.

390×844, 1366×768 ve 1920×1080 görünümleri örneklendi. İki A4 sayfasında Türkçe metin, tablolar, imza alanları ve ekrandaki 2 çözüm / 0 açık sonucu kontrol edildi.

## Sınırlar ve manuel kontrol

Statik kayıtlar tarayıcıya bağlıdır. Firmalar, fotoğraf yer tutucuları ve sahnedeki ikinci tur örnektir. Jüri yalnız güvenilen yerel ağda, geçici HTTP oturumuyla çalışır. Tarayıcı kimliği kişi doğrulaması sağlamaz. Uzun protokoller ek sayfaya taşabilir.

- [ ] Salon Wi-Fi ağında gerçek telefonlarla katılım ve yeniden bağlanma.
- [ ] Projeksiyonda karekod ve arka sıradan okunabilirlik.
- [ ] Fiziksel A4 baskıda kenar boşlukları, kontrast ve imza alanları.
- [ ] Safari, Firefox ve ekran okuyucu kontrolü.
