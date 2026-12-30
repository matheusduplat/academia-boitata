#!/bin/bash
# Roda na hospedagem, e é a única coisa que a chave do deploy consegue executar.
# Recebe o jogo em .tar.gz pela entrada e copia para a pasta do site, passada como argumento.
# Recusa o que o servidor poderia executar, para um vazamento da chave não alcançar o resto da conta.
set -euo pipefail
umask 022
site="$1"
recusar() { echo "Recusado: $1" >&2; exit 1; }
[ -d "$site" ] || recusar "a pasta do site não existe"

nova="$(mktemp -d "$HOME/.deploy-XXXXXX")"
trap 'rm -rf "$nova" "$nova.index" "$nova.lista"' EXIT
timeout 300 tar -xzf - -C "$nova" --no-same-owner --no-same-permissions
[ -f "$nova/index.html" ] || recusar "falta o index.html"

estranho="$(find "$nova" -mindepth 1 ! -type f ! -type d -print -quit)"
[ -z "$estranho" ] || recusar "só aceito arquivos e pastas comuns"

# O .htaccess muda como o servidor trata os arquivos, então só é trocado à mão.
if [ -e "$nova/.htaccess" ]; then
  cmp -s "$nova/.htaccess" "$site/.htaccess" || recusar "o .htaccess mudou; atualize à mão na hospedagem"
  rm "$nova/.htaccess"
fi

# Lista em arquivo, e não em <(...): a hospedagem não tem /dev/fd, e a conferência seria pulada.
find "$nova" -mindepth 1 -print0 > "$nova.lista"
conferidos=0
while IFS= read -r -d '' caminho; do
  conferidos=$((conferidos + 1))
  nome="${caminho##*/}"
  [[ "$nome" =~ ^[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*$ ]] || recusar "nome não aceito: $(printf %q "$nome")"
  [ -d "$caminho" ] && continue
  [[ "$nome" =~ \.(html|js|css|json|woff2?|png|jpg|webp|svg|ico|mp3|ogg|wasm|txt)$ ]] || recusar "tipo não aceito: $nome"
  [[ ! "${nome,,}" =~ \.(ph[a-z0-9]*|cgi|pl|py|sh|shtml)(\.|$) ]] || recusar "tipo não aceito: $nome"
done < "$nova.lista"
[ "$conferidos" -eq "$(tr -cd '\0' < "$nova.lista" | wc -c)" ] && [ "$conferidos" -gt 0 ] || recusar "a conferência não terminou"

# O index.html vai por último: só aponta para a versão nova quando ela já está toda lá.
# Nada é apagado, para não quebrar quem está com a versão anterior aberta.
mv "$nova/index.html" "$nova.index"
cp -R "$nova/." "$site/"
cp "$nova.index" "$site/.index.novo"
mv "$site/.index.novo" "$site/index.html"
echo "Publicado: $(find "$nova" -type f | wc -l) arquivos e o index.html"
