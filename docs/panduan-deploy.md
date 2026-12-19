# Panduan Deploy — Frontend + API Apps Script

Arsitektur aplikasi di repo ini: **tampilan (frontend) statis di Cloudflare
Pages** dan **Apps Script di Spreadsheet guru sebagai API ber-PIN**.
Guru membuka alamat frontend dari HP **tanpa login Google**, sehingga tidak
terkena masalah aplikasi web Apps Script yang gagal dibuka di HP yang
tertaut banyak akun Google.

```text
HP guru → alamat frontend (Cloudflare Pages) → API Apps Script (URL /exec + PIN)
        → Spreadsheet milik guru sendiri
```

Ada dua peran di panduan ini: **guru pengguna** (deploy API dari salinan
Spreadsheet-nya, sekali) dan **penerbit** (deploy frontend ke Cloudflare
Pages, sekali untuk semua guru).

---

## A. Untuk guru: deploy API dari salinan Spreadsheet

Tidak perlu bisa coding. Waktu sekitar 3–5 menit, sekali saja per salinan
(untuk Presensi Kelas: per kelas/mapel; untuk Generator Sertifikat Massal:
per acara).

1. Klik **Salin Spreadsheet** pada aplikasi yang dibutuhkan, lalu klik
   **Buat salinan**. Salinan masuk ke Google Drive Bapak/Ibu sendiri.
2. Buka salinan tersebut, lalu klik menu **Ekstensi → Apps Script**.
3. Di editor Apps Script, klik **Terapkan** (Deploy) → **Deployment baru**
   (New deployment).
4. Klik ikon roda gigi, lalu pilih **Aplikasi web** (Web app).
5. Isi deskripsi, misalnya nama aplikasinya (`Presensi Kelas` atau
   `Generator Sertifikat Massal`).
6. Pada **Jalankan sebagai** (Execute as), pilih **Saya** (Me).
7. Pada **Siapa yang memiliki akses** (Who has access), pilih
   **Siapa saja** (Anyone).
8. Klik **Terapkan** (Deploy).
9. Google mungkin menampilkan layar otorisasi. Pilih akun pemilik
   Spreadsheet. Bila muncul peringatan aplikasi belum terverifikasi, klik
   **Lanjutan** lalu lanjutkan — hanya bila Spreadsheet ini memang berasal
   dari katalog resmi Aplikasi Guru Gratis.
10. Salin **URL aplikasi web** yang diberikan Google. URL-nya berakhiran
    `/exec`, contoh: `https://script.google.com/macros/s/AKfyc.../exec`.
