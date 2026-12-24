#!/bin/sh
set -eu
cd "$(dirname "$0")"
case "$(uname -s)-$(uname -m)" in
  Darwin-arm64) target=aarch64-apple-darwin; hash=a6852e4dc565c8fedcf5adcdf09fca7caf5347739bed512bd95b15dada36db51 ;;
  Darwin-x86_64) target=x86_64-apple-darwin; hash=df6dd1c3ebeab4369a098c516c15c233c62bf789a40a4864b30dad1d38d7604e ;;
  Linux-x86_64) target=x86_64-unknown-linux-gnu; hash=6b52a47358deea1c5e173278bf46b2b489747a59ae31f2a4362ed5c6c1c269f7 ;;
  Linux-aarch64) target=aarch64-unknown-linux-gnu; hash=c84a6e6405715caa6e2f5ef8e5f29a5d0bc558a954e9f1b5c082b9d4708c222e ;;
  *) echo "Unsupported system. See README.md for manual setup."; exit 1 ;;
esac
export UV_CACHE_DIR="$PWD/.daims-local/cache" UV_PYTHON_INSTALL_DIR="$PWD/.daims-local/python"
uv="$PWD/.daims-local/uv"
if [ ! -x "$uv" ]; then
  echo "Preparing DAIMS. The first launch needs internet access and may take several minutes."
  mkdir -p .daims-local
  tmp=$(mktemp -d .daims-local/setup.XXXXXXXX)
  trap 'rm -rf "$tmp"' EXIT
  curl -fL --retry 2 -o "$tmp/uv.tar.gz" "https://github.com/astral-sh/uv/releases/download/0.10.4/uv-$target.tar.gz"
  if command -v sha256sum >/dev/null; then digest=$(sha256sum "$tmp/uv.tar.gz"); else digest=$(shasum -a 256 "$tmp/uv.tar.gz"); fi
  [ "${digest%% *}" = "$hash" ] || { echo "Download verification failed."; exit 1; }
  tar -xzf "$tmp/uv.tar.gz" -C "$tmp" "uv-$target/uv"
  mv "$tmp/uv-$target/uv" "$uv"
fi
py=.daims-local/env/bin/python
if [ ! -x "$py" ]; then "$uv" venv --python 3.11 .daims-local/env; fi
"$py" launch_local.py "$@"
