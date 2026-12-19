/**
 * Versi: 1.2.0 - Nomor sertifikat rata tengah, 5 gaya huruf (font pairing), reposisi teks per elemen.
 *
 * Generator Sertifikat Massal — Aplikasi Guru Gratis.
 *
 * Satu salinan Spreadsheet = satu acara/kegiatan. Acara lain? Buat salinan
 * template terpisah agar daftar penerima dan pengaturannya tidak tercampur.
 *
 * Pasang dari kode sumber:
 * 1. Buat Spreadsheet baru, buka Ekstensi -> Apps Script.
 * 2. Salin berkas ini sebagai Code.gs dan Index.html ke proyek tersebut.
 * 3. Jalankan setupDatabase() satu kali (tabel dibuat otomatis).
 * 4. Terbitkan sebagai aplikasi web: Jalankan sebagai "Saya",
 *    akses "Siapa saja" — frontend statis (Cloudflare Pages) memanggil
 *    berkas ini sebagai API ber-PIN, jadi guru tidak perlu login Google
 *    di HP (menghindari error banyak akun Google tertaut).
 *    Panduan lengkap: docs/panduan-deploy.md di repo.
 *
 * Catatan v1.1.0: desain sendiri yang diunggah guru disimpan sebagai berkas
 * di Google Drive pemilik salinan (scope drive.file, hanya berkas yang dibuat
 * aplikasi ini). Karena scope baru, pemilik salinan lama perlu menyetujui
 * otorisasi ulang satu kali setelah memperbarui kode + appsscript.json.
 * Berkas Drive tidak dibuka publik; frontend mengambil gambarnya lewat
 * action getCustomDesign yang wajib PIN benar.
 */

const CONFIG = Object.freeze({
  APP_NAME: 'Generator Sertifikat Massal',
  APP_VERSION: '1.2.0',
  APP_DESCRIPTION: 'Buat sertifikat kegiatan, lomba, atau pelatihan untuk banyak penerima sekaligus dari satu daftar nama. Datanya tersimpan di Spreadsheet milik Bapak/Ibu sendiri.',
  FOOTER_LABEL: 'pakhusnul.id',
  FOOTER_URL: 'https://pakhusnul.id',
  SERIES_NAME: 'Aplikasi Guru Gratis',
  DEFAULT_ADMIN_PIN: '1234'
});

const SHEETS = Object.freeze({
  START: 'MULAI DI SINI',
  RECIPIENTS: 'PENERIMA',
  SETTINGS: 'PENGATURAN'
});

const HEADERS = Object.freeze({
  RECIPIENTS: ['id', 'nomor', 'nama', 'kategori', 'keterangan'],
  SETTINGS: ['kunci', 'nilai', 'keterangan']
});

// 3 desain CSS bawaan + 8 latar AI (berkas frontend/desain/) + desain sendiri.
const DESIGN_LIST = Object.freeze([
  'navy', 'hijau', 'marun',
  'ai-1', 'ai-2', 'ai-3', 'ai-4', 'ai-5', 'ai-6', 'ai-7', 'ai-8',
  'sendiri'
]);
const PUBLIC_SETTING_KEYS = Object.freeze([
  'nama_sekolah', 'judul_sertifikat', 'nama_kegiatan', 'teks_isi',
  'tempat_tanggal', 'nama_penandatangan', 'jabatan_penandatangan',
  'desain', 'pakai_nomor', 'awalan_nomor', 'nomor_mulai',
  'warna_teks', 'tampil_judul', 'tampil_isi', 'tampil_penandatangan',
  'geser_teks', 'font_pairing', 'posisi_elemen'
]);
// Lima pasangan huruf sertifikat (frontend memuatnya dari Google Fonts).
const FONT_PAIRING_LIST = Object.freeze(['klasik', 'modern', 'islami', 'ceria', 'premium']);
// Elemen teks yang bisa digeser satu-satu; offset persen halaman.
const ELEMEN_TEKS_LIST = Object.freeze([
  'sekolah', 'judul', 'nomor', 'penerima', 'isi', 'tanggal', 'penandatangan'
]);
const BATAS_GESER_X = 20; // kiri-kanan, persen lebar halaman
const BATAS_GESER_Y = 15; // naik-turun, persen tinggi halaman
// Batas unggah desain sendiri: 5 MB berkas asli (payload base64 lebih besar).
const CUSTOM_DESIGN_MAX_BYTES = 5 * 1024 * 1024;
const CUSTOM_DESIGN_MIME = Object.freeze(['image/png', 'image/jpeg']);

const DEFAULT_SETTINGS = Object.freeze([
  { kunci: 'nama_sekolah', nilai: 'SD Contoh Nusantara', keterangan: 'Nama sekolah atau lembaga penyelenggara' },
  { kunci: 'judul_sertifikat', nilai: 'Sertifikat Penghargaan', keterangan: 'Judul besar sertifikat, misalnya Sertifikat Penghargaan atau Sertifikat Keikutsertaan' },
  { kunci: 'nama_kegiatan', nilai: 'Lomba Membaca Puisi Antar Kelas', keterangan: 'Nama kegiatan atau acara pada salinan ini (satu salinan = satu acara)' },
  { kunci: 'teks_isi', nilai: 'Diberikan kepada {nama} atas partisipasinya sebagai {kategori} dalam kegiatan {kegiatan}.', keterangan: 'Isi sertifikat. Placeholder yang bisa dipakai: {nama}, {kategori}, {kegiatan}.' },
  { kunci: 'tempat_tanggal', nilai: 'Jakarta, 20 Desember 2026', keterangan: 'Tempat dan tanggal terbit sertifikat' },
  { kunci: 'nama_penandatangan', nilai: 'Bu Guru Contoh, S.Pd.', keterangan: 'Nama penandatangan sertifikat' },
  { kunci: 'jabatan_penandatangan', nilai: 'Kepala Sekolah', keterangan: 'Jabatan penandatangan' },
  { kunci: 'desain', nilai: 'navy', keterangan: 'Desain sertifikat: navy, hijau, marun, ai-1 sampai ai-8, atau sendiri' },
  { kunci: 'warna_teks', nilai: '#1a2433', keterangan: 'Warna teks di atas latar, format heksadesimal misalnya #1a2433' },
  { kunci: 'tampil_judul', nilai: true, keterangan: 'Tampilkan judul sertifikat (true/false)' },
  { kunci: 'tampil_isi', nilai: true, keterangan: 'Tampilkan teks isi sertifikat (true/false)' },
  { kunci: 'tampil_penandatangan', nilai: true, keterangan: 'Tampilkan blok penandatangan (true/false)' },
  { kunci: 'geser_teks', nilai: 0, keterangan: 'Geser blok teks naik/turun, -10 sampai 10 persen' },
  { kunci: 'font_pairing', nilai: 'klasik', keterangan: 'Gaya huruf sertifikat: klasik, modern, islami, ceria, atau premium' },
  { kunci: 'posisi_elemen', nilai: '{}', keterangan: 'Geser per elemen teks (JSON). Diatur dari aplikasi, jangan diubah manual.' },
  { kunci: 'desain_sendiri_file_id', nilai: '', keterangan: 'ID berkas desain sendiri di Drive pemilik salinan. Diisi otomatis saat unggah, jangan diubah.' },
  { kunci: 'desain_sendiri_nama', nilai: '', keterangan: 'Nama berkas desain sendiri yang diunggah. Diisi otomatis.' },
  { kunci: 'pakai_nomor', nilai: true, keterangan: 'Nomor sertifikat otomatis berurutan (true/false)' },
  { kunci: 'awalan_nomor', nilai: 'SERT/2026/', keterangan: 'Awalan nomor sertifikat, misalnya SERT/2026/' },
  { kunci: 'nomor_mulai', nilai: 1, keterangan: 'Nomor urut sertifikat pertama' },
  { kunci: 'admin_pin', nilai: CONFIG.DEFAULT_ADMIN_PIN, keterangan: 'PIN pengunci pengaturan. Segera ganti setelah pemasangan.' },
  { kunci: 'contoh_sudah_dibuat', nilai: false, keterangan: 'Penanda internal agar data contoh tidak dibuat ulang. Jangan diubah.' },
  { kunci: 'contoh_id_penerima', nilai: '', keterangan: 'Penanda internal data contoh. Jangan diubah.' }
]);