11. Buka alamat frontend aplikasi yang dibutuhkan (juga tertaut dari
    katalog/pakhusnul.id):
    - Presensi Kelas: [https://presensi-kelas-3rf.pages.dev/](https://presensi-kelas-3rf.pages.dev/)
    - Generator Sertifikat Massal: alamat frontend diumumkan setelah
      penerbit men-deploy folder `apps/02-generator-sertifikat-massal/frontend`
      ke Cloudflare Pages dan template Spreadsheet-nya teruji.
12. Tempel URL `/exec` tadi dan isi PIN. PIN bawaan adalah `1234`.
    Klik **Hubungkan**.
13. Setelah masuk, buka tab pengaturan aplikasi (Presensi Kelas:
    **Pengaturan**; Generator Sertifikat Massal: **Acara**), isi identitas
    sekolah/kelas atau acara, lalu **ganti PIN bawaan** dengan PIN
    Bapak/Ibu sendiri.

Selesai. Koneksi tersimpan di browser HP/laptop Bapak/Ibu, jadi langkah
tempel URL + PIN hanya dilakukan sekali per perangkat. Simpan URL `/exec`
dan PIN di tempat aman, misalnya catatan pribadi.

**Pasang di layar utama HP (disarankan):** setelah aplikasi terbuka di HP,
buka menu browser lalu pilih **Tambahkan ke layar utama** (Chrome Android:
menu titik tiga; Safari iPhone: tombol Bagikan). Ikon aplikasi muncul
seperti aplikasi biasa — sekali ketuk langsung masuk, tanpa mencari tautan
lagi.

### Kenapa aksesnya "Siapa saja"? Apakah data saya aman?

- Akses **Siapa saja** membuat frontend bisa menghubungi API **tanpa login
  Google**. Inilah yang menghilangkan error di HP yang tertaut banyak akun
  Google.
- Spreadsheet Bapak/Ibu **tidak** dibagikan ke siapa pun. Yang terbuka
  hanya alamat API-nya, dan API itu **menolak semua permintaan tanpa PIN
  yang benar**. Tanpa PIN, tidak ada data yang bisa dibaca atau diubah.
- Karena itu PIN adalah kunci datanya: **wajib ganti PIN bawaan `1234`**,
  jangan memakai PIN yang mudah ditebak, dan **jangan membagikan URL
  `/exec` beserta PIN** ke grup atau orang lain.
- Lupa PIN? Buka Spreadsheet salinan Bapak/Ibu, sheet `PENGATURAN`, baris
  `admin_pin` — PIN Bapak/Ibu tertulis di sana dan bisa diganti langsung.

### Bila guru memperbarui kode aplikasi

Bila ada versi baru, ganti isi `Code.gs` (dan `Index.html` bila diminta) di
editor Apps Script salinan Bapak/Ibu, lalu buat deployment baru atau
perbarui deployment yang ada (**Terapkan → Kelola deployment → ikon pensil
→ Versi: Baru → Terapkan**) agar URL `/exec` yang sama memakai kode
terbaru. Data di Spreadsheet tidak hilang.

---

## B. Untuk penerbit: deploy frontend ke Cloudflare Pages

Frontend adalah satu berkas statis (`frontend/index.html` di folder
aplikasi), tanpa build. Deploy sekali, dipakai semua guru; tiap guru
menghubungkan URL API salinannya sendiri di layar hubungkan.

### Cara 1 — hubungkan repo GitHub (disarankan)

1. Masuk ke [dash.cloudflare.com](https://dash.cloudflare.com), buka
   **Workers & Pages → Create → Pages → Connect to Git**.
2. Pilih repo **Husnula/aplikasi-guru-gratis**.
3. Isi pengaturan build:
   - **Root directory:** `apps/01-presensi-kelas/frontend`
   - **Build command:** kosongkan
   - **Build output directory:** `.`
4. Klik **Save and Deploy**. Cloudflare memberi alamat
   `https://<nama-proyek>.pages.dev`.
5. Catat alamat final itu di katalog (`demoUrl` kartu aplikasi) dan di
   entri pakhusnul.id/github-repos, lalu bagikan alamat frontend itulah
   ke guru — bukan URL Apps Script.
6. Setiap push ke repo yang mengubah folder frontend akan terbit ulang
   otomatis.

Untuk aplikasi berikutnya, buat proyek Pages baru per aplikasi dengan root
directory folder `frontend/` aplikasi tersebut. Root directory yang sudah
disiapkan:

| Aplikasi | Root directory | Nama project disarankan |
|---|---|---|
| Presensi Kelas | `apps/01-presensi-kelas/frontend` | `presensi-kelas` |
| Generator Sertifikat Massal | `apps/02-generator-sertifikat-massal/frontend` | `generator-sertifikat-massal` |

### Cara 2 — upload langsung (tanpa Git)

1. Di Cloudflare: **Workers & Pages → Create → Pages → Upload assets**.
2. Seret isi folder `apps/01-presensi-kelas/frontend/` (berkas
   `index.html`), lalu deploy.
3. Cara ini tidak terbit ulang otomatis; ulangi upload setiap frontend
   diperbarui.

Domain sendiri (mis. subfolder/subdomain pakhusnul.id) bisa dipasang dari
menu **Custom domains** proyek Pages tersebut, opsional.

### Tautan siap pakai per guru (opsional)

Frontend menerima parameter `?api=<URL /exec>`, misalnya:

```text
https://<alamat-frontend>/?api=https://script.google.com/macros/s/AKfyc.../exec
```

Guru yang membuka tautan itu tinggal mengisi PIN. Jangan menyertakan PIN
di tautan.

---

## C. Troubleshooting

### Aplikasi tidak terbuka di HP / error banyak akun Google

Itu gejala membuka URL aplikasi web Apps Script secara langsung di HP yang
tertaut banyak akun Google. Solusinya: buka **alamat frontend** (Cloudflare
Pages), bukan URL `script.google.com`. Frontend tidak membutuhkan login
Google sama sekali.

### "Alamat API tidak membalas sebagaimana mestinya"

- Pastikan URL yang ditempel berakhiran `/exec`, bukan `/dev`.
- Pastikan deployment aksesnya **Siapa saja** dan **Jalankan sebagai: Saya**.
  Deployment lama yang aksesnya "Hanya saya" harus diubah lewat
  **Terapkan → Kelola deployment → ikon pensil**, atau buat deployment baru
  lalu tempel URL barunya lewat tombol **Ganti Koneksi** di frontend.

### "PIN tidak benar"

PIN yang dimasukkan tidak sama dengan PIN di sheet `PENGATURAN` salinan
Bapak/Ibu. Periksa di sana, atau ganti langsung di sheet tersebut.

### "Tidak bisa menghubungi server"

Periksa koneksi internet HP, lalu coba lagi. Bila tetap gagal, deployment
mungkin terhapus — buat deployment baru dari editor Apps Script dan
hubungkan ulang URL-nya.

### Data contoh / PIN bawaan masih tampil

Itu normal pada salinan baru. Ganti PIN di tab pengaturan aplikasi, coba
data contohnya, lalu hapus data contoh (Presensi Kelas: tab Siswa;
Generator Sertifikat Massal: tab Penerima) sebelum memasukkan data asli.

Bila masih gagal, catat nama aplikasi, versi, langkah terakhir, dan pesan
errornya. Jangan mengirim PIN atau tautan Spreadsheet pribadi saat meminta
bantuan.
