# Frontend — Generator Sertifikat Massal

Frontend statis (`index.html` + folder `desain/`) siap deploy ke Cloudflare
Pages tanpa build. Guru membuka alamat frontend ini dari HP tanpa login
Google, lalu menghubungkannya sekali ke URL deployment Apps Script
(`/exec`) dari salinan Spreadsheet miliknya + PIN aplikasi.

Folder `desain/` berisi `desain-01.js` sampai `desain-08.js`: delapan
latar sertifikat bergambar A4 landscape sebagai data URI JPEG di dalam
berkas teks JS. Frontend hanya memuat berkas desain yang dipilih/dipakai
cetak (dengan cache di memori); thumbnail galeri kecil sudah tertanam di
`index.html` agar galeri langsung tampil. Folder ini wajib ikut ter-deploy
bersama `index.html` — root directory Cloudflare Pages tetap folder
`frontend/` ini.

Deploy oleh penerbit (Cloudflare Pages):

- Hubungkan repo `Husnula/aplikasi-guru-gratis`.
- Root directory: `apps/02-generator-sertifikat-massal/frontend`
- Build command: kosong. Build output directory: `.` (atau kosong).
- Nama project disarankan: `generator-sertifikat-massal`.

`manifest.webmanifest` + ikon data URI membuat aplikasi bisa ditambahkan ke
layar utama HP. Import Excel memakai SheetJS dari CDN dengan fallback
CSV/tempel nama. Panduan lengkap: `docs/panduan-deploy.md` di root repo.
