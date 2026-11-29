# DEV shortcut: lewati soal / boss untuk testing — 2026-11-29

Cara pakai:
1. Jalankan server dengan `START-BAI-DEV.bat` (set `BAI_DEV=1`, lalu `npm run home-server`).
2. Di HP/browser pemain, tambahkan `&dev=1` ke URL, contoh `/client-play/?room=ABCDE&dev=1`
   (disimpan di sessionStorage, jadi tetap aktif setelah reload).
3. Muncul 2 tombol kecil di tengah bawah layar:
   - `SKIP SOAL (K)`: musuh/boss stage ini langsung kalah (server mencatat battlesWon).
   - `KE BAHNHOF (N)`: skip + teleport ke depan stasiun; tinggal tahan tombol kanan untuk naik kereta.

Keamanan: event `dev:skip-battle` hanya diterima server kalau `BAI_DEV=1`. Tanpa itu server menjawab
"Dev mode mati" dan tidak mengubah apa pun, jadi game biasa tidak bisa di-skip.

Diuji: BAI_DEV=1 -> boss Hamburg kalah, naik kereta, sampai Köln tanpa error; tanpa BAI_DEV -> ditolak.
