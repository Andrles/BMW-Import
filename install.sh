#!/bin/bash
set -euo pipefail

# Fixed version. The matching v0.7.0 GitHub Release must exist before running.
VERSION="0.7.0"
ASSET="BMW-Import-${VERSION}-Apple-Silicon.pkg"
BASE_URL="https://github.com/Andrles/BMW-Import/releases/download/v${VERSION}"

[[ "$(uname -s)" == "Darwin" ]] || { echo "Требуется macOS." >&2; exit 1; }
[[ "$(uname -m)" == "arm64" ]] || { echo "Требуется Mac с Apple Silicon. Запустите Terminal без Rosetta." >&2; exit 1; }

OS_VERSION="$(/usr/bin/sw_vers -productVersion)"
OS_MAJOR="${OS_VERSION%%.*}"
OS_REST="${OS_VERSION#*.}"
OS_MINOR="${OS_REST%%.*}"
if (( OS_MAJOR < 13 || (OS_MAJOR == 13 && OS_MINOR < 5) )); then
  echo "Требуется macOS 13.5 или новее." >&2
  exit 1
fi

WORK_DIR="$(/usr/bin/mktemp -d /tmp/bmw-import-install.XXXXXX)"
trap 'rm -rf "$WORK_DIR"' EXIT

printf 'Скачиваю BMW Import %s…\n' "$VERSION"
/usr/bin/curl --fail --location --proto '=https' --tlsv1.2 --retry 3 "${BASE_URL}/${ASSET}" -o "$WORK_DIR/$ASSET"
/usr/bin/curl --fail --location --proto '=https' --tlsv1.2 --retry 3 "${BASE_URL}/SHA256SUMS.txt" -o "$WORK_DIR/SHA256SUMS.txt"

EXPECTED_SHA="$(/usr/bin/awk -v asset="$ASSET" '$2 == asset { print $1 }' "$WORK_DIR/SHA256SUMS.txt")"
[[ "$EXPECTED_SHA" =~ ^[[:xdigit:]]{64}$ ]] || { echo "В SHA256SUMS.txt нет корректной контрольной суммы для $ASSET." >&2; exit 1; }
printf '%s  %s\n' "$EXPECTED_SHA" "$WORK_DIR/$ASSET" | /usr/bin/shasum -a 256 -c -

echo "Устанавливаю приложение в /Applications."
echo "Установщик закроет BMW Import и после успешной установки отправит распознанные старые копии в Корзину."
echo "Отчёты и настройки в Application Support сохраняются."
echo "Сборка не подписана Developer ID и не заверена Apple. Настройки безопасности не меняются."
/usr/bin/sudo /usr/sbin/installer -pkg "$WORK_DIR/$ASSET" -target /

echo "Установлено: /Applications/BMW Import.app"
