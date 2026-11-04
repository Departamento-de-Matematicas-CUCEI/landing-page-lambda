#!/bin/bash
# Bakes the former CSS blend (screen / multiply) into the videos so the page only needs plain opacity.
set -e
cd "/mnt/c/Users/Danie/Desktop/Escuela/DepartamentoMatematicas/Landing Page LAMBDA/public/videos"
T=$HOME/bake-tmp; rm -rf $T; mkdir -p $T
# Research: screen over navy-800 (27,59,90)
RES="format=rgb24,lutrgb=r='27+val*(255-27)/255':g='59+val*(255-59)/255':b='90+val*(255-90)/255',format=yuv420p"
# Team: multiply over the mean of navy-100/200 (233,239,245)
TEAM="format=rgb24,lutrgb=r='val*233/255':g='val*239/255':b='val*245/255',format=yuv420p"
bake() { # name filter
  for v in "$1" "$1-720"; do
    ffmpeg -v error -y -i "$v.mp4" -vf "$2" -an -c:v libx264 -crf 35 -preset slow -pix_fmt yuv420p -movflags +faststart "$T/$v.mp4"
    ffmpeg -v error -y -i "$v.mp4" -vf "$2" -an -c:v libvpx-vp9 -b:v 0 -crf 47 -row-mt 1 -pix_fmt yuv420p "$T/$v.webm"
  done
  ffmpeg -v error -y -i "$1.webp" -vf "$2" -frames:v 1 "$T/$1.webp" 2>&1 || echo "poster failed for $1"
}
bake investigacion-red "$RES"
bake equipo-filamentos "$TEAM"
ls -l $T
cp $T/* .
echo baked