const DEMO_RECIPIENTS = Object.freeze([
  { nama: 'Alya Prameswari', kategori: 'Juara 1' },
  { nama: 'Bima Aditya', kategori: 'Juara 2' },
  { nama: 'Citra Lestari', kategori: 'Juara 3' },
  { nama: 'Dimas Prasetyo', kategori: 'Peserta' },
  { nama: 'Eka Nuraini', kategori: 'Peserta' },
  { nama: 'Fajar Ramadhan', kategori: 'Peserta' },
  { nama: 'Gita Maharani', kategori: 'Peserta' },
  { nama: 'Hadi Saputra', kategori: 'Panitia' }
]);

function doGet(e) {
  // Pemeriksaan koneksi frontend: ?action=ping membalas JSON info aplikasi
  // saja (tanpa data penerima), selain itu tampilkan UI Apps Script cadangan.
  if (e && e.parameter && e.parameter.action === 'ping') {
    return jsonOutput_({
      ok: true,
      data: { app: CONFIG.APP_NAME, version: CONFIG.APP_VERSION, series: CONFIG.SERIES_NAME }
    });
  }
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle(CONFIG.APP_NAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    // ALLOWALL agar aplikasi bisa di-embed (Google Sites/pakhusnul.id) tanpa layar kosong.
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* ------------------------- API untuk frontend ------------------------- */
/*
 * Frontend statis (Cloudflare Pages, folder frontend/) memanggil API ini
 * dengan fetch POST Content-Type text/plain (tanpa preflight CORS).
 * Format permintaan:  { action: 'bootstrap', pin: '1234', payload: {...} }
 * Format balasan:     { ok: true, data: ... } atau { ok: false, error: '...' }
 *
 * Deployment API: Jalankan sebagai pemilik salinan, akses "Siapa saja".
 * Karena tidak memakai login Google, SEMUA action data wajib PIN yang benar
 * (PIN yang sama dengan PIN pengaturan). Spreadsheet-nya sendiri tidak
 * dibagikan ke siapa pun; yang terbuka hanya endpoint ini dan ia menolak
 * permintaan tanpa PIN yang benar.
 */

function doPost(e) {
  try {
    const request = parseApiRequest_(e);
    const action = cleanText_(request.action, 40);
    if (action === 'ping') {
      return jsonOutput_({
        ok: true,
        data: { app: CONFIG.APP_NAME, version: CONFIG.APP_VERSION, series: CONFIG.SERIES_NAME }
      });
    }
    // PIN diverifikasi sebelum action apa pun menyentuh data.
    ensureReady_();
    assertAdminPin_(request.pin);
    const data = dispatchApiAction_(action, request.payload || {}, String(request.pin || ''));
    return jsonOutput_({ ok: true, data: data });
  } catch (error) {
    return jsonOutput_({ ok: false, error: safeApiError_(error) });
  }
}

function parseApiRequest_(e) {
  const raw = e && e.postData && e.postData.contents ? String(e.postData.contents) : '';
  if (!raw) throw new Error('Permintaan kosong. Periksa alamat API dan coba lagi.');
  // Batas longgar untuk unggah desain sendiri (maks 5 MB berkas, base64 ~6,7 juta karakter).
  if (raw.length > 7500000) throw new Error('Permintaan terlalu besar.');
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error('Format permintaan tidak dikenal.');
  }
  if (!parsed || typeof parsed !== 'object') throw new Error('Format permintaan tidak dikenal.');
  return parsed;
}

function dispatchApiAction_(action, payload, pin) {
  const input = payload && typeof payload === 'object' ? payload : {};
  switch (action) {
    case 'bootstrap':
    case 'getBootstrap':
      return getBootstrap();
    case 'listRecipients':
      return listRecipients();
    case 'getDashboard':
      return getDashboard();
    case 'addRecipientsBulk':
      return addRecipientsBulk(input.text);
    case 'importRecipients':
      return importRecipients(input.rows, input.mode, pin);
    case 'addRecipient':
      return addRecipient(input);
    case 'updateRecipient':
      return updateRecipient(input.id, input);
    case 'deleteRecipient':
      return deleteRecipient(input.id, pin);
    case 'saveSettings':
      return saveSettings(input, pin);
    case 'clearDemoData':
      return clearDemoData(pin);
    case 'uploadCustomDesign':
      return uploadCustomDesign(input, pin);
    case 'getCustomDesign':
      return getCustomDesign(pin);
    case 'deleteCustomDesign':
      return deleteCustomDesign(pin);
    default:
      throw new Error('Action tidak dikenal: ' + action);
  }
}

function jsonOutput_(object) {
  return ContentService
    .createTextOutput(JSON.stringify(object))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Pesan error untuk frontend: jelas, tanpa membocorkan isi Spreadsheet. */
function safeApiError_(error) {
  const message = error && error.message ? String(error.message) : '';
  if (!message) return 'Terjadi kesalahan di server. Coba lagi beberapa saat.';
  return message.slice(0, 300);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Membuat database secara otomatis: sheet, judul kolom, pengaturan awal,
 * dan data contoh. Idempoten — aman dijalankan berulang, data pengguna yang
 * sudah ada tidak ditimpa, dan data contoh yang sudah dihapus tidak dibuat lagi.
 */
function setupDatabase() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const spreadsheet = getSpreadsheet_();
    const startSheet = ensureSheet_(spreadsheet, SHEETS.START);
    const recipientsSheet = ensureSheet_(spreadsheet, SHEETS.RECIPIENTS);
    const settingsSheet = ensureSheet_(spreadsheet, SHEETS.SETTINGS);

    setupStartSheet_(startSheet);
    ensureHeaders_(recipientsSheet, HEADERS.RECIPIENTS);
    ensureHeaders_(settingsSheet, HEADERS.SETTINGS);
    ensureDefaultSettings_(settingsSheet);
    ensureDemoData_(recipientsSheet);

    formatSheet_(recipientsSheet, HEADERS.RECIPIENTS, [220, 80, 320, 200, 320]);
    formatSheet_(settingsSheet, HEADERS.SETTINGS, [200, 420, 520]);
    spreadsheet.setActiveSheet(startSheet);

    return { ok: true, message: 'Spreadsheet berhasil disiapkan.', appName: CONFIG.APP_NAME, version: CONFIG.APP_VERSION };
  } finally {
    lock.releaseLock();
  }
}

/** Alias kompatibilitas nama lama; gunakan setupDatabase() untuk pemasangan baru. */
function setupSpreadsheet() {
  return setupDatabase();
}

/** Data awal halaman. PIN admin tidak pernah dikirim ke browser. */
function getBootstrap() {
  ensureReady_();
  const settings = getSettingsMap_();
  const recipients = listRecipients_();
  const demoIds = getDemoRecipientIds_(settings);
  return {
    app: {
      name: CONFIG.APP_NAME,
      version: CONFIG.APP_VERSION,
      description: CONFIG.APP_DESCRIPTION,
      seriesName: CONFIG.SERIES_NAME,
      footerLabel: CONFIG.FOOTER_LABEL,
      footerUrl: CONFIG.FOOTER_URL
    },
    settings: pickPublicSettings_(settings),
    pinMasihBawaan: String(settings.admin_pin || '') === CONFIG.DEFAULT_ADMIN_PIN,
    adaDesainSendiri: Boolean(cleanText_(settings.desain_sendiri_file_id, 200)),
    namaDesainSendiri: cleanText_(settings.desain_sendiri_nama, 160),
    recipients: recipients,
    adaDataContoh: recipients.some(function(r) { return demoIds.indexOf(r.id) !== -1; })
  };
}

function listRecipients() {
  ensureReady_();
  return listRecipients_();
}

/** Ringkasan dashboard: total, per kategori, dan acara saat ini. */
function getDashboard() {
  ensureReady_();
  const settings = pickPublicSettings_(getSettingsMap_());
  const recipients = listRecipients_();
  const perKategoriMap = {};
  recipients.forEach(function(recipient) {
    const kategori = recipient.kategori || 'Tanpa kategori';
    perKategoriMap[kategori] = (perKategoriMap[kategori] || 0) + 1;
  });
  const perKategori = Object.keys(perKategoriMap)
    .map(function(kategori) { return { kategori: kategori, jumlah: perKategoriMap[kategori] }; })
    .sort(function(a, b) { return b.jumlah - a.jumlah || a.kategori.localeCompare(b.kategori); });
  return {
    totalPenerima: recipients.length,
    totalKategori: perKategori.length,
    namaKegiatan: settings.nama_kegiatan || '',
    judulSertifikat: settings.judul_sertifikat || '',
    desain: settings.desain || 'navy',
    perKategori: perKategori,
    penerimaTerbaru: recipients.slice(-5).reverse()
  };
}

/**
 * Tambah banyak penerima dari teks tempel, satu nama per baris.
 * Format diterima: "Nama", "1. Nama", "Nama | kategori",
 * "Nama | kategori | keterangan", atau dipisah tab. Nama yang sudah
 * ada (dengan kategori yang sama) dilewati.
 */
function addRecipientsBulk(text) {
  const rawText = String(text == null ? '' : text);
  if (!rawText.trim()) throw new Error('Tempel daftar nama penerima terlebih dahulu, satu nama per baris.');
  if (rawText.length > 30000) throw new Error('Daftar nama terlalu panjang. Tempel maksimal sekitar 300 nama sekali jalan.');

  ensureReady_();
  let result = null;
  withLock_(function() {
    const existing = listRecipients_();
    const existingKeys = {};
    const usedNumbers = {};
    let nextNumber = 1;
    existing.forEach(function(recipient) {
      existingKeys[recipientKey_(recipient.nama, recipient.kategori)] = true;
      usedNumbers[recipient.nomor] = true;
      if (recipient.nomor >= nextNumber) nextNumber = recipient.nomor + 1;
    });

    const newRows = [];
    let skipped = 0;
    parseRecipientLines_(rawText).forEach(function(entry) {
      const key = recipientKey_(entry.nama, entry.kategori);
      if (existingKeys[key]) { skipped++; return; }
      existingKeys[key] = true;

      let nomor = entry.nomor;
      if (!nomor || usedNumbers[nomor]) {
        while (usedNumbers[nextNumber]) nextNumber++;
        nomor = nextNumber;
      }
      usedNumbers[nomor] = true;
      if (nomor >= nextNumber) nextNumber = nomor + 1;

      newRows.push(objectToRow_(HEADERS.RECIPIENTS, {
        id: Utilities.getUuid(), nomor: nomor, nama: entry.nama,
        kategori: entry.kategori, keterangan: entry.keterangan
      }));
    });

    if (newRows.length) {
      const sheet = getSheet_(SHEETS.RECIPIENTS);
      const startRow = Math.max(sheet.getLastRow() + 1, 2);
      sheet.getRange(startRow, 1, newRows.length, HEADERS.RECIPIENTS.length).setValues(newRows);
    }
    result = { ok: true, ditambahkan: newRows.length, dilewati: skipped, recipients: listRecipients_() };
  });
  return result;
}

/**
 * Impor penerima dari Excel/CSV yang sudah dibaca dan dipratinjau di browser.
 * rows: [{ nomor, nama, kategori, keterangan }]. mode: 'tambah' atau 'ganti'.
 * - tambah: nama+kategori yang sudah ada dilewati.
 * - ganti: daftar diganti seluruhnya (membutuhkan PIN); penerima dengan
 *   nama+kategori yang sama mempertahankan id-nya.
 */
function importRecipients(rows, mode, currentPin) {
  const rawRows = Array.isArray(rows) ? rows : [];
  if (!rawRows.length) throw new Error('Tidak ada baris penerima yang bisa diimpor dari berkas itu.');
  if (rawRows.length > 500) throw new Error('Berkas berisi lebih dari 500 penerima. Pecah impor menjadi beberapa bagian.');
  const cleanMode = cleanText_(mode, 10) || 'tambah';
  if (cleanMode !== 'tambah' && cleanMode !== 'ganti') {
    throw new Error('Mode impor tidak dikenal. Pilih Tambahkan ke daftar atau Ganti seluruh daftar.');
  }

  const seenKeys = {};
  const entries = [];
  let duplicateInFile = 0;
  rawRows.forEach(function(row) {
    const entry = row || {};
    const nama = cleanText_(entry.nama, 120);
    if (!nama) return;
    const kategori = cleanText_(entry.kategori, 80);
    const key = recipientKey_(nama, kategori);
    if (seenKeys[key]) { duplicateInFile++; return; }
    seenKeys[key] = true;
    let nomor = 0;
    try { nomor = parseOptionalNumber_(entry.nomor); } catch (error) { nomor = 0; }
    entries.push({
      nomor: nomor, nama: nama, kategori: kategori,
      keterangan: cleanText_(entry.keterangan, 300)
    });
  });
  if (!entries.length) throw new Error('Tidak ada nama penerima yang terbaca dari berkas itu. Periksa kolom Nama.');

  ensureReady_();
  let result = null;
  withLock_(function() {
    if (cleanMode === 'ganti') assertAdminPin_(currentPin);

    const existing = listRecipients_();
    const existingByKey = {};
    existing.forEach(function(recipient) {
      existingByKey[recipientKey_(recipient.nama, recipient.kategori)] = recipient;
    });

    const sheet = getSheet_(SHEETS.RECIPIENTS);
    let added = 0;
    let updated = 0;
    let skipped = 0;
    let deleted = 0;

    if (cleanMode === 'ganti') {
      const importedKeys = {};
      entries.forEach(function(entry) { importedKeys[recipientKey_(entry.nama, entry.kategori)] = true; });
      const removed = existing.filter(function(recipient) {
        return !importedKeys[recipientKey_(recipient.nama, recipient.kategori)];
      });
      if (removed.length) {
        const removedIds = {};
        removed.forEach(function(recipient) { removedIds[recipient.id] = true; });
        const values = sheet.getDataRange().getValues();
        const idColumn = HEADERS.RECIPIENTS.indexOf('id');
        for (let index = values.length - 1; index >= 1; index--) {
          if (removedIds[String(values[index][idColumn])]) {
            sheet.deleteRow(index + 1);
            deleted++;
          }
        }
        removed.forEach(function(recipient) { removeDemoRecipientId_(recipient.id); });
      }
    }

    const kept = cleanMode === 'ganti'
      ? existing.filter(function(recipient) {
          return entries.some(function(entry) {
            return recipientKey_(entry.nama, entry.kategori) ===
              recipientKey_(recipient.nama, recipient.kategori);
          });
        })
      : existing;
    const usedNumbers = {};
    let nextNumber = 1;
    kept.forEach(function(recipient) {
      usedNumbers[recipient.nomor] = true;
      if (recipient.nomor >= nextNumber) nextNumber = recipient.nomor + 1;
    });

    const newRows = [];
    entries.forEach(function(entry) {
      const match = existingByKey[recipientKey_(entry.nama, entry.kategori)];
      if (match && cleanMode === 'tambah') { skipped++; return; }

      if (match && cleanMode === 'ganti') {
        let nomor = entry.nomor;
        if (!nomor || (usedNumbers[nomor] && nomor !== match.nomor)) nomor = match.nomor;
        if (nomor !== match.nomor) {
          delete usedNumbers[match.nomor];
          usedNumbers[nomor] = true;
        }
        const rowNumber = findRecipientRowNumber_(sheet, match.id);
        if (rowNumber) {
          sheet.getRange(rowNumber, 1, 1, HEADERS.RECIPIENTS.length).setValues([
            objectToRow_(HEADERS.RECIPIENTS, {
              id: match.id, nomor: nomor, nama: match.nama,
              kategori: match.kategori,
              keterangan: entry.keterangan || match.keterangan
            })
          ]);
          updated++;
        }
        return;
      }

      let nomorBaru = entry.nomor;
      if (!nomorBaru || usedNumbers[nomorBaru]) {
        while (usedNumbers[nextNumber]) nextNumber++;
        nomorBaru = nextNumber;
      }
      usedNumbers[nomorBaru] = true;
      if (nomorBaru >= nextNumber) nextNumber = nomorBaru + 1;
      newRows.push(objectToRow_(HEADERS.RECIPIENTS, {
        id: Utilities.getUuid(), nomor: nomorBaru, nama: entry.nama,
        kategori: entry.kategori, keterangan: entry.keterangan
      }));
      added++;
    });

    if (newRows.length) {
      const startRow = Math.max(sheet.getLastRow() + 1, 2);
      sheet.getRange(startRow, 1, newRows.length, HEADERS.RECIPIENTS.length).setValues(newRows);
    }

    result = {
      ok: true, mode: cleanMode, ditambahkan: added, diperbarui: updated,
      dilewati: skipped, duplikatDiBerkas: duplicateInFile, dihapus: deleted,
      recipients: listRecipients_()
    };
  });
  return result;
}

function addRecipient(payload) {
  const input = payload || {};
  const nama = requireText_(input.nama, 'Nama penerima', 120);
  const kategori = cleanText_(input.kategori, 80);
  const keterangan = cleanText_(input.keterangan, 300);
  const requestedNumber = parseOptionalNumber_(input.nomor);
  ensureReady_();
  let created = null;
  withLock_(function() {
    const existing = listRecipients_();
    assertRecipientAvailable_(existing, nama, kategori, '');
    const nomor = resolveRecipientNumber_(existing, requestedNumber, '');
    created = {
      id: Utilities.getUuid(), nomor: nomor, nama: nama,
      kategori: kategori, keterangan: keterangan
    };
    appendObjectRow_(SHEETS.RECIPIENTS, HEADERS.RECIPIENTS, created);
  });
  return { ok: true, recipient: created, recipients: listRecipients_() };
}

function updateRecipient(id, payload) {
  const input = payload || {};
  const cleanId = cleanText_(id, 80);
  if (!cleanId) throw new Error('Penerima tidak ditemukan.');
  const nama = requireText_(input.nama, 'Nama penerima', 120);
  const kategori = cleanText_(input.kategori, 80);
  const keterangan = cleanText_(input.keterangan, 300);
  const requestedNumber = parseOptionalNumber_(input.nomor);
  ensureReady_();
  let updated = null;
  withLock_(function() {
    const existing = listRecipients_();
    const current = existing.filter(function(r) { return r.id === cleanId; })[0];
    if (!current) throw new Error('Penerima tidak ditemukan. Muat ulang halaman lalu coba lagi.');
    assertRecipientAvailable_(existing, nama, kategori, cleanId);
    const nomor = requestedNumber
      ? resolveRecipientNumber_(existing, requestedNumber, cleanId)
      : current.nomor;
    updated = {
      id: cleanId, nomor: nomor, nama: nama, kategori: kategori, keterangan: keterangan
    };
    const sheet = getSheet_(SHEETS.RECIPIENTS);
    const rowNumber = findRecipientRowNumber_(sheet, cleanId);
    if (!rowNumber) throw new Error('Penerima tidak ditemukan. Muat ulang halaman lalu coba lagi.');
    sheet.getRange(rowNumber, 1, 1, HEADERS.RECIPIENTS.length)
      .setValues([objectToRow_(HEADERS.RECIPIENTS, updated)]);
  });
  return { ok: true, recipient: updated, recipients: listRecipients_() };
}

/** Menghapus penerima membutuhkan PIN yang benar. */
function deleteRecipient(id, currentPin) {
  const cleanId = cleanText_(id, 80);
  if (!cleanId) throw new Error('Penerima tidak ditemukan.');
  ensureReady_();
  withLock_(function() {
    assertAdminPin_(currentPin);
    const sheet = getSheet_(SHEETS.RECIPIENTS);
    const rowNumber = findRecipientRowNumber_(sheet, cleanId);
    if (!rowNumber) throw new Error('Penerima tidak ditemukan. Muat ulang halaman lalu coba lagi.');
    sheet.deleteRow(rowNumber);
    removeDemoRecipientId_(cleanId);
  });
  return { ok: true, recipients: listRecipients_() };
}

/** Menyimpan pengaturan acara + penandatangan; membutuhkan PIN yang benar. */
function saveSettings(payload, currentPin) {
  const input = payload || {};
  ensureReady_();
  let saved = null;
  withLock_(function() {
    assertAdminPin_(currentPin);
    const desain = cleanText_(input.desain, 20) || 'navy';
    if (DESIGN_LIST.indexOf(desain) === -1) {
      throw new Error('Desain sertifikat tidak dikenal. Pilih salah satu desain dari galeri.');
    }
    if (desain === 'sendiri' && !cleanText_(getSettingsMap_().desain_sendiri_file_id, 200)) {
      throw new Error('Desain sendiri belum diunggah. Unggah gambar latar terlebih dahulu, lalu pilih Desain Sendiri.');
    }
    const warnaTeks = cleanText_(input.warna_teks, 20) || '#1a2433';
    if (!/^#[0-9a-fA-F]{6}$/.test(warnaTeks)) {
      throw new Error('Warna teks tidak dikenal. Pilih warna dari pilihan yang tersedia.');
    }
    let geserTeks = Number(input.geser_teks);
    if (input.geser_teks === '' || input.geser_teks == null) geserTeks = 0;
    if (!isFinite(geserTeks) || geserTeks < -10 || geserTeks > 10) {
      throw new Error('Geser blok teks harus antara -10 dan 10 persen.');
    }
    geserTeks = Math.round(geserTeks);
    const fontPairing = cleanText_(input.font_pairing, 20) || 'klasik';
    if (FONT_PAIRING_LIST.indexOf(fontPairing) === -1) {
      throw new Error('Gaya huruf tidak dikenal. Pilih salah satu gaya huruf yang tersedia.');
    }
    const posisiElemen = normalisasiPosisiElemen_(input.posisi_elemen, true);
    const nomorMulai = parseOptionalNumber_(input.nomor_mulai);
    const updates = {
      nama_sekolah: requireText_(input.nama_sekolah, 'Nama sekolah/lembaga', 160),
      judul_sertifikat: requireText_(input.judul_sertifikat, 'Judul sertifikat', 120),
      nama_kegiatan: requireText_(input.nama_kegiatan, 'Nama kegiatan', 200),
      teks_isi: requireText_(input.teks_isi, 'Teks isi sertifikat', 600),
      tempat_tanggal: cleanText_(input.tempat_tanggal, 120),
      nama_penandatangan: cleanText_(input.nama_penandatangan, 120),
      jabatan_penandatangan: cleanText_(input.jabatan_penandatangan, 120),
      desain: desain,
      warna_teks: warnaTeks.toLowerCase(),
      tampil_judul: input.tampil_judul === undefined ? true : toBoolean_(input.tampil_judul),
      tampil_isi: input.tampil_isi === undefined ? true : toBoolean_(input.tampil_isi),
      tampil_penandatangan: input.tampil_penandatangan === undefined ? true : toBoolean_(input.tampil_penandatangan),
      geser_teks: geserTeks,
      font_pairing: fontPairing,
      posisi_elemen: JSON.stringify(posisiElemen),
      pakai_nomor: toBoolean_(input.pakai_nomor),
      awalan_nomor: cleanText_(input.awalan_nomor, 60),
      nomor_mulai: nomorMulai || 1
    };
    Object.keys(updates).forEach(function(key) { upsertSetting_(key, updates[key]); });

    const pinBaru = cleanText_(input.pin_baru, 40);
    if (pinBaru) {
      if (pinBaru.length < 4) throw new Error('PIN baru minimal 4 karakter.');
      upsertSetting_('admin_pin', pinBaru);
    }
    saved = pickPublicSettings_(getSettingsMap_());
  });
  const settings = getSettingsMap_();
  return {
    ok: true, settings: saved,
    pinMasihBawaan: String(settings.admin_pin || '') === CONFIG.DEFAULT_ADMIN_PIN
  };
}

/**
 * Mengunggah desain sendiri (latar PNG/JPG A4 landscape) ke Google Drive
 * pemilik salinan. Membutuhkan PIN yang benar. Berkas tidak dibagikan ke
 * siapa pun; frontend mengambilnya kembali lewat getCustomDesign ber-PIN.
 * payload: { namaBerkas, mimeType, dataBase64 }
 */
function uploadCustomDesign(payload, currentPin) {
  const input = payload || {};
  ensureReady_();
  let result = null;
  withLock_(function() {
    assertAdminPin_(currentPin);
    const mimeType = cleanText_(input.mimeType, 40).toLowerCase();
    if (CUSTOM_DESIGN_MIME.indexOf(mimeType) === -1) {
      throw new Error('Desain sendiri harus berkas PNG atau JPG. Ekspor ulang dari Canva sebagai PNG lalu unggah lagi.');
    }
    const dataBase64 = String(input.dataBase64 || '').replace(/\s/g, '');
    if (!dataBase64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(dataBase64)) {
      throw new Error('Berkas desain tidak terbaca. Pilih berkas PNG/JPG lalu coba lagi.');
    }
    const perkiraanBytes = Math.floor(dataBase64.length * 3 / 4);
    if (perkiraanBytes > CUSTOM_DESIGN_MAX_BYTES) {
      throw new Error('Berkas desain terlalu besar (maksimal 5 MB). Perkecil ukuran ekspor, misalnya lebar 1754 piksel, lalu unggah lagi.');
    }
    let bytes;
    try {
      bytes = Utilities.base64Decode(dataBase64);
    } catch (error) {
      throw new Error('Berkas desain tidak terbaca. Pilih berkas PNG/JPG lalu coba lagi.');
    }
    if (!bytes || bytes.length > CUSTOM_DESIGN_MAX_BYTES) {
      throw new Error('Berkas desain terlalu besar (maksimal 5 MB). Perkecil ukuran ekspor lalu unggah lagi.');
    }
    // Periksa tanda awal berkas agar tipe tidak bisa dipalsukan dari nama/mime.
    const byteAt = function(index) { return bytes[index] & 0xff; };
    const isPng = bytes.length > 8 && byteAt(0) === 0x89 && byteAt(1) === 0x50 &&
      byteAt(2) === 0x4e && byteAt(3) === 0x47;
    const isJpeg = bytes.length > 3 && byteAt(0) === 0xff && byteAt(1) === 0xd8 && byteAt(2) === 0xff;
    if ((mimeType === 'image/png' && !isPng) || (mimeType === 'image/jpeg' && !isJpeg)) {
      throw new Error('Isi berkas tidak sesuai PNG/JPG. Ekspor ulang desain sebagai PNG atau JPG lalu unggah lagi.');
    }
    const namaBerkas = cleanText_(input.namaBerkas, 120) ||
      ('desain-sertifikat-sendiri' + (mimeType === 'image/png' ? '.png' : '.jpg'));
    const blob = Utilities.newBlob(bytes, mimeType, namaBerkas);
    const file = DriveApp.createFile(blob);
    const settingsLama = getSettingsMap_();
    const fileIdLama = cleanText_(settingsLama.desain_sendiri_file_id, 200);
    upsertSetting_('desain_sendiri_file_id', file.getId());
    upsertSetting_('desain_sendiri_nama', namaBerkas);
    upsertSetting_('desain', 'sendiri');
    // Berkas lama dibuang ke sampah Drive agar tidak menumpuk; gagal tidak fatal.
    if (fileIdLama && fileIdLama !== file.getId()) {
      try { DriveApp.getFileById(fileIdLama).setTrashed(true); } catch (error) { /* abaikan */ }
    }
    result = {
      ok: true,
      adaDesainSendiri: true,
      namaDesainSendiri: namaBerkas,
      settings: pickPublicSettings_(getSettingsMap_())
    };
  });
  return result;
}

/** Mengambil gambar desain sendiri sebagai data URI; wajib PIN benar. */
function getCustomDesign(currentPin) {
  ensureReady_();
  assertAdminPin_(currentPin);
  const settings = getSettingsMap_();
  const fileId = cleanText_(settings.desain_sendiri_file_id, 200);
  if (!fileId) {
    throw new Error('Desain sendiri belum diunggah. Unggah gambar latar terlebih dahulu.');
  }
  let blob;
  try {
    blob = DriveApp.getFileById(fileId).getBlob();
  } catch (error) {
    throw new Error('Berkas desain sendiri tidak ditemukan di Drive. Unggah ulang gambar latarnya.');
  }
  const mimeType = String(blob.getContentType() || '').toLowerCase();
  if (CUSTOM_DESIGN_MIME.indexOf(mimeType) === -1) {
    throw new Error('Berkas desain sendiri di Drive bukan PNG/JPG. Unggah ulang gambar latarnya.');
  }
  const bytes = blob.getBytes();
  if (bytes.length > CUSTOM_DESIGN_MAX_BYTES) {
    throw new Error('Berkas desain sendiri lebih dari 5 MB. Unggah ulang versi yang lebih kecil.');
  }
  return {
    ok: true,
    namaDesainSendiri: cleanText_(settings.desain_sendiri_nama, 160),
    dataUri: 'data:' + mimeType + ';base64,' + Utilities.base64Encode(bytes)
  };
}

/** Menghapus desain sendiri dari Drive pemilik salinan; wajib PIN benar. */
function deleteCustomDesign(currentPin) {
  ensureReady_();
  let result = null;
  withLock_(function() {
    assertAdminPin_(currentPin);
    const settings = getSettingsMap_();
    const fileId = cleanText_(settings.desain_sendiri_file_id, 200);
    if (fileId) {
      try { DriveApp.getFileById(fileId).setTrashed(true); } catch (error) { /* sudah hilang, lanjut */ }
    }
    upsertSetting_('desain_sendiri_file_id', '');
    upsertSetting_('desain_sendiri_nama', '');
    if (cleanText_(settings.desain, 20) === 'sendiri') upsertSetting_('desain', 'navy');
    result = {
      ok: true,
      adaDesainSendiri: false,
      namaDesainSendiri: '',
      settings: pickPublicSettings_(getSettingsMap_())
    };
  });
  return result;
}

/** Menghapus data contoh fiktif; membutuhkan PIN yang benar. */
function clearDemoData(currentPin) {
  ensureReady_();
  let removed = 0;
  withLock_(function() {
    assertAdminPin_(currentPin);
    const settings = getSettingsMap_();
    const demoIds = getDemoRecipientIds_(settings);
    if (demoIds.length) {
      const sheet = getSheet_(SHEETS.RECIPIENTS);
      const values = sheet.getDataRange().getValues();
      const idColumn = HEADERS.RECIPIENTS.indexOf('id');
      const demoSet = {};
      demoIds.forEach(function(id) { demoSet[id] = true; });
      for (let index = values.length - 1; index >= 1; index--) {
        if (demoSet[String(values[index][idColumn])]) {
          sheet.deleteRow(index + 1);
          removed++;
        }
      }
    }
    upsertSetting_('contoh_id_penerima', '');
    upsertSetting_('contoh_sudah_dibuat', true);
  });
  return { ok: true, dihapus: removed, recipients: listRecipients_() };
}

function ensureDemoData_(recipientsSheet) {
  const settings = getSettingsMap_();
  if (toBoolean_(settings.contoh_sudah_dibuat)) return;
  if (recipientsSheet.getLastRow() > 1) {
    upsertSetting_('contoh_sudah_dibuat', true);
    return;
  }
  const ids = [];
  const rows = DEMO_RECIPIENTS.map(function(demo, index) {
    const id = Utilities.getUuid();
    ids.push(id);
    return objectToRow_(HEADERS.RECIPIENTS, {
      id: id, nomor: index + 1, nama: demo.nama,
      kategori: demo.kategori, keterangan: 'Data contoh, silakan dihapus'
    });
  });
  recipientsSheet.getRange(2, 1, rows.length, HEADERS.RECIPIENTS.length).setValues(rows);
  upsertSetting_('contoh_id_penerima', ids.join(','));
  upsertSetting_('contoh_sudah_dibuat', true);
}

function getDemoRecipientIds_(settings) {
  const raw = String((settings || {}).contoh_id_penerima || '');
  return raw ? raw.split(',').map(function(id) { return id.trim(); }).filter(Boolean) : [];
}

function removeDemoRecipientId_(recipientId) {
  const settings = getSettingsMap_();
  const ids = getDemoRecipientIds_(settings).filter(function(id) { return id !== recipientId; });
  upsertSetting_('contoh_id_penerima', ids.join(','));
}

/* ------------------------------ Pembantu ------------------------------ */

function getSpreadsheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error('Aplikasi harus dipasang dari Ekstensi -> Apps Script pada Spreadsheet salinan Bapak/Ibu.');
  }
  return spreadsheet;
}

