# Detail Kota — 2026-11-27

`src/scenes/cityDetails.js` (baru, dipasang di `WorldScene.create`): dekorasi jalan piksel khas tiap kota, murni visual (tanpa fisika/jaringan), deterministik sehingga TV dan semua HP sama. Menghindari jebakan, musuh, stasiun, dan NPC Köln.

- MÜNCHEN: meja bir + payung biru-putih, Maibaum, stan Brezn, tali bendera biru-putih (bergoyang), merpati.
- FRANKFURT: halte tram, kios Ebbelwoi, parkir sepeda, lampu kaca modern, merpati.
- BERLIN: lampu Ampelmännchen (merah/hijau bergantian), stan Currywurst, tembok graffiti, tanda U-Bahn, tutup salju di atas prop.
- HAMBURG: tumpukan kontainer, jangkar, stan Fisch, pelampung, camar terbang.
- KÖLN: pagar gembok cinta, meja Kölsch, tali bendera merah-putih, lampu gotik.

Catatan: `streetDressing.js` lama tidak pernah dipanggil (kode mati); tidak diubah. `window.baiGame` diekspos di HP untuk QA.
