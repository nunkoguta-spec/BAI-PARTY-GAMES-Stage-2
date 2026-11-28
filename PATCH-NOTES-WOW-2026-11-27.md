# Wow pass — game feel, sinematik, layar TV — 2026-11-27

Semua murni visual (tanpa fisika/jaringan). Kode baru: `src/scenes/juice.js`.

1. Game feel: debu saat lompat/mendarat/berlari, ring shockwave + confetti + slow-mo (hanya tween) saat musuh/boss kalah.
2. Sinematik: kartu kedatangan kota (letterbox, nama kota diketik, salam Jerman + terjemahan, landmark) tampil setelah hitung mundur START di HP dan TV; intro boss Hamburg (alarm, layar redup, flash merah, nama boss menghantam masuk, level + jumlah soal).
4. TV: banner "X MENYALIP Y!" saat urutan skor berubah (hostPanel.js); podium baru dengan avatar asli pemain, pedestal naik satu per satu, lonceng, kembang api, confetti, dan sertifikat juara. Minimap balapan sudah ada (race HUD).

`window.baiGame` diekspos (host & HP) untuk QA.