function getSheet_(name) {
  const sheet = getSpreadsheet_().getSheetByName(name);
  if (!sheet) throw new Error('Sheet ' + name + ' belum ada. Jalankan setupDatabase() terlebih dahulu.');
  return sheet;
}

function ensureSheet_(spreadsheet, name) {
  return spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
}

function ensureReady_() {
  const spreadsheet = getSpreadsheet_();
  const missing = [SHEETS.RECIPIENTS, SHEETS.SETTINGS].filter(function(name) {
    return !spreadsheet.getSheetByName(name);
  });
  if (missing.length) setupDatabase();
}

function ensureHeaders_(sheet, headers) {
  const current = sheet.getRange(1, 1, 1, headers.length).getValues()[0]
    .map(function(value) { return String(value || '').trim(); });
  const matches = headers.every(function(header, index) { return current[index] === header; });
  if (!matches) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  sheet.setFrozenRows(1);
}

function setupStartSheet_(sheet) {
  const lines = [
    ['Generator Sertifikat Massal — Aplikasi Guru Gratis'],
    [''],
    ['Selamat datang, Bapak/Ibu. Spreadsheet ini adalah database sertifikat acara Bapak/Ibu sendiri.'],
    ['Satu salinan Spreadsheet = satu acara/kegiatan. Acara lain, buat salinan template terpisah.'],
    [''],
    ['Cara memakai:'],
    ['1. Buka aplikasi Generator Sertifikat Massal dari alamat frontend yang dibagikan.'],
    ['2. Hubungkan dengan URL deployment Apps Script salinan ini dan PIN. PIN bawaan 1234, segera ganti.'],
    ['3. Isi pengaturan acara dan penandatangan di tab Acara.'],
    ['4. Tambahkan penerima lewat import Excel/CSV, tempel daftar nama, atau tambah manual.'],
    ['5. Pilih desain (11 desain bawaan atau unggah desain sendiri dari Canva), atur teksnya, periksa pratinjau, lalu cetak semua sertifikat sekaligus atau per penerima.'],
    [''],
    ['Data contoh fiktif tersedia untuk mencoba dan bisa dihapus dari aplikasi.'],
    ['Jangan mengubah judul kolom pada sheet PENERIMA dan PENGATURAN.'],
    [''],
    ['pakhusnul.id']
  ];
  sheet.getRange(1, 1, lines.length, 1).setValues(lines);
  sheet.setColumnWidth(1, 760);
  sheet.getRange(1, 1).setFontSize(16).setFontWeight('bold');
}

