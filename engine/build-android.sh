#!/usr/bin/env bash
# Dịch Pikafish cho Android arm64: engine/build-android.sh <thư mục ra>
# Cần NDK r27c trở lên trong ANDROID_NDK_LATEST_HOME (hoặc ANDROID_NDK_HOME).
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
. "$here/VERSION"
mkdir -p "$1"; out=$(cd "$1" && pwd)
ndk=${ANDROID_NDK_LATEST_HOME:-${ANDROID_NDK_HOME:?chưa có NDK}}
export PATH="$ndk/toolchains/llvm/prebuilt/linux-x86_64/bin:$PATH"
grep Pkg.Revision "$ndk/source.properties"

echo "$NNUE_SHA256  $here/pikafish.nnue" | sha256sum -c -

work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
git init -q "$work"
git -C "$work" fetch -q --depth 1 "$PIKAFISH_REPO" "$PIKAFISH_COMMIT"
git -C "$work" checkout -q FETCH_HEAD
cp "$here/pikafish.nnue" "$work/src/" # có sẵn thì make không tải nữa

build() { # <ARCH> <tên file ra>
  make -C "$work/src" objclean >/dev/null
  # căn trang 16 KB: Android 15 trở lên có máy dùng trang 16 KB
  make -C "$work/src" -j"$(nproc)" build ARCH="$1" COMP=ndk EXTRALDFLAGS="-Wl,-z,max-page-size=16384"
  llvm-strip -o "$out/$2" "$work/src/pikafish"
  llvm-readelf -h "$out/$2" | grep -q AArch64
  local a
  for a in $(llvm-readelf -lW "$out/$2" | awk '$1=="LOAD"{print $NF}'); do
    [ $((a)) -ge 16384 ] || { echo "$2: căn trang $a, chưa đủ 16 KB"; exit 1; }
  done
  ls -l "$out/$2"
}
# Tên phải có dạng lib*.so thì Android mới chép ra nativeLibraryDir, chỗ duy nhất được phép chạy file.
build armv8 libpikafish.so
build armv8-dotprod libpikafish_dot.so
