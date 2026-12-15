/**
 * Versi: 0.2.0 - Standar GASPro: setupDatabase, ALLOWALL, modal kustom tanpa dialog native.
 *
 * Boilerplate 2 Aplikasi Guru Tiap Pekan
 *
 * Cara memakai:
 * 1. Salin berkas ini ke proyek Apps Script yang terikat pada Spreadsheet template.
 * 2. Salin Index.html ke proyek yang sama.
 * 3. Jalankan setupDatabase() satu kali dari editor Apps Script (tabel dibuat otomatis).
 * 4. Terbitkan sebagai aplikasi web.
 *
 * Boilerplate ini menyediakan CRUD sederhana pada sheet DATA.
 * Ganti CONFIG, HEADERS, DEFAULT_SETTINGS, DEMO_ROWS, dan validasi
 * sesuai kebutuhan aplikasi yang sedang dibuat.
 */

const CONFIG = Object.freeze({
  APP_NAME: '{{APP_NAME}}',
  APP_VERSION: '0.2.0',
  APP_DESCRIPTION: 'Aplikasi gratis untuk guru dan sekolah dengan database Spreadsheet milik pengguna.',
  FOOTER_LABEL: 'pakhusnul.id',
  FOOTER_URL: 'https://pakhusnul.id',
  SERIES_NAME: '2 Aplikasi Guru Tiap Pekan',
  DEFAULT_ADMIN_PIN: '1234'
});

const SHEETS = Object.freeze({
  START: 'MULAI DI SINI',
  DATA: 'DATA',
  SETTINGS: 'PENGATURAN'
});

const HEADERS = Object.freeze({
  DATA: ['id', 'nama', 'keterangan', 'status', 'contoh', 'dibuat_pada', 'diperbarui_pada'],
  SETTINGS: ['kunci', 'nilai', 'keterangan']
});

const ALLOWED_STATUS = Object.freeze(['Aktif', 'Nonaktif', 'Selesai']);

const PUBLIC_SETTING_KEYS = Object.freeze([
  'nama_sekolah',
  'nama_pengguna',
  'kelas',
  'tahun_ajaran'
]);

const DEFAULT_SETTINGS = Object.freeze([
  { kunci: 'nama_sekolah', nilai: 'SD Contoh Nusantara', keterangan: 'Nama sekolah atau madrasah' },
  { kunci: 'nama_pengguna', nilai: 'Bu Guru Contoh', keterangan: 'Nama guru atau petugas pengguna aplikasi' },
  { kunci: 'kelas', nilai: 'Kelas 5A', keterangan: 'Kelas, unit, atau bagian pengguna' },
  { kunci: 'tahun_ajaran', nilai: '2026/2027', keterangan: 'Tahun ajaran aktif' },
  { kunci: 'admin_pin', nilai: CONFIG.DEFAULT_ADMIN_PIN, keterangan: 'PIN pengunci pengaturan. Segera ganti setelah pemasangan.' },
  { kunci: 'contoh_sudah_dibuat', nilai: false, keterangan: 'Penanda internal agar data contoh tidak dibuat ulang. Jangan diubah.' }
]);

const DEMO_ROWS = Object.freeze([
  {
    nama: 'Data Contoh Satu',
    keterangan: 'Contoh catatan aktif. Hapus setelah mencoba aplikasi.',
    status: 'Aktif'
  },
  {
    nama: 'Data Contoh Dua',
    keterangan: 'Contoh catatan yang sudah selesai.',
    status: 'Selesai'
  },
  {
    nama: 'Data Contoh Tiga',
    keterangan: 'Contoh catatan nonaktif.',
    status: 'Nonaktif'
  }
]);

