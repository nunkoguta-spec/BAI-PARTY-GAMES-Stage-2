# Fix: karakter bergetar / glitch saat diam atau dekat musuh — 2026-11-27

Gejala: karakter terus naik-turun 2-3px dan efek squash berulang saat berdiri diam.

Penyebab (bug bawaan, juga ada di zip asli): `this.player` adalah sprite skin sekaligus badan fisik Arcade.
Efek squash saat mendarat (scaleY 0.84) ikut mengecilkan kotak tabrakan -> kaki terangkat dari lantai -> jatuh ->
"mendarat" lagi -> squash lagi, berulang (juga memicu debu, suara landing, dan camera shake kecil tiap loop).

Perbaikan (`src/scenes/WorldScene.js`, saat pembuatan player): `body.updateBounds` dikunci mengabaikan skala visual,
sehingga kotak fisik tetap 18x22 walau sprite di-squash/stretch. Efek squash tetap tampil sebagai visual.

Verifikasi (Chromium headless, 3x): rasio napak lantai 1.0, Y konstan 208 saat diam, setelah lompat, setelah lari,
dan dekat musuh; tinggi lompat ~70px; body 22px.
