# Fix: black screen di Stage 5 (Köln) setelah naik kereta — 2026-11-29

## 1. Black screen (penyebab utama)
`createStageEnemies()` membersihkan HUD boss dengan `this.bossBannerHud?.destroy(true)`, padahal
`bossBannerHud` adalah objek biasa `{ container, fill, hpText, width }` (bukan GameObject) -> TypeError
`this.bossBannerHud?.destroy is not a function`. Instance scene dipakai ulang, jadi HUD boss Hamburg
masih ada saat masuk Köln. Error terlempar di `WorldScene.create()`, scene berhenti setengah jalan,
dan layar tinggal hitam (tidak ada scene aktif).
Perbaikan: destroy `bossBannerHud.container` (dibungkus try/catch), lalu set null.

## 2. Karakter invisible setelah turun kereta (bug terpisah)
Tween masuk dari Bahnhof (alpha 0 -> 1) terbunuh oleh `killTweensOf` di handler lompat/mendarat saat
sentuhan lantai pertama. Perbaikan: flag `arrivalTweening` (squash dilewati selama tween masuk),
`onComplete` + pengaman `delayedCall(1000)` memaksa alpha 1, flag di-reset tiap `createWorld`.

## Verifikasi (Chromium headless)
- Hamburg -> Köln via kereta: sebelum fix 0 scene aktif + layar hitam + PAGEERROR; sesudah fix
  WorldScene:4 aktif, tanpa error, karakter terlihat.
- Masuk stage berulang 16x: 0 gagal. `test-regressions` dan `test-stage-progression` lulus.

## 3. "Game langsung selesai setelah boss Hamburg, Stage 5 tidak ada" (podium menyesatkan + waktu terlalu pendek)
- Server TIDAK mengakhiri game saat boss kalah (hanya timer, `finishPlayer` di x>=FINISH_X, atau host).
  Penyebab paling mungkin: batas waktu default 10 menit habis saat pemain di Hamburg. Podium selalu
  menulis teks tetap "KÖLN · ZIEL ERREICHT" sehingga terlihat seperti Stage 5 dilewati.
- `playPodium` sekarang menerima `reason` dari `game:ended`: finish -> "KÖLN · ZIEL ERREICHT",
  timeout -> "WAKTU HABIS", host -> "SESI DIAKHIRI HOST", lainnya -> "SESI SELESAI".
- Durasi default dinaikkan 10 -> 20 menit (server `DEFAULT_SETTINGS` + pilihan default host panel);
  ditambah pilihan 30 dan 45 menit. `test-regressions` disesuaikan ke 20 menit.
- Diuji: durasi 1 menit, pemain di Hamburg -> podium menampilkan "WAKTU HABIS".

## 4. Karakter di podium tidak sesuai kostum pemain
`showPodium` mengambil avatar dari `remoteAvatars`; pemain lokal tidak ada di sana, sehingga podium
memakai maskot `hero-idle`. Sekarang pemain lokal dibangun dari `avatarConfig` (pose idle depan dengan
kostum yang dipilih; gear kosong dilewati). Pemain lain tetap memakai avatar remote.
Diuji: avatar kustom (skin 3, bottoms 7, shoes 2, top 12, eyes 2, hair 9) tampil benar di podium.
