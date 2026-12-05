#!/bin/bash
# Instalador del kit de edición para Mac (y Linux). Solo deja Node listo y llama a instalar.mjs con las mismas
# opciones; toda la lógica vive allá. Uso: bash instalar.sh --equipo ~/Downloads/equipo.json [--revisar]
# Node LTS se baja de nodejs.org y se verifica con su SHASUMS256.txt; queda en ~/.local/share/edicion-youtube/node,
# sin contraseña de administrador. Nada pide ni guarda contraseñas o llaves.
set -u
unset CDPATH
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NODE_MIN=20
NODE_LOCAL="$HOME/.local/share/edicion-youtube/node"
REVISAR=0
for a in "$@"; do [ "$a" = "--revisar" ] && REVISAR=1; done

if [ "$(id -u)" = "0" ]; then echo "  ✗ No lo corras con sudo: corre «bash instalar.sh …» con tu usuario."; exit 2; fi

node_sirve() {
  local exe mayor
  exe="$(command -v "$1" 2>/dev/null)" || return 1
  mayor="$("$exe" -p 'process.versions.node.split(".")[0]' 2>/dev/null)" || return 1
  [ "$mayor" -ge "$NODE_MIN" ] 2>/dev/null && NODE="$exe"
}

encontrar_node() {
  local c
  for c in node "$NODE_LOCAL/bin/node" /opt/homebrew/bin/node /usr/local/bin/node; do node_sirve "$c" && return 0; done
  return 1
}

suma() { (shasum -a 256 "$1" 2>/dev/null || sha256sum "$1") | cut -d' ' -f1; }

instalar_node() {
  local so arq dir version base archivo esperado
  case "$(uname -s)" in Darwin) so=darwin ;; Linux) so=linux ;; *) return 1 ;; esac
  case "$(uname -m)" in arm64|aarch64) arq=arm64 ;; x86_64) arq=x64 ;; *) return 1 ;; esac
  dir="$(mktemp -d)"
  version="$(curl -fsSL --proto '=https' --proto-redir '=https' --tlsv1.2 -m 60 https://nodejs.org/dist/index.json | grep -m1 '"lts":"' | grep -oE '"version":"v[0-9.]+"' | grep -oE 'v[0-9.]+')"
  base="https://nodejs.org/dist/${version:-latest-v22.x}"
  curl -fsSL --proto '=https' --proto-redir '=https' --tlsv1.2 -m 60 -o "$dir/SHASUMS256.txt" "$base/SHASUMS256.txt" || { rm -rf "$dir"; return 1; }
  archivo="$(awk -v a="-$so-$arq.tar.gz" 'index($2, a) && $2 ~ /^node-v/ {print $2; exit}' "$dir/SHASUMS256.txt")"
  if [ -z "$archivo" ] || ! curl -fsSL --proto '=https' --proto-redir '=https' --tlsv1.2 -m 900 -o "$dir/$archivo" "$base/$archivo"; then rm -rf "$dir"; return 1; fi
  esperado="$(awk -v a="$archivo" '$2 == a {print $1}' "$dir/SHASUMS256.txt")"
  if [ -z "$esperado" ] || [ "$(suma "$dir/$archivo")" != "$esperado" ]; then
    echo "  ✗ La suma SHA-256 de Node no coincide: no se instaló."; rm -rf "$dir"; return 1
  fi
  rm -rf "$NODE_LOCAL" && mkdir -p "$NODE_LOCAL" && tar -xzf "$dir/$archivo" -C "$NODE_LOCAL" --strip-components 1
  local rc=$?
  rm -rf "$dir"
  return $rc
}

agregar_al_perfil() {
  # Para que «node» funcione también en las ventanas de Terminal que abras después.
  local perfil="$HOME/.zprofile"
  [ "$(uname -s)" = "Linux" ] && perfil="$HOME/.profile"
  touch "$perfil" 2>/dev/null || return 0
  grep -q '# >>> kit-edicion-youtube' "$perfil" || echo "  · Agrego Node a tu PATH en $perfil (para las ventanas de Terminal que abras después)."
  # shellcheck disable=SC2016 # «$PATH» va literal al perfil: se expande cuando se abre la Terminal.
  grep -q '# >>> kit-edicion-youtube' "$perfil" || printf '\n# >>> kit-edicion-youtube\nexport PATH="%s/bin:$PATH"\n# <<< kit-edicion-youtube\n' "$NODE_LOCAL" >> "$perfil"
}

if ! encontrar_node; then
  if [ "$REVISAR" = 1 ]; then echo "  … Falta Node $NODE_MIN o más nuevo (al instalar se pone solo)."; exit 3; fi
  echo "  · Instalando Node.js LTS de nodejs.org (con su suma SHA-256)…"
  if instalar_node && encontrar_node; then agregar_al_perfil; else
    echo "  ✗ No pude instalar Node. Bájalo de nodejs.org (versión LTS), instálalo y corre esto otra vez."; exit 1
  fi
fi
DIR_NODE="$(dirname "$NODE")"
export PATH="$DIR_NODE:$PATH"
exec "$NODE" "$DIR/instalar.mjs" "$@"
