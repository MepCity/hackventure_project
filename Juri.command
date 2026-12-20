#!/bin/zsh
# Mac'te bir prova veya aynı Wi-Fi üzerinden jüri oturumu açar.
set -eu
cd "${0:A:h}"
echo "ORTAK   /   Jüri oturumu"
echo "1   Yalnızca bu bilgisayarda prova"
echo "2   Aynı güvenilir ağdaki telefonlarla canlı jüri (şifresiz yerel HTTP)"
read "kip?Seçim [1] › "
adres=127.0.0.1
if [[ "$kip" == 2 ]]; then
  kart=$(networksetup -listallhardwareports | awk '/Hardware Port: (Wi-Fi|AirPort)/ {getline; print $2; exit}' || true)
  onerilen=$(ipconfig getifaddr "${kart:-en0}" 2>/dev/null || true)
  read "ip?Bu Mac'in yerel IPv4 adresi [$onerilen] › "
  adres=${ip:-$onerilen}
  [[ -n "$adres" ]] || { echo "Yerel IPv4 bulunamadı. Wi-Fi bağlantısını kontrol edin."; exit 1; }
elif [[ -n "$kip" && "$kip" != 1 ]]; then
  echo "1 veya 2 seçin."
  exit 1
fi
echo "Pencereyi açık tutun. Oturumu kapatmak ve oyları silmek için Ctrl+C."
exec python3 -B canli/sunucu.py --ip "$adres" --ac
