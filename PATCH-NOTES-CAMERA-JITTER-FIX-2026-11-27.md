# Camera jitter fix — 2026-11-27

Penyebab karakter "glitch/getar" saat bergerak: kamera mengikuti `this.player` dengan lerp 0.18 (posisi pecahan),
sedangkan layer avatar digambar di `Math.round(player.x)`. Dua pembulatan berbeda tiap frame -> karakter
bergeser +-1px terhadap layar.

Fix: `camera.startFollow(this.player, true, 1, 1)` (lerp 1) di `WorldScene.js` (3 tempat),
sehingga posisi karakter di layar stabil dan konsisten dengan layer yang dibulatkan.

## Tambahan (v2)
- `syncAvatarLayers`: layer avatar & bayangan memakai posisi asli (tanpa `Math.round`), jadi badan, baju, rambut, senjata dan kamera di-snap piksel dengan cara yang sama.
- Physics Arcade `fixedStep: false` (src/main.js & client-play/phone-game.js): gerak mengikuti frame rate asli HP (60/90/120Hz), tidak patah-patah.
