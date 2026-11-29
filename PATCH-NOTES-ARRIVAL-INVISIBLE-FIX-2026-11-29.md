# Fix: karakter invisible setelah turun kereta (Stage 2-5, terlihat di Köln) — 2026-11-29

## Gejala
Setelah naik kereta dan tiba di kota berikutnya, karakter pemain tidak terlihat (alpha 0) dan tidak
keluar dari pintu Bahnhof. Muncul acak (~3 dari 8 kali masuk kota di tes headless).

## Penyebab
`WorldScene.createWorld` men-set alpha player 0 lalu men-tween ke 1 (650 ms). Karakter lahir tepat di
atas lantai, sehingga blok "mendarat" di `updatePlayerMovement` langsung jalan dan memanggil
`tweens.killTweensOf(player + semua layer avatar)` -> tween masuk ikut mati -> alpha tertinggal 0.
Handler lompat punya pola yang sama.

## Perbaikan (src/scenes/WorldScene.js)
- Flag `arrivalTweening` selama tween masuk; squash lompat/mendarat dilewati saat flag aktif.
- `onComplete` + pengaman `delayedCall(1000)` memaksa alpha 1 (kecuali saat `finished`).
- Flag di-reset setiap `createWorld`.

## Verifikasi (Chromium headless)
- Masuk stage berulang 16x: 0 gagal (sebelumnya ~3/8). Alur Hamburg -> Köln via kereta: karakter terlihat.
- `test-regressions` dan `test-stage-progression` lulus.
- `test-trap-visuals` gagal pada trap steam (Hamburg/Köln) — gagal juga pada kode asli, tidak terkait patch ini.