/**
 * Menampilkan aplikasi web.
 */
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle(CONFIG.APP_NAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    // ALLOWALL agar aplikasi bisa di-embed (Google Sites/pakhusnul.id) tanpa layar kosong.
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Menyertakan berkas HTML lain bila aplikasi dipecah menjadi beberapa berkas.
 * Boilerplate bawaan memakai satu Index.html, tetapi fungsi ini disiapkan
 * untuk aplikasi yang membutuhkan partial terpisah.
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Membuat database secara otomatis: sheet, judul kolom, pengaturan awal,
 * dan data contoh. Idempoten — aman dijalankan berulang, data dan pengaturan
 * pengguna yang sudah ada tidak ditimpa.
 */
function setupDatabase() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {
    const spreadsheet = getSpreadsheet_();
    const startSheet = ensureSheet_(spreadsheet, SHEETS.START);
    const dataSheet = ensureSheet_(spreadsheet, SHEETS.DATA);
    const settingsSheet = ensureSheet_(spreadsheet, SHEETS.SETTINGS);

    setupStartSheet_(startSheet);
    ensureHeaders_(dataSheet, HEADERS.DATA);
    ensureHeaders_(settingsSheet, HEADERS.SETTINGS);
    ensureDefaultSettings_(settingsSheet);
    ensureDemoRows_(dataSheet);

    formatDataSheet_(dataSheet);
    formatSettingsSheet_(settingsSheet);
    spreadsheet.setActiveSheet(startSheet);

    return {
      ok: true,
      message: 'Spreadsheet berhasil disiapkan.',
      appName: CONFIG.APP_NAME,
      version: CONFIG.APP_VERSION
    };
  } finally {
    lock.releaseLock();
  }
}

/** Alias kompatibilitas nama lama; gunakan setupDatabase() untuk pemasangan baru. */
function setupSpreadsheet() {
  return setupDatabase();
}

/**
 * Data awal yang dibutuhkan halaman aplikasi.
 * PIN admin tidak pernah dikirim ke browser.
 */
function getBootstrap() {
  ensureReady_();

  const settings = getSettingsMap_();
  const items = listItems();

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
    items: items,
    summary: buildSummary_(items)
  };
}

function getAppInfo() {
  return {
    name: CONFIG.APP_NAME,
    version: CONFIG.APP_VERSION,
    description: CONFIG.APP_DESCRIPTION
  };
}

/**
 * Mengambil seluruh data utama.
 * Untuk data yang jauh lebih besar, tambahkan pagination di aplikasi turunan.
 */
function listItems() {
  ensureReady_();
  return readRows_(SHEETS.DATA, HEADERS.DATA)
    .map(normalizeItem_)
    .sort(function(a, b) {
      return String(b.diperbarui_pada || '').localeCompare(String(a.diperbarui_pada || ''));
    });
}

function createItem(payload) {
  const data = validateItemPayload_(payload);
  const now = new Date().toISOString();
  const item = {
    id: Utilities.getUuid(),
    nama: data.nama,
    keterangan: data.keterangan,
    status: data.status,
    contoh: false,
    dibuat_pada: now,
    diperbarui_pada: now
  };

  withLock_(function() {
    ensureReady_();
    appendObjectRow_(SHEETS.DATA, HEADERS.DATA, item);
  });

  return item;
}

function updateItem(id, payload) {
  const cleanId = requireText_(id, 'ID data', 100);
  const data = validateItemPayload_(payload);
  let updated = null;

  withLock_(function() {
    ensureReady_();
    const sheet = getSheet_(SHEETS.DATA);
    const rowNumber = findRowNumberById_(sheet, HEADERS.DATA, cleanId);

    if (!rowNumber) {
      throw new Error('Data tidak ditemukan. Muat ulang halaman lalu coba lagi.');
    }

    const current = rowToObject_(HEADERS.DATA, sheet.getRange(rowNumber, 1, 1, HEADERS.DATA.length).getValues()[0]);
    updated = {
      id: cleanId,
      nama: data.nama,
      keterangan: data.keterangan,
      status: data.status,
      contoh: toBoolean_(current.contoh),
      dibuat_pada: current.dibuat_pada || new Date().toISOString(),
      diperbarui_pada: new Date().toISOString()
    };

    sheet
      .getRange(rowNumber, 1, 1, HEADERS.DATA.length)
      .setValues([objectToRow_(HEADERS.DATA, updated)]);
  });

  return updated;
}

