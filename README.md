# Dashboard Mesin Sewa (AMC)

Aplikasi dashboard sederhana untuk monitoring operasional harian mesin sewa dengan dua peran pengguna:

- `Operator`: dapat menambahkan data.
- `Super Admin`: dapat menambahkan, mengedit, dan menghapus data.

## Fitur

- Form input data operasional harian.
- Data unit pelaksana terbagi menjadi beberapa UP.
- Tabel daftar data dengan aksi sesuai peran.
- Login sederhana untuk `operator` dan `superadmin`.
- Ekspor data ke file CSV.
- Penyimpanan data lokal menggunakan `localStorage`.

## Cara menjalankan

1. Buka file `index.html` di browser.
2. Login menggunakan akun berikut:
   - operator / operator123
   - superadmin / admin123
3. Tambahkan data operasional harian.
4. Jika menggunakan peran `Super Admin`, Anda dapat mengedit dan menghapus data.
5. Tekan tombol `Export CSV` untuk mengunduh data yang sedang difilter.

## Struktur file

- `index.html` - tampilan dashboard.
- `styles.css` - gaya antarmuka.
- `app.js` - logika akses pengguna dan pengelolaan data.
