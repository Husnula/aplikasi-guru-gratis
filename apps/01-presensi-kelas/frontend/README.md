# Frontend Presensi Kelas (Cloudflare Pages)

Satu berkas statis `index.html`, tanpa build, siap di-deploy ke Cloudflare
Pages. Frontend ini adalah tampilan utama Presensi Kelas: guru membuka
alamatnya dari HP **tanpa login Google**, lalu menghubungkannya sekali ke
API Apps Script salinan Spreadsheet-nya sendiri (URL `/exec` + PIN,
tersimpan di browser).

- Deploy penerbit: hubungkan repo `Husnula/aplikasi-guru-gratis` ke
  Cloudflare Pages dengan **root directory**
  `apps/01-presensi-kelas/frontend`, build command kosong, output
  directory `.`. Alternatif: upload langsung isi folder ini.
- Deploy guru (API Apps Script akses Siapa saja + PIN) dan troubleshooting:
  lihat [`../../../docs/panduan-deploy.md`](../../../docs/panduan-deploy.md).
- Tautan siap pakai: `?api=<URL /exec>` mengisi alamat API otomatis;
  guru tinggal memasukkan PIN. Jangan menyertakan PIN di tautan.
- Tombol **Lihat Contoh Tampilan** membuka mode data fiktif lokal untuk
  mencoba tanpa menghubungkan Spreadsheet.
- UI Apps Script (`../Index.html`) tetap ada sebagai jalur cadangan bila
  frontend tidak terjangkau.
