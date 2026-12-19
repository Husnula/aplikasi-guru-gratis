# Frontend — Generator Sertifikat Massal

Frontend statis satu berkas (`index.html`) siap deploy ke Cloudflare Pages
tanpa build. Guru membuka alamat frontend ini dari HP tanpa login Google,
lalu menghubungkannya sekali ke URL deployment Apps Script (`/exec`) dari
salinan Spreadsheet miliknya + PIN aplikasi.

Deploy oleh penerbit (Cloudflare Pages):

- Hubungkan repo `Husnula/aplikasi-guru-gratis`.
- Root directory: `apps/02-generator-sertifikat-massal/frontend`
- Build command: kosong. Build output directory: `.` (atau kosong).
- Nama project disarankan: `generator-sertifikat-massal`.

`manifest.webmanifest` + ikon data URI membuat aplikasi bisa ditambahkan ke
layar utama HP. Import Excel memakai SheetJS dari CDN dengan fallback
CSV/tempel nama. Panduan lengkap: `docs/panduan-deploy.md` di root repo.