function deleteItem(id) {
  const cleanId = requireText_(id, 'ID data', 100);

  withLock_(function() {
    ensureReady_();
    const sheet = getSheet_(SHEETS.DATA);
    const rowNumber = findRowNumberById_(sheet, HEADERS.DATA, cleanId);

    if (!rowNumber) {
      throw new Error('Data tidak ditemukan. Muat ulang halaman lalu coba lagi.');
    }

    sheet.deleteRow(rowNumber);
  });

  return { ok: true, id: cleanId };
}

/**
 * Menyimpan pengaturan publik dan, bila diisi, PIN baru.
 * PIN saat ini wajib benar.
 */
function saveSettings(payload, currentPin) {
  const input = payload || {};
  const nextSettings = {
    nama_sekolah: cleanText_(input.nama_sekolah, 120),
    nama_pengguna: cleanText_(input.nama_pengguna, 120),
    kelas: cleanText_(input.kelas, 80),
    tahun_ajaran: cleanText_(input.tahun_ajaran, 30)
  };
  const newPin = cleanText_(input.pin_baru, 30);

  if (newPin && newPin.length < 4) {
    throw new Error('PIN baru minimal 4 karakter.');
  }

  withLock_(function() {
    ensureReady_();
    assertAdminPin_(currentPin);

    Object.keys(nextSettings).forEach(function(key) {
      upsertSetting_(key, nextSettings[key]);
    });

    if (newPin) {
      upsertSetting_('admin_pin', newPin);
    }
  });

  const settings = getSettingsMap_();
  return {
    ok: true,
    settings: pickPublicSettings_(settings),
    pinMasihBawaan: String(settings.admin_pin || '') === CONFIG.DEFAULT_ADMIN_PIN
  };
}

/**
 * Menghapus hanya baris yang ditandai sebagai data contoh.
 */
function clearDemoData(currentPin) {
  let deleted = 0;

  withLock_(function() {
    ensureReady_();
    assertAdminPin_(currentPin);

    const sheet = getSheet_(SHEETS.DATA);
    const values = sheet.getDataRange().getValues();
    const exampleColumnIndex = HEADERS.DATA.indexOf('contoh');

    for (let rowIndex = values.length - 1; rowIndex >= 1; rowIndex--) {
      if (toBoolean_(values[rowIndex][exampleColumnIndex])) {
        sheet.deleteRow(rowIndex + 1);
        deleted++;
      }
    }
  });

  return { ok: true, deleted: deleted };
}

/* -------------------------------------------------------------------------- */
/* Helper Spreadsheet                                                         */
/* -------------------------------------------------------------------------- */

function getSpreadsheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error('Aplikasi harus terikat pada Spreadsheet template. Buka Apps Script dari menu Ekstensi di Spreadsheet.');
  }
  return spreadsheet;
}

function getSheet_(name) {
  const sheet = getSpreadsheet_().getSheetByName(name);
  if (!sheet) {
    throw new Error('Sheet "' + name + '" tidak ditemukan. Jalankan fungsi setupDatabase dari editor Apps Script.');
  }
  return sheet;
}

function ensureSheet_(spreadsheet, name) {
  return spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
}

function ensureReady_() {
  const spreadsheet = getSpreadsheet_();
  const ready = [SHEETS.START, SHEETS.DATA, SHEETS.SETTINGS].every(function(name) {
    return Boolean(spreadsheet.getSheetByName(name));
  });

  if (!ready) {
    setupDatabase();
  }
}

function ensureHeaders_(sheet, headers) {
  const firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  const isEmpty = firstRow.every(function(value) { return String(value || '').trim() === ''; });

  if (isEmpty) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    return;
  }

  const matches = headers.every(function(header, index) {
    return String(firstRow[index] || '').trim() === header;
  });

  if (!matches) {
    throw new Error(
      'Judul kolom pada sheet "' + sheet.getName() + '" tidak sesuai. ' +
      'Jangan mengubah baris pertama. Periksa panduan update aplikasi.'
    );
  }
}

