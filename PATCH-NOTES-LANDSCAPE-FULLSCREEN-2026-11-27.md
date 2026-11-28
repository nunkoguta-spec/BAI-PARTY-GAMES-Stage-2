# Landscape + Fullscreen HP (Android & iOS) — 2026-11-27

- `client-play/display.js` (baru): fullscreen + `screen.orientation.lock("landscape")` (Android/Chrome); tap pertama di game masuk fullscreen setelah refresh/rejoin.
- Gerbang orientasi `#orientationGate`: di HP/tablet sentuh saat portrait, game ditutup layar "PUTAR HP KE LANDSCAPE" (ID/DE). Hilang otomatis saat HP diputar.
- iOS: Safari iPhone tidak punya Fullscreen API & tidak bisa kunci orientasi. Layar penuh asli = Share -> Tambah ke Layar Utama (manifest `display: fullscreen`, `orientation: landscape`, ikon di `public/icons`). Petunjuk tampil di gerbang orientasi.
- Tombol fullscreen disembunyikan jika perangkat tidak mendukung / sudah standalone.
- HUD landscape lebih ramping dan di tengah.
- Hint "DEKAT! TEKAN LAWAN" kini sama dengan kondisi tombol LAWAN.
