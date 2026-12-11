# SIMPUL DISHUB — Dinas Perhubungan Kabupaten Klungkung

Portal internal dokumen dengan login dan hak akses berbasis peran.

## Hak akses
| Peran | Hak akses |
|---|---|
| Admin | Lihat/unduh seluruh dokumen, unggah, kelola akun, nonaktifkan akun |
| Operator | Lihat/unduh dan unggah dokumen pada bidangnya (serta Sekretariat) |
| Pegawai | Lihat dan unduh dokumen |

## Berkas
- `index.html`, `styles.css`, `app.js`: frontend.
- `Code.gs`: API Google Apps Script.
- `logo-klungkung.png`: tempatkan logo resmi lokal di sini bila ingin menghindari pemanggilan logo eksternal. Saat ini header menggunakan logo dari Wikimedia Commons.

## Setup backend (wajib sebelum penggunaan kedinasan)
1. Buat Google Spreadsheet dan folder Google Drive khusus SIMPUL DISHUB.
2. Buka Apps Script, salin `Code.gs`.
3. Isi `SPREADSHEET_ID` dan `ROOT_FOLDER_ID`.
4. Jalankan `setupSimpulDishub()` satu kali dan setujui izin.
5. Akun awal: `admin` / `GantiSegera#2026`. Login lalu ganti password admin sebelum menambah pengguna. Jangan membagikan password awal.
6. Deploy sebagai Web App: Execute as **Me**. Untuk penggunaan internal, atur akses hanya akun Google organisasi jika tersedia dan sesuai kebijakan instansi. Jika deployment menggunakan akses publik, jangan menganggap URL Web App sebagai pengaman.
7. Salin URL deployment ke variabel `API_URL` di bagian atas `app.js`.
8. Upload seluruh file ke repository GitHub dan aktifkan GitHub Pages.

## Logo
Logo yang ditampilkan pada prototype merujuk lambang Kabupaten Klungkung dari [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lambang_Pemerintah_Kabupaten_Klungkung.png). Untuk publikasi resmi, sebaiknya gunakan file logo resmi beresolusi tinggi dari Pemkab Klungkung dan simpan sebagai aset lokal repository.

## Penting: keamanan dan batasan prototipe
- Frontend GitHub Pages bersifat publik; jangan memasukkan password, token rahasia, atau ID sensitif ke kode frontend.
- Password pengguna di-hash SHA-256 dengan salt; token sesi disimpan di CacheService selama 6 jam.
- Ini merupakan baseline prototipe. Sebelum produksi, minta pemeriksaan keamanan Diskominfo/administrator TI, kebijakan akun organisasi, pembatasan akses Google Drive, backup, audit log, proteksi brute-force, dan mekanisme reset password.
- Pastikan hak berbagi folder Drive tidak membuat dokumen internal dapat diakses publik. Hak akses aplikasi tidak otomatis menggantikan permission Google Drive.
- Mode demo lokal hanya untuk pratinjau: username `admin`, password `admin12345`. Mode demo tidak menyimpan akun/dokumen secara permanen. Mode demo otomatis tidak digunakan setelah `API_URL` diisi.


## Reset password
- Admin membuka menu **Manajemen Pengguna**.
- Pilih **Reset password** pada akun yang diminta dan konfirmasi.
- Sistem membuat password sementara acak, mengganti hash password lama, lalu menampilkan password sementara satu kali.
- Admin menyampaikan password melalui saluran internal yang aman; jangan mengirimnya pada grup umum.
- Pengguna login menggunakan password sementara. Sistem mewajibkan penggantian password sebelum melanjutkan ke portal.
- Pengguna juga dapat mengganti password sendiri melalui menu akun > **Ganti password**.
- Kolom tambahan `Wajib Ganti Password` dibuat otomatis pada sheet Pengguna saat menjalankan `setupSimpulDishub()`. Jalankan kembali fungsi setup setelah memperbarui kode Apps Script agar kolom migrasi tersedia.

**Penting:** Setelah memperbarui `Code.gs`, deploy versi baru dari Apps Script (Deploy > Manage deployments > Edit > New version). Setelah itu unggah file frontend terbaru ke GitHub Pages. Password sementara hanya ditampilkan sekali; jika tertutup sebelum dicatat, lakukan reset ulang.


## Pembagian dokumen kategori Evaluasi Kinerja berdasarkan bidang
- Pada formulir unggah, saat kategori **Evaluasi Kinerja** dipilih, kolom **Bidang / Unit Kerja** akan muncul dan wajib dipilih.
- Pilihan unit mengikuti bagan organisasi: Sekretariat, Bidang Lalu Lintas, Bidang Angkutan dan Sarana, Bidang Prasarana, serta Bidang Pengembangan dan Keselamatan.
- Dokumen disimpan di Google Drive dalam folder `Evaluasi Kinerja/[Nama Bidang]` dan metadata bidang dicatat pada kolom `Bidang` di sheet `Dokumen`.
- Kolom `Bidang` ditambahkan otomatis pada sheet Dokumen saat menjalankan ulang `setupSimpulDishub()`. Data lama tetap dipertahankan; dokumen Evaluasi Kinerja lama yang belum memiliki bidang akan tampil dengan tanda `-`.
- Akun Operator untuk kategori Evaluasi Kinerja harus diberi bidang dengan nama yang sama persis seperti pilihan di atas pada kolom Bidang di sheet `Pengguna`.
- Setelah mengganti `Code.gs`, lakukan deployment Apps Script dengan **New version**. Ganti file frontend di GitHub Pages dengan versi ZIP ini.


## Penting: memastikan koneksi backend aktif
- Jika formulir masih menampilkan pesan **Mode demo aktif**, frontend belum menggunakan URL Web App yang benar. Koneksi backend bisa sudah dibuat di Apps Script, tetapi frontend GitHub Pages tetap harus diarahkan ke URL tersebut.
- Buka `app.js`, ganti nilai `API_URL` di baris paling atas dari `TEMPEL_URL_WEB_APP_APPS_SCRIPT_DI_SINI` menjadi URL Web App Apps Script yang berakhiran `/exec`. Jangan memakai URL editor Apps Script atau URL `/dev`.
- Pastikan deployment Web App sudah menggunakan versi terbaru `Code.gs`; setelah mengubah `Code.gs`, pilih Deploy > Manage deployments > Edit > New version.
- Unggah `app.js`, `index.html`, `styles.css` terbaru ke GitHub Pages, lalu muat ulang dengan Ctrl+F5.

## Pratinjau dan unduh dokumen
- Tombol **Lihat** mengambil isi dokumen melalui Apps Script setelah pengguna lolos autentikasi dan membuka pratinjau PDF/gambar di dalam portal, bukan membuka Google Drive.
- Tombol **Unduh** mengambil file melalui endpoint yang sama dan mengunduhnya langsung dari portal.
- Pratinjau browser langsung tersedia untuk PDF dan gambar. Format Word/Excel/PowerPoint tidak didukung untuk pratinjau native lintas browser; gunakan tombol Unduh.
- Setelah menambahkan endpoint `getFile`, wajib deploy ulang Apps Script dengan **New version**. Hak berbagi Google Drive tetap perlu dibatasi sesuai kebijakan instansi.