function ensureDefaultSettings_(sheet) {
  const existing = {};
  readRows_(SHEETS.SETTINGS, HEADERS.SETTINGS).forEach(function(row) {
    if (row.kunci) existing[String(row.kunci)] = true;
  });
  const missing = DEFAULT_SETTINGS.filter(function(setting) {
    return !existing[setting.kunci];
  });
  if (missing.length) {
    const startRow = Math.max(sheet.getLastRow() + 1, 2);
    sheet.getRange(startRow, 1, missing.length, HEADERS.SETTINGS.length)
      .setValues(missing.map(function(setting) {
        return objectToRow_(HEADERS.SETTINGS, setting);
      }));
  }
}

function formatSheet_(sheet, headers, widths) {
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#16365c')
    .setFontColor('#ffffff');
  widths.forEach(function(width, index) { sheet.setColumnWidth(index + 1, width); });
}

function readRows_(sheetName, headers) {
  const sheet = getSheet_(sheetName);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, headers.length).getValues()
    .filter(function(row) {
      return row.some(function(value) { return String(value == null ? '' : value).trim() !== ''; });
    })
    .map(function(row) { return rowToObject_(headers, row); });
}

function appendObjectRow_(sheetName, headers, object) {
  const sheet = getSheet_(sheetName);
  const row = Math.max(sheet.getLastRow() + 1, 2);
  sheet.getRange(row, 1, 1, headers.length).setValues([objectToRow_(headers, object)]);
}