function setupStartSheet_(sheet) {
  const rows = [
    [CONFIG.APP_NAME, ''],
    ['Versi', CONFIG.APP_VERSION],
    ['Seri', CONFIG.SERIES_NAME],
    ['', ''],
    ['Mulai dari sini', '1. Buka aplikasi web. 2. Isi Pengaturan. 3. Ganti PIN bawaan. 4. Coba data contoh. 5. Hapus data contoh sebelum memakai data asli.'],
    ['Database', 'Data aplikasi tersimpan pada Spreadsheet ini, di akun Google pemilik salinan.'],
    ['Peringatan', 'Jangan mengubah nama sheet atau baris judul kolom. Jangan membagikan tautan berisi data siswa ke grup publik.'],
    ['Bantuan', CONFIG.FOOTER_URL]
  ];

  sheet.clear();
  sheet.getRange(1, 1, rows.length, 2).setValues(rows);
  sheet.getRange(1, 1).setFontSize(18).setFontWeight('bold');
  sheet.getRange(1, 1, rows.length, 1).setFontWeight('bold');
  sheet.getRange(1, 1, rows.length, 2).setWrap(true).setVerticalAlignment('top');
  sheet.setColumnWidth(1, 180);
  sheet.setColumnWidth(2, 720);
  sheet.setFrozenRows(1);
}

function ensureDefaultSettings_(sheet) {
  const existing = {};
  readRows_(SHEETS.SETTINGS, HEADERS.SETTINGS).forEach(function(row) {
    existing[String(row.kunci || '')] = true;
  });

  const missing = DEFAULT_SETTINGS.filter(function(setting) {
    return !existing[setting.kunci];
  });

  if (missing.length) {
    const startRow = Math.max(sheet.getLastRow() + 1, 2);
    sheet
      .getRange(startRow, 1, missing.length, HEADERS.SETTINGS.length)
      .setValues(missing.map(function(setting) {
        return objectToRow_(HEADERS.SETTINGS, setting);
      }));
  }
}

function ensureDemoRows_(sheet) {
  const settings = getSettingsMap_();
  if (toBoolean_(settings.contoh_sudah_dibuat)) return;

  if (sheet.getLastRow() > 1) {
    upsertSetting_('contoh_sudah_dibuat', true);
    return;
  }

  const now = new Date().toISOString();
  const rows = DEMO_ROWS.map(function(row) {
    return objectToRow_(HEADERS.DATA, {
      id: Utilities.getUuid(),
      nama: row.nama,
      keterangan: row.keterangan,
      status: row.status,
      contoh: true,
      dibuat_pada: now,
      diperbarui_pada: now
    });
  });

  sheet.getRange(2, 1, rows.length, HEADERS.DATA.length).setValues(rows);
  upsertSetting_('contoh_sudah_dibuat', true);
}

function formatDataSheet_(sheet) {
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, HEADERS.DATA.length)
    .setFontWeight('bold')
    .setBackground('#edb65c');
  sheet.autoResizeColumns(1, HEADERS.DATA.length);
}

function formatSettingsSheet_(sheet) {
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, HEADERS.SETTINGS.length)
    .setFontWeight('bold')
    .setBackground('#edb65c');
  sheet.setColumnWidth(1, 180);
  sheet.setColumnWidth(2, 320);
  sheet.setColumnWidth(3, 520);
}

function readRows_(sheetName, headers) {
  const sheet = getSheet_(sheetName);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  return sheet
    .getRange(2, 1, lastRow - 1, headers.length)
    .getValues()
    .filter(function(row) {
      return row.some(function(value) { return String(value || '').trim() !== ''; });
    })
    .map(function(row) { return rowToObject_(headers, row); });
}

function appendObjectRow_(sheetName, headers, object) {
  const sheet = getSheet_(sheetName);
  sheet.appendRow(objectToRow_(headers, object));
}

