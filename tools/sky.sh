#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
g++ -O3 -fopenmp tools/summits.cpp -o "$tmp/summits"
"$tmp/summits" | magick ppm:- -resize 4096x -quality 94 assets/dawn.webp