function rowToObject_(headers, row) {
  const object = {};
  headers.forEach(function(header, index) { object[header] = row[index]; });
  return object;
}

function objectToRow_(headers, object) {
  return headers.map(function(header) { return safeCellValue_(object[header]); });
}

/** Mencegah formula injection: nilai diawali = + - @ disimpan sebagai teks. */
function safeCellValue_(value) {
  if (typeof value === 'string' && /^[=+\-@]/.test(value)) return "'" + value;
  return value == null ? '' : value;
}

/** Kebalikan safeCellValue_ saat membaca kembali dari sheet. */
function unsafeCellValue_(value) {
  if (typeof value === 'string' && /^'[=+\-@]/.test(value)) return value.slice(1);
  return value;
}

function getSettingsMap_() {
  const settings = {};
  readRows_(SHEETS.SETTINGS, HEADERS.SETTINGS).forEach(function(row) {
    if (row.kunci) settings[String(row.kunci)] = unsafeCellValue_(row.nilai);
  });
  return settings;
}

/**
 * Menormalisasi offset per elemen. Bentuk simpan di sheet: JSON string,
 * misalnya {"judul":{"x":2,"y":-3}}. Mode ketat (simpan) menolak elemen
 * tidak dikenal / angka di luar batas; mode baca membuang yang rusak.
 */
function normalisasiPosisiElemen_(value, ketat) {
  let obj = value;
  if (obj === undefined || obj === null || obj === '') return {};
  if (typeof obj === 'string') {
    try { obj = JSON.parse(obj); }
    catch (error) {
      if (ketat) throw new Error('Posisi elemen tidak terbaca. Atur ulang geser elemen lalu simpan lagi.');
      return {};
    }
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    if (ketat) throw new Error('Posisi elemen tidak terbaca. Atur ulang geser elemen lalu simpan lagi.');
    return {};
  }
  const hasil = {};
  Object.keys(obj).forEach(function(kunci) {
    if (ELEMEN_TEKS_LIST.indexOf(kunci) === -1) {
      if (ketat) throw new Error('Elemen teks tidak dikenal: ' + kunci + '.');
      return;
    }
    const item = obj[kunci] || {};
    const x = Number(item.x);
    const y = Number(item.y);
    if (!isFinite(x) || !isFinite(y) ||
        x < -BATAS_GESER_X || x > BATAS_GESER_X ||
        y < -BATAS_GESER_Y || y > BATAS_GESER_Y) {
      if (ketat) {
        throw new Error('Geser elemen harus kiri-kanan -20 sampai 20 dan naik-turun -15 sampai 15 persen.');
      }
      return;
    }
    const bulatX = Math.round(x);
    const bulatY = Math.round(y);
    if (bulatX || bulatY) hasil[kunci] = { x: bulatX, y: bulatY };
  });
  return hasil;
}

function pickPublicSettings_(settings) {
  const picked = {};
  PUBLIC_SETTING_KEYS.forEach(function(key) {
    let value = settings[key];
    if (key === 'pakai_nomor') value = value === undefined ? true : toBoolean_(value);
    if (key === 'nomor_mulai') value = Number(value) || 1;
    // Salinan lama belum punya kunci teks v1.1.0; beri nilai bawaan yang aman.
    if (key === 'warna_teks' && !/^#[0-9a-fA-F]{6}$/.test(String(value || ''))) value = '#1a2433';
    if (key === 'tampil_judul' || key === 'tampil_isi' || key === 'tampil_penandatangan') {
      value = value === undefined ? true : toBoolean_(value);
    }
    if (key === 'geser_teks') {
      value = Number(value);
      if (!isFinite(value) || value < -10 || value > 10) value = 0;
    }
    if (key === 'desain' && DESIGN_LIST.indexOf(String(value || '')) === -1) value = 'navy';
    // Salinan lama belum punya kunci v1.2.0; beri nilai bawaan yang aman.
    if (key === 'font_pairing' && FONT_PAIRING_LIST.indexOf(String(value || '')) === -1) value = 'klasik';
    if (key === 'posisi_elemen') value = normalisasiPosisiElemen_(value, false);
    picked[key] = value == null ? '' : value;
  });
  return picked;
}

function upsertSetting_(key, value) {
  const sheet = getSheet_(SHEETS.SETTINGS);
  const values = sheet.getDataRange().getValues();
  const keyColumn = HEADERS.SETTINGS.indexOf('kunci');
  const valueColumn = HEADERS.SETTINGS.indexOf('nilai');
  for (let index = 1; index < values.length; index++) {
    if (String(values[index][keyColumn]) === key) {
      sheet.getRange(index + 1, valueColumn + 1).setValue(safeCellValue_(value));
      return;
    }
  }
  const row = Math.max(sheet.getLastRow() + 1, 2);
  sheet.getRange(row, 1, 1, HEADERS.SETTINGS.length)
    .setValues([objectToRow_(HEADERS.SETTINGS, { kunci: key, nilai: value, keterangan: '' })]);
}

function assertAdminPin_(pin) {
  const settings = getSettingsMap_();
  const expected = String(settings.admin_pin == null ? '' : settings.admin_pin);
  if (!expected || String(pin == null ? '' : pin) !== expected) {
    throw new Error('PIN salah. Periksa PIN aplikasi Bapak/Ibu lalu coba lagi.');
  }
}

function withLock_(callback) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return callback();
  } finally {
    lock.releaseLock();
  }
}