function findRowNumberById_(sheet, headers, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;

  const idColumnIndex = headers.indexOf('id');
  const ids = sheet.getRange(2, idColumnIndex + 1, lastRow - 1, 1).getValues();

  for (let index = 0; index < ids.length; index++) {
    if (String(ids[index][0]) === String(id)) {
      return index + 2;
    }
  }
  return 0;
}

function rowToObject_(headers, row) {
  const object = {};
  headers.forEach(function(header, index) {
    object[header] = row[index];
  });
  return object;
}

function objectToRow_(headers, object) {
  return headers.map(function(header) {
    return safeCellValue_(object[header]);
  });
}

/**
 * Mencegah teks pengguna berubah menjadi formula Spreadsheet.
 */
function safeCellValue_(value) {
  if (typeof value !== 'string') return value == null ? '' : value;
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function getSettingsMap_() {
  const settings = {};
  readRows_(SHEETS.SETTINGS, HEADERS.SETTINGS).forEach(function(row) {
    if (row.kunci) settings[String(row.kunci)] = row.nilai;
  });
  return settings;
}

function pickPublicSettings_(settings) {
  const result = {};
  PUBLIC_SETTING_KEYS.forEach(function(key) {
    result[key] = settings[key] == null ? '' : String(settings[key]);
  });
  return result;
}

function upsertSetting_(key, value) {
  const sheet = getSheet_(SHEETS.SETTINGS);
  const rows = readRows_(SHEETS.SETTINGS, HEADERS.SETTINGS);
  const index = rows.findIndex(function(row) { return String(row.kunci) === key; });

  if (index === -1) {
    sheet.appendRow(objectToRow_(HEADERS.SETTINGS, {
      kunci: key,
      nilai: value,
      keterangan: ''
    }));
    return;
  }

  sheet.getRange(index + 2, 2).setValue(safeCellValue_(value));
}

function assertAdminPin_(pin) {
  const settings = getSettingsMap_();
  const expected = String(settings.admin_pin || CONFIG.DEFAULT_ADMIN_PIN);
  if (String(pin || '') !== expected) {
    throw new Error('PIN tidak benar. Periksa PIN admin lalu coba lagi.');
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

/* -------------------------------------------------------------------------- */
/* Validasi dan normalisasi                                                   */
/* -------------------------------------------------------------------------- */

function validateItemPayload_(payload) {
  const input = payload || {};
  const nama = requireText_(input.nama, 'Nama', 160);
  const keterangan = cleanText_(input.keterangan, 1000);
  const status = cleanText_(input.status, 30) || 'Aktif';

  if (ALLOWED_STATUS.indexOf(status) === -1) {
    throw new Error('Status tidak dikenal. Pilih Aktif, Nonaktif, atau Selesai.');
  }

  return { nama: nama, keterangan: keterangan, status: status };
}

function normalizeItem_(item) {
  return {
    id: String(item.id || ''),
    nama: String(item.nama || ''),
    keterangan: String(item.keterangan || ''),
    status: ALLOWED_STATUS.indexOf(String(item.status)) === -1 ? 'Aktif' : String(item.status),
    contoh: toBoolean_(item.contoh),
    dibuat_pada: normalizeDate_(item.dibuat_pada),
    diperbarui_pada: normalizeDate_(item.diperbarui_pada)
  };
}

function buildSummary_(items) {
  return {
    total: items.length,
    aktif: items.filter(function(item) { return item.status === 'Aktif'; }).length,
    selesai: items.filter(function(item) { return item.status === 'Selesai'; }).length,
    contoh: items.filter(function(item) { return item.contoh; }).length
  };
}

function requireText_(value, label, maxLength) {
  const text = cleanText_(value, maxLength);
  if (!text) throw new Error(label + ' wajib diisi.');
  return text;
}

function cleanText_(value, maxLength) {
  return String(value == null ? '' : value).trim().slice(0, maxLength);
}

function toBoolean_(value) {
  return value === true || String(value).toLowerCase() === 'true';
}

function normalizeDate_(value) {
  if (value instanceof Date) return value.toISOString();
  return String(value || '');
}
