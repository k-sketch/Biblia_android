#!/bin/sh
# Prepara el entorno de construcción (se puede repetir si el entorno se reinicia)
set -e
mkdir -p /home/claude/fonts /home/claude/mibiblia
cd /home/claude/fonts
[ -f package.json ] || npm init -y >/dev/null 2>&1
[ -d node_modules/swiper ] || npm i swiper@11.1.14 esbuild terser iconoir >/dev/null 2>&1
cat > swiper-entry.js <<'JS'
import Swiper from 'swiper';
import { Virtual, Zoom, EffectFade, EffectCreative } from 'swiper/modules';
Swiper.use([Virtual, Zoom, EffectFade, EffectCreative]);
window.Swiper = Swiper;
JS
[ -f swiper-custom.js ] || npx esbuild swiper-entry.js --bundle --minify --format=iife --outfile=swiper-custom.js >/dev/null 2>&1
if [ ! -d /home/claude/mibiblia/android ]; then cd /home/claude/mibiblia && unzip -q /mnt/user-data/outputs/MiBiblia-Android.zip; fi
echo listo