function listRecipients_() {
  return readRows_(SHEETS.RECIPIENTS, HEADERS.RECIPIENTS)
    .map(function(row) {
      return {
        id: String(row.id || ''),
        nomor: Number(row.nomor) || 0,
        nama: String(unsafeCellValue_(row.nama) || ''),
        kategori: String(unsafeCellValue_(row.kategori) || ''),
        keterangan: String(unsafeCellValue_(row.keterangan) || '')
      };
    })
    .filter(function(recipient) { return recipient.id && recipient.nama; })
    .sort(function(a, b) {
      return (a.nomor - b.nomor) || a.nama.localeCompare(b.nama);
    });
}

function recipientKey_(nama, kategori) {
  return String(nama || '').trim().toLowerCase() + '|' +
    String(kategori || '').trim().toLowerCase();
}

function parseRecipientLines_(text) {
  return String(text).split(/\r?\n/)
    .map(function(line) { return line.trim(); })
    .filter(Boolean)
    .map(function(line) {
      let nomor = 0;
      let rest = line;
      const numbered = rest.match(/^(\d{1,4})\s*[.)]\s+(.*)$/);
      if (numbered) {
        nomor = Number(numbered[1]) || 0;
        rest = numbered[2].trim();
      }
      const parts = rest.split(/\t|\|/).map(function(part) { return part.trim(); });
      return {
        nomor: nomor,
        nama: cleanText_(parts[0], 120),
        kategori: cleanText_(parts[1] || '', 80),
        keterangan: cleanText_(parts.slice(2).join(' | '), 300)
      };
    })
    .filter(function(entry) { return entry.nama; });
}

function assertRecipientAvailable_(recipients, nama, kategori, exceptId) {
  const key = recipientKey_(nama, kategori);
  const duplicate = recipients.some(function(recipient) {
    return recipient.id !== exceptId &&
      recipientKey_(recipient.nama, recipient.kategori) === key;
  });
  if (duplicate) {
    throw new Error('Penerima dengan nama dan kategori yang sama sudah ada di daftar.');
  }
}

function resolveRecipientNumber_(recipients, requestedNumber, exceptId) {
  const used = {};
  let next = 1;
  recipients.forEach(function(recipient) {
    if (recipient.id === exceptId) return;
    used[recipient.nomor] = true;
    if (recipient.nomor >= next) next = recipient.nomor + 1;
  });
  if (requestedNumber && !used[requestedNumber]) return requestedNumber;
  while (used[next]) next++;
  return next;
}

function findRecipientRowNumber_(sheet, id) {
  const values = sheet.getDataRange().getValues();
  const idColumn = HEADERS.RECIPIENTS.indexOf('id');
  for (let index = 1; index < values.length; index++) {
    if (String(values[index][idColumn]) === id) return index + 1;
  }
  return 0;
}

function parseOptionalNumber_(value) {
  if (value === '' || value == null) return 0;
  const number = Number(value);
  if (!isFinite(number) || number < 0 || Math.floor(number) !== number) {
    throw new Error('Nomor harus berupa angka bulat positif.');
  }
  return number;
}

function requireText_(value, label, maxLength) {
  const text = cleanText_(value, maxLength);
  if (!text) throw new Error(label + ' wajib diisi.');
  return text;
}

function cleanText_(value, maxLength) {
  const text = String(value == null ? '' : value).trim();
  return maxLength ? text.slice(0, maxLength) : text;
}

function toBoolean_(value) {
  return value === true || String(value).toLowerCase() === 'true';
}
