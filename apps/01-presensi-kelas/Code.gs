/**
 * Versi: 1.4.0 - Dashboard statistik + grafik, tab Presensi bersih, ikon SVG, responsif mobile diperbaiki.
 *
 * Presensi Kelas — Aplikasi Guru Gratis.
 *
 * Satu salinan Spreadsheet = satu kelas / satu mata pelajaran.
 * Mengajar kelas lain? Buat salinan template terpisah untuk kelas itu.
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
 */

const CONFIG = Object.freeze({
  APP_NAME: 'Presensi Kelas',
  APP_VERSION: '1.4.0',
  APP_DESCRIPTION: 'Presensi kelas cukup tap nama dari HP. Rekap per siswa dan per bulan tersusun sendiri di Spreadsheet milik Bapak/Ibu.',
  FOOTER_LABEL: 'pakhusnul.id',
  FOOTER_URL: 'https://pakhusnul.id',
  SERIES_NAME: 'Aplikasi Guru Gratis',
  DEFAULT_ADMIN_PIN: '1234'
});

const SHEETS = Object.freeze({
  START: 'MULAI DI SINI',
  STUDENTS: 'SISWA',
  ATTENDANCE: 'PRESENSI',
  SETTINGS: 'PENGATURAN'
});

const HEADERS = Object.freeze({
  STUDENTS: ['id', 'nomor', 'nama', 'keterangan'],
  ATTENDANCE: ['tanggal', 'pertemuan', 'id_siswa', 'status', 'catatan'],
  SETTINGS: ['kunci', 'nilai', 'keterangan']
});

const STATUS_LIST = Object.freeze(['Hadir', 'Izin', 'Sakit', 'Alpa']);
const PUBLIC_SETTING_KEYS = Object.freeze([
  'nama_sekolah', 'nama_guru', 'kelas', 'mata_pelajaran', 'tahun_ajaran'
]);

const DEFAULT_SETTINGS = Object.freeze([
  { kunci: 'nama_sekolah', nilai: 'SD Contoh Nusantara', keterangan: 'Nama sekolah atau madrasah' },
  { kunci: 'nama_guru', nilai: 'Bu Guru Contoh', keterangan: 'Nama guru pengguna aplikasi' },
  { kunci: 'kelas', nilai: 'Kelas 5A', keterangan: 'Kelas pada salinan ini (satu salinan = satu kelas/mapel)' },
  { kunci: 'mata_pelajaran', nilai: 'Matematika', keterangan: 'Mata pelajaran pada salinan ini' },
  { kunci: 'tahun_ajaran', nilai: '2026/2027', keterangan: 'Tahun ajaran aktif' },
  { kunci: 'admin_pin', nilai: CONFIG.DEFAULT_ADMIN_PIN, keterangan: 'PIN pengunci pengaturan. Segera ganti setelah pemasangan.' },
  { kunci: 'contoh_sudah_dibuat', nilai: false, keterangan: 'Penanda internal agar data contoh tidak dibuat ulang. Jangan diubah.' },
  { kunci: 'contoh_id_siswa', nilai: '', keterangan: 'Penanda internal data contoh. Jangan diubah.' }
]);

const DEMO_STUDENTS = Object.freeze([
  'Alya Prameswari', 'Bima Aditya', 'Citra Lestari', 'Dimas Prasetyo',
  'Eka Nuraini', 'Fajar Ramadhan', 'Gita Maharani', 'Hadi Saputra'
]);

function doGet(e) {
  // Pemeriksaan koneksi frontend: ?action=ping membalas JSON info aplikasi
  // saja (tanpa data siswa), selain itu tampilkan UI Apps Script cadangan.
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
  if (raw.length > 500000) throw new Error('Permintaan terlalu besar.');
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
    case 'listStudents':
      return listStudents();
    case 'getAttendance':
      return getAttendance(input.tanggal, input.pertemuan);
    case 'saveAttendance':
      return saveAttendance(input);
    case 'getMonthlyRecap':
      return getMonthlyRecap(input.bulan);
    case 'getDashboard':
      return getDashboard(input.bulan);
    case 'addStudentsBulk':
      return addStudentsBulk(input.text);
    case 'importStudents':
      return importStudents(input.rows, input.mode, pin);
    case 'addStudent':
      return addStudent(input);
    case 'updateStudent':
      return updateStudent(input.id, input);
    case 'deleteStudent':
      return deleteStudent(input.id, pin);
    case 'saveSettings':
      return saveSettings(input, pin);
    case 'clearDemoData':
      return clearDemoData(pin);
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
    const studentsSheet = ensureSheet_(spreadsheet, SHEETS.STUDENTS);
    const attendanceSheet = ensureSheet_(spreadsheet, SHEETS.ATTENDANCE);
    const settingsSheet = ensureSheet_(spreadsheet, SHEETS.SETTINGS);

    setupStartSheet_(startSheet);
    ensureHeaders_(studentsSheet, HEADERS.STUDENTS);
    ensureHeaders_(attendanceSheet, HEADERS.ATTENDANCE);
    ensureHeaders_(settingsSheet, HEADERS.SETTINGS);
    ensureDefaultSettings_(settingsSheet);
    ensureDemoData_(studentsSheet, attendanceSheet);

    formatSheet_(studentsSheet, HEADERS.STUDENTS, [220, 80, 320, 360]);
    formatSheet_(attendanceSheet, HEADERS.ATTENDANCE, [130, 220, 220, 110, 360]);
    formatSheet_(settingsSheet, HEADERS.SETTINGS, [200, 320, 520]);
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
  const students = listStudents_();
  const demoIds = getDemoStudentIds_(settings);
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
    students: students,
    adaDataContoh: students.some(function(s) { return demoIds.indexOf(s.id) !== -1; }),
    hariIni: todayString_()
  };
}

function listStudents() {
  ensureReady_();
  return listStudents_();
}

/**
 * Tambah banyak siswa dari teks tempel, satu nama per baris.
 * Format diterima: "Nama", "1. Nama", "1) Nama", "Nama | keterangan",
 * "Nama <tab> keterangan". Nama yang sudah ada dilewati.
 */
function addStudentsBulk(text) {
  const rawText = String(text == null ? '' : text);
  if (!rawText.trim()) throw new Error('Tempel daftar nama siswa terlebih dahulu, satu nama per baris.');
  if (rawText.length > 20000) throw new Error('Daftar nama terlalu panjang. Tempel maksimal sekitar 200 nama sekali jalan.');

  ensureReady_();
  let result = null;
  withLock_(function() {
    const existing = listStudents_();
    const existingNames = {};
    const usedNumbers = {};
    let nextNumber = 1;
    existing.forEach(function(student) {
      existingNames[student.nama.toLowerCase()] = true;
      usedNumbers[student.nomor] = true;
      if (student.nomor >= nextNumber) nextNumber = student.nomor + 1;
    });

    const newRows = [];
    let skipped = 0;
    parseStudentLines_(rawText).forEach(function(entry) {
      const nameKey = entry.nama.toLowerCase();
      if (existingNames[nameKey]) { skipped++; return; }
      existingNames[nameKey] = true;

      let nomor = entry.nomor;
      if (!nomor || usedNumbers[nomor]) {
        while (usedNumbers[nextNumber]) nextNumber++;
        nomor = nextNumber;
      }
      usedNumbers[nomor] = true;
      if (nomor >= nextNumber) nextNumber = nomor + 1;

      newRows.push(objectToRow_(HEADERS.STUDENTS, {
        id: Utilities.getUuid(), nomor: nomor, nama: entry.nama, keterangan: entry.keterangan
      }));
    });

    if (newRows.length) {
      const sheet = getSheet_(SHEETS.STUDENTS);
      const startRow = Math.max(sheet.getLastRow() + 1, 2);
      sheet.getRange(startRow, 1, newRows.length, HEADERS.STUDENTS.length).setValues(newRows);
    }
    result = { ok: true, ditambahkan: newRows.length, dilewati: skipped, students: listStudents_() };
  });
  return result;
}

/**
 * Impor siswa dari Excel/CSV yang sudah dibaca dan dipratinjau di browser.
 * rows: [{ nomor, nama, keterangan }]. mode: 'tambah' atau 'ganti'.
 * - tambah: nama yang sudah ada dilewati.
 * - ganti: daftar diganti seluruhnya (membutuhkan PIN). Siswa dengan nama
 *   yang sama mempertahankan id-nya sehingga riwayat presensinya aman;
 *   siswa yang tidak ada di berkas impor dihapus beserta presensinya.
 */
function importStudents(rows, mode, currentPin) {
  const rawRows = Array.isArray(rows) ? rows : [];
  if (!rawRows.length) throw new Error('Tidak ada baris siswa yang bisa diimpor dari berkas itu.');
  if (rawRows.length > 300) throw new Error('Berkas berisi lebih dari 300 siswa. Pecah impor menjadi beberapa bagian.');
  const cleanMode = cleanText_(mode, 10) || 'tambah';
  if (cleanMode !== 'tambah' && cleanMode !== 'ganti') {
    throw new Error('Mode impor tidak dikenal. Pilih Tambahkan ke daftar atau Ganti seluruh daftar.');
  }

  const seenNames = {};
  const entries = [];
  let duplicateInFile = 0;
  rawRows.forEach(function(row) {
    const entry = row || {};
    const nama = cleanText_(entry.nama, 120);
    if (!nama) return;
    const nameKey = nama.toLowerCase();
    if (seenNames[nameKey]) { duplicateInFile++; return; }
    seenNames[nameKey] = true;
    let nomor = 0;
    try { nomor = parseOptionalNumber_(entry.nomor); } catch (error) { nomor = 0; }
    entries.push({ nomor: nomor, nama: nama, keterangan: cleanText_(entry.keterangan, 300) });
  });
  if (!entries.length) throw new Error('Tidak ada nama siswa yang terbaca dari berkas itu. Periksa kolom Nama Siswa.');

  ensureReady_();
  let result = null;
  withLock_(function() {
    if (cleanMode === 'ganti') assertAdminPin_(currentPin);

    const existing = listStudents_();
    const existingByName = {};
    existing.forEach(function(student) {
      existingByName[student.nama.toLowerCase()] = student;
    });

    const sheet = getSheet_(SHEETS.STUDENTS);
    let added = 0;
    let updated = 0;
    let skipped = 0;
    let deleted = 0;
    let deletedAttendance = 0;

    if (cleanMode === 'ganti') {
      const importedNames = {};
      entries.forEach(function(entry) { importedNames[entry.nama.toLowerCase()] = true; });

      const removed = existing.filter(function(student) {
        return !importedNames[student.nama.toLowerCase()];
      });
      if (removed.length) {
        const removedIds = {};
        removed.forEach(function(student) { removedIds[student.id] = true; });

        const attendanceSheet = getSheet_(SHEETS.ATTENDANCE);
        const attendanceValues = attendanceSheet.getDataRange().getValues();
        const attendanceStudentColumn = HEADERS.ATTENDANCE.indexOf('id_siswa');
        for (let index = attendanceValues.length - 1; index >= 1; index--) {
          if (removedIds[String(attendanceValues[index][attendanceStudentColumn])]) {
            attendanceSheet.deleteRow(index + 1);
            deletedAttendance++;
          }
        }

        const studentValues = sheet.getDataRange().getValues();
        const studentIdColumn = HEADERS.STUDENTS.indexOf('id');
        for (let index = studentValues.length - 1; index >= 1; index--) {
          if (removedIds[String(studentValues[index][studentIdColumn])]) {
            sheet.deleteRow(index + 1);
            deleted++;
          }
        }
        removed.forEach(function(student) { removeDemoStudentId_(student.id); });
      }
    }

    const kept = cleanMode === 'ganti'
      ? existing.filter(function(student) {
          return entries.some(function(entry) {
            return entry.nama.toLowerCase() === student.nama.toLowerCase();
          });
        })
      : existing;
    const usedNumbers = {};
    let nextNumber = 1;
    kept.forEach(function(student) {
      usedNumbers[student.nomor] = true;
      if (student.nomor >= nextNumber) nextNumber = student.nomor + 1;
    });

    const newRows = [];
    entries.forEach(function(entry) {
      const match = existingByName[entry.nama.toLowerCase()];
      if (match && cleanMode === 'tambah') { skipped++; return; }

      if (match && cleanMode === 'ganti') {
        let nomor = entry.nomor;
        if (!nomor || (usedNumbers[nomor] && nomor !== match.nomor)) {
          nomor = match.nomor;
        }
        if (nomor !== match.nomor) {
          delete usedNumbers[match.nomor];
          usedNumbers[nomor] = true;
        }
        const rowNumber = findStudentRowNumber_(sheet, match.id);
        if (rowNumber) {
          sheet.getRange(rowNumber, 1, 1, HEADERS.STUDENTS.length).setValues([
            objectToRow_(HEADERS.STUDENTS, {
              id: match.id,
              nomor: nomor,
              nama: match.nama,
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
      newRows.push(objectToRow_(HEADERS.STUDENTS, {
        id: Utilities.getUuid(),
        nomor: nomorBaru,
        nama: entry.nama,
        keterangan: entry.keterangan
      }));
      added++;
    });

    if (newRows.length) {
      const startRow = Math.max(sheet.getLastRow() + 1, 2);
      sheet.getRange(startRow, 1, newRows.length, HEADERS.STUDENTS.length).setValues(newRows);
    }

    result = {
      ok: true,
      mode: cleanMode,
      ditambahkan: added,
      diperbarui: updated,
      dilewati: skipped,
      duplikatDiBerkas: duplicateInFile,
      dihapus: deleted,
      presensiTerhapus: deletedAttendance,
      students: listStudents_()
    };
  });
  return result;
}

function addStudent(payload) {
  const input = payload || {};
  const nama = requireText_(input.nama, 'Nama siswa', 120);
  const keterangan = cleanText_(input.keterangan, 300);
  const requestedNumber = parseOptionalNumber_(input.nomor);
  ensureReady_();
  let created = null;
  withLock_(function() {
    const existing = listStudents_();
    assertNameAvailable_(existing, nama, '');
    created = {
      id: Utilities.getUuid(),
      nomor: resolveStudentNumber_(existing, requestedNumber, ''),
      nama: nama,
      keterangan: keterangan
    };
    appendObjectRow_(SHEETS.STUDENTS, HEADERS.STUDENTS, created);
  });
  return { ok: true, student: created, students: listStudents_() };
}

function updateStudent(id, payload) {
  const cleanId = requireText_(id, 'ID siswa', 100);
  const input = payload || {};
  const nama = requireText_(input.nama, 'Nama siswa', 120);
  const keterangan = cleanText_(input.keterangan, 300);
  const requestedNumber = parseOptionalNumber_(input.nomor);
  ensureReady_();
  let updated = null;
  withLock_(function() {
    const sheet = getSheet_(SHEETS.STUDENTS);
    const rowNumber = findStudentRowNumber_(sheet, cleanId);
    if (!rowNumber) throw new Error('Siswa tidak ditemukan. Muat ulang halaman lalu coba lagi.');
    const existing = listStudents_();
    assertNameAvailable_(existing, nama, cleanId);
    updated = {
      id: cleanId,
      nomor: resolveStudentNumber_(existing, requestedNumber, cleanId),
      nama: nama,
      keterangan: keterangan
    };
    sheet.getRange(rowNumber, 1, 1, HEADERS.STUDENTS.length)
      .setValues([objectToRow_(HEADERS.STUDENTS, updated)]);
  });
  return { ok: true, student: updated, students: listStudents_() };
}

/** Menghapus siswa beserta seluruh presensinya. Membutuhkan PIN. */
function deleteStudent(id, currentPin) {
  const cleanId = requireText_(id, 'ID siswa', 100);
  ensureReady_();
  let deletedAttendance = 0;
  withLock_(function() {
    assertAdminPin_(currentPin);
    const studentsSheet = getSheet_(SHEETS.STUDENTS);
    const rowNumber = findStudentRowNumber_(studentsSheet, cleanId);
    if (!rowNumber) throw new Error('Siswa tidak ditemukan. Muat ulang halaman lalu coba lagi.');
    studentsSheet.deleteRow(rowNumber);

    const attendanceSheet = getSheet_(SHEETS.ATTENDANCE);
    const values = attendanceSheet.getDataRange().getValues();
    const studentColumn = HEADERS.ATTENDANCE.indexOf('id_siswa');
    for (let index = values.length - 1; index >= 1; index--) {
      if (String(values[index][studentColumn]) === cleanId) {
        attendanceSheet.deleteRow(index + 1);
        deletedAttendance++;
      }
    }
    removeDemoStudentId_(cleanId);
  });
  return { ok: true, id: cleanId, presensiTerhapus: deletedAttendance, students: listStudents_() };
}

/** Memuat presensi tersimpan untuk tanggal + pertemuan tertentu. */
function getAttendance(tanggal, pertemuan) {
  const cleanTanggal = validateDateString_(tanggal);
  const cleanPertemuan = requireText_(pertemuan, 'Nama pertemuan/mapel', 80);
  ensureReady_();
  const records = readAttendanceRows_().filter(function(row) {
    return row.tanggal === cleanTanggal && row.pertemuan === cleanPertemuan;
  });
  return {
    tanggal: cleanTanggal,
    pertemuan: cleanPertemuan,
    sudahTersimpan: records.length > 0,
    records: records.map(function(row) {
      return { id_siswa: row.id_siswa, status: row.status, catatan: row.catatan };
    }),
    ringkasan: summarizeRecords_(records)
  };
}

/**
 * Simpan presensi satu pertemuan secara upsert: baris tanggal + pertemuan +
 * siswa yang sama diperbarui, bukan diduplikasi. Bila
 * payload.gantiSeluruhPertemuan true, baris lama pada pertemuan itu yang
 * siswanya tidak ikut dikirim ikut dihapus.
 */
function saveAttendance(payload) {
  const input = payload || {};
  const tanggal = validateDateString_(input.tanggal);
  const pertemuan = requireText_(input.pertemuan, 'Nama pertemuan/mapel', 80);
  const rawRecords = Array.isArray(input.records) ? input.records : [];
  if (!rawRecords.length) throw new Error('Belum ada status yang ditandai. Tap status siswa terlebih dahulu.');
  if (rawRecords.length > 500) throw new Error('Jumlah siswa pada satu pertemuan terlalu banyak (maksimal 500).');

  ensureReady_();
  let result = null;
  withLock_(function() {
    const studentIds = {};
    listStudents_().forEach(function(student) { studentIds[student.id] = true; });

    const byStudent = {};
    rawRecords.forEach(function(record) {
      const entry = record || {};
      const studentId = cleanText_(entry.id_siswa, 100);
      const status = cleanText_(entry.status, 20);
      if (!studentId || !studentIds[studentId]) {
        throw new Error('Ada siswa yang tidak dikenal pada daftar presensi. Muat ulang halaman lalu coba lagi.');
      }
      if (STATUS_LIST.indexOf(status) === -1) {
        throw new Error('Status presensi tidak dikenal: "' + status + '". Pilih Hadir, Izin, Sakit, atau Alpa.');
      }
      byStudent[studentId] = {
        tanggal: tanggal,
        pertemuan: pertemuan,
        id_siswa: studentId,
        status: status,
        catatan: cleanText_(entry.catatan, 300)
      };
    });

    const sheet = getSheet_(SHEETS.ATTENDANCE);
    const values = sheet.getDataRange().getValues();
    const submittedIds = Object.keys(byStudent);
    const handled = {};
    let updated = 0;
    let deleted = 0;

    for (let index = values.length - 1; index >= 1; index--) {
      const row = rowToObject_(HEADERS.ATTENDANCE, values[index]);
      const sameMeeting = normalizeDateString_(row.tanggal) === tanggal &&
        String(row.pertemuan || '') === pertemuan;
      if (!sameMeeting) continue;
      const studentId = String(row.id_siswa || '');
      if (byStudent[studentId] && !handled[studentId]) {
        sheet.getRange(index + 1, 1, 1, HEADERS.ATTENDANCE.length)
          .setValues([objectToRow_(HEADERS.ATTENDANCE, byStudent[studentId])]);
        handled[studentId] = true;
        updated++;
      } else if (input.gantiSeluruhPertemuan || handled[studentId]) {
        sheet.deleteRow(index + 1);
        deleted++;
      }
    }

    const newRows = submittedIds
      .filter(function(studentId) { return !handled[studentId]; })
      .map(function(studentId) { return objectToRow_(HEADERS.ATTENDANCE, byStudent[studentId]); });
    if (newRows.length) {
      const startRow = Math.max(sheet.getLastRow() + 1, 2);
      sheet.getRange(startRow, 1, newRows.length, HEADERS.ATTENDANCE.length).setValues(newRows);
      sheet.getRange(startRow, 1, newRows.length, 1).setNumberFormat('@');
    }

    result = {
      ok: true,
      tanggal: tanggal,
      pertemuan: pertemuan,
      ditambahkan: newRows.length,
      diperbarui: updated,
      dihapus: deleted,
      ringkasan: summarizeRecords_(submittedIds.map(function(id) { return byStudent[id]; }))
    };
  });
  return result;
}

/** Rekap satu bulan per siswa: H/I/S/A, total, persentase hadir. */
function getMonthlyRecap(bulan) {
  const cleanBulan = validateMonthString_(bulan);
  ensureReady_();
  const students = listStudents_();
  const rows = readAttendanceRows_().filter(function(row) {
    return row.tanggal.slice(0, 7) === cleanBulan;
  });

  const meetingKeys = {};
  rows.forEach(function(row) { meetingKeys[row.tanggal + '|' + row.pertemuan] = true; });

  const counts = {};
  students.forEach(function(student) {
    counts[student.id] = { Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0 };
  });
  rows.forEach(function(row) {
    if (counts[row.id_siswa] && STATUS_LIST.indexOf(row.status) !== -1) {
      counts[row.id_siswa][row.status]++;
    }
  });

  const recapRows = students.map(function(student) {
    const count = counts[student.id];
    const total = count.Hadir + count.Izin + count.Sakit + count.Alpa;
    return {
      id: student.id,
      nomor: student.nomor,
      nama: student.nama,
      hadir: count.Hadir,
      izin: count.Izin,
      sakit: count.Sakit,
      alpa: count.Alpa,
      total: total,
      persenHadir: total ? Math.round((count.Hadir / total) * 1000) / 10 : 0
    };
  });

  const totals = recapRows.reduce(function(acc, row) {
    acc.hadir += row.hadir;
    acc.izin += row.izin;
    acc.sakit += row.sakit;
    acc.alpa += row.alpa;
    acc.total += row.total;
    return acc;
  }, { hadir: 0, izin: 0, sakit: 0, alpa: 0, total: 0 });

  return {
    bulan: cleanBulan,
    jumlahPertemuan: Object.keys(meetingKeys).length,
    rows: recapRows,
    totals: totals
  };
}

/**
 * Agregat untuk tab Dashboard: ringkasan bulan berjalan, komposisi
 * H/I/S/A, persentase hadir 10 pertemuan terakhir, dan daftar siswa
 * yang perlu perhatian. Bulan kosong berarti bulan berjalan.
 * Data kosong dikembalikan sebagai angka nol + daftar kosong, bukan error.
 */
function getDashboard(bulan) {
  const cleanBulan = bulan ? validateMonthString_(bulan) : todayString_().slice(0, 7);
  ensureReady_();
  const students = listStudents_();
  const studentById = {};
  students.forEach(function(student) { studentById[student.id] = student; });

  // Hanya catatan siswa yang masih ada dan statusnya dikenal yang dihitung.
  const rows = readAttendanceRows_().filter(function(row) {
    return studentById[row.id_siswa] && STATUS_LIST.indexOf(row.status) !== -1;
  });

  const monthRows = rows.filter(function(row) {
    return row.tanggal.slice(0, 7) === cleanBulan;
  });
  const monthMeetings = {};
  const composition = { Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0 };
  const perStudent = {};
  students.forEach(function(student) {
    perStudent[student.id] = { Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0 };
  });
  monthRows.forEach(function(row) {
    monthMeetings[row.tanggal + '|' + row.pertemuan] = true;
    composition[row.status]++;
    perStudent[row.id_siswa][row.status]++;
  });
  const totalCatatan = monthRows.length;

  // 10 pertemuan terakhir (semua bulan), urut lama -> baru untuk grafik batang.
  const meetingsByKey = {};
  rows.forEach(function(row) {
    const key = row.tanggal + '|' + row.pertemuan;
    if (!meetingsByKey[key]) {
      meetingsByKey[key] = { tanggal: row.tanggal, pertemuan: row.pertemuan, hadir: 0, total: 0 };
    }
    meetingsByKey[key].total++;
    if (row.status === 'Hadir') meetingsByKey[key].hadir++;
  });
  const pertemuanTerakhir = Object.keys(meetingsByKey)
    .map(function(key) { return meetingsByKey[key]; })
    .sort(function(a, b) {
      if (a.tanggal !== b.tanggal) return a.tanggal < b.tanggal ? -1 : 1;
      return a.pertemuan.localeCompare(b.pertemuan);
    })
    .slice(-10)
    .map(function(meeting) {
      return {
        tanggal: meeting.tanggal,
        pertemuan: meeting.pertemuan,
        hadir: meeting.hadir,
        total: meeting.total,
        persenHadir: meeting.total ? Math.round((meeting.hadir / meeting.total) * 1000) / 10 : 0
      };
    });

  function attentionList(scoreOf) {
    return students
      .map(function(student) {
        const count = perStudent[student.id];
        return {
          id: student.id,
          nomor: student.nomor,
          nama: student.nama,
          hadir: count.Hadir,
          izin: count.Izin,
          sakit: count.Sakit,
          alpa: count.Alpa,
          izinSakit: count.Izin + count.Sakit,
          totalTidakHadir: count.Izin + count.Sakit + count.Alpa
        };
      })
      .filter(function(entry) { return scoreOf(entry) > 0; })
      .sort(function(a, b) {
        if (scoreOf(b) !== scoreOf(a)) return scoreOf(b) - scoreOf(a);
        if (b.totalTidakHadir !== a.totalTidakHadir) return b.totalTidakHadir - a.totalTidakHadir;
        return a.nomor - b.nomor;
      })
      .slice(0, 5);
  }

  return {
    bulan: cleanBulan,
    totalSiswa: students.length,
    bulanIni: {
      jumlahPertemuan: Object.keys(monthMeetings).length,
      totalCatatan: totalCatatan,
      hadir: composition.Hadir,
      izin: composition.Izin,
      sakit: composition.Sakit,
      alpa: composition.Alpa,
      rataRataKehadiran: totalCatatan
        ? Math.round((composition.Hadir / totalCatatan) * 1000) / 10
        : 0
    },
    pertemuanTerakhir: pertemuanTerakhir,
    perhatianAlpa: attentionList(function(entry) { return entry.alpa; }),
    perhatianIzinSakit: attentionList(function(entry) { return entry.izinSakit; })
  };
}

/** Simpan pengaturan identitas dan PIN baru bila diisi. PIN saat ini wajib benar. */
function saveSettings(payload, currentPin) {
  const input = payload || {};
  const nextSettings = {
    nama_sekolah: cleanText_(input.nama_sekolah, 120),
    nama_guru: cleanText_(input.nama_guru, 120),
    kelas: cleanText_(input.kelas, 80),
    mata_pelajaran: cleanText_(input.mata_pelajaran, 80),
    tahun_ajaran: cleanText_(input.tahun_ajaran, 30)
  };
  const newPin = cleanText_(input.pin_baru, 30);
  if (newPin && newPin.length < 4) throw new Error('PIN baru minimal 4 karakter.');

  ensureReady_();
  withLock_(function() {
    assertAdminPin_(currentPin);
    Object.keys(nextSettings).forEach(function(key) {
      upsertSetting_(key, nextSettings[key]);
    });
    if (newPin) upsertSetting_('admin_pin', newPin);
  });

  const settings = getSettingsMap_();
  return {
    ok: true,
    settings: pickPublicSettings_(settings),
    pinMasihBawaan: String(settings.admin_pin || '') === CONFIG.DEFAULT_ADMIN_PIN
  };
}

/** Hapus siswa contoh + presensi contohnya. Data asli aman, contoh tidak hidup lagi. */
function clearDemoData(currentPin) {
  ensureReady_();
  let deletedStudents = 0;
  let deletedAttendance = 0;
  withLock_(function() {
    assertAdminPin_(currentPin);
    const demoIds = getDemoStudentIds_(getSettingsMap_());

    const attendanceSheet = getSheet_(SHEETS.ATTENDANCE);
    const attendanceValues = attendanceSheet.getDataRange().getValues();
    const attendanceStudentColumn = HEADERS.ATTENDANCE.indexOf('id_siswa');
    for (let index = attendanceValues.length - 1; index >= 1; index--) {
      if (demoIds.indexOf(String(attendanceValues[index][attendanceStudentColumn])) !== -1) {
        attendanceSheet.deleteRow(index + 1);
        deletedAttendance++;
      }
    }

    const studentsSheet = getSheet_(SHEETS.STUDENTS);
    const studentValues = studentsSheet.getDataRange().getValues();
    const studentIdColumn = HEADERS.STUDENTS.indexOf('id');
    for (let index = studentValues.length - 1; index >= 1; index--) {
      if (demoIds.indexOf(String(studentValues[index][studentIdColumn])) !== -1) {
        studentsSheet.deleteRow(index + 1);
        deletedStudents++;
      }
    }

    upsertSetting_('contoh_id_siswa', '');
    upsertSetting_('contoh_sudah_dibuat', true);
  });
  return {
    ok: true,
    siswaTerhapus: deletedStudents,
    presensiTerhapus: deletedAttendance,
    students: listStudents_()
  };
}

/* ------------------------------ Data contoh ------------------------------ */

function ensureDemoData_(studentsSheet, attendanceSheet) {
  const settings = getSettingsMap_();
  if (toBoolean_(settings.contoh_sudah_dibuat)) return;
  if (studentsSheet.getLastRow() > 1) {
    upsertSetting_('contoh_sudah_dibuat', true);
    return;
  }

  const demoStudents = DEMO_STUDENTS.map(function(nama, index) {
    return {
      id: Utilities.getUuid(),
      nomor: index + 1,
      nama: nama,
      keterangan: 'Siswa contoh — hapus lewat tombol Hapus Data Contoh'
    };
  });
  studentsSheet.getRange(2, 1, demoStudents.length, HEADERS.STUDENTS.length)
    .setValues(demoStudents.map(function(s) { return objectToRow_(HEADERS.STUDENTS, s); }));

  const today = todayString_();
  const yesterday = shiftDateString_(today, -1);
  const demoAttendance = [];
  demoStudents.forEach(function(student, index) {
    demoAttendance.push({
      tanggal: yesterday,
      pertemuan: 'Matematika',
      id_siswa: student.id,
      status: index === 2 ? 'Sakit' : (index === 5 ? 'Izin' : 'Hadir'),
      catatan: index === 2 ? 'Demam (contoh)' : (index === 5 ? 'Keperluan keluarga (contoh)' : '')
    });
    demoAttendance.push({
      tanggal: today,
      pertemuan: 'Matematika',
      id_siswa: student.id,
      status: index === 7 ? 'Alpa' : 'Hadir',
      catatan: ''
    });
  });

  const startRow = Math.max(attendanceSheet.getLastRow() + 1, 2);
  attendanceSheet.getRange(startRow, 1, demoAttendance.length, HEADERS.ATTENDANCE.length)
    .setValues(demoAttendance.map(function(row) { return objectToRow_(HEADERS.ATTENDANCE, row); }));
  attendanceSheet.getRange(startRow, 1, demoAttendance.length, 1).setNumberFormat('@');

  upsertSetting_('contoh_id_siswa', JSON.stringify(demoStudents.map(function(s) { return s.id; })));
  upsertSetting_('contoh_sudah_dibuat', true);
}

function getDemoStudentIds_(settings) {
  try {
    const parsed = JSON.parse(String(settings.contoh_id_siswa || '[]'));
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch (error) {
    return [];
  }
}

function removeDemoStudentId_(studentId) {
  const demoIds = getDemoStudentIds_(getSettingsMap_())
    .filter(function(id) { return id !== studentId; });
  upsertSetting_('contoh_id_siswa', demoIds.length ? JSON.stringify(demoIds) : '');
}

/* --------------------------- Helper Spreadsheet -------------------------- */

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
  const ready = [SHEETS.START, SHEETS.STUDENTS, SHEETS.ATTENDANCE, SHEETS.SETTINGS]
    .every(function(name) { return Boolean(spreadsheet.getSheetByName(name)); });
  if (!ready) setupDatabase();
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
    throw new Error('Judul kolom pada sheet "' + sheet.getName() + '" tidak sesuai. Jangan mengubah baris pertama. Periksa panduan update aplikasi.');
  }
}

function setupStartSheet_(sheet) {
  const rows = [
    [CONFIG.APP_NAME, ''],
    ['Versi', CONFIG.APP_VERSION],
    ['Seri', CONFIG.SERIES_NAME],
    ['', ''],
    ['Satu salinan = satu kelas/mapel', 'Salinan Spreadsheet ini hanya untuk satu kelas atau satu mata pelajaran. Mengajar kelas lain? Buat salinan template baru untuk kelas tersebut.'],
    ['Mulai dari sini', '1. Buka aplikasi web. 2. Isi Pengaturan (sekolah, guru, kelas, mapel). 3. Ganti PIN bawaan 1234. 4. Coba presensi data contoh. 5. Hapus data contoh, lalu tempel daftar nama siswa asli di tab Siswa.'],
    ['Presensi harian', 'Pilih tanggal dan pertemuan, tap "Semua Hadir", ubah yang Izin/Sakit/Alpa, lalu Simpan. Menyimpan ulang pertemuan yang sama memperbarui data, bukan menggandakan.'],
    ['Dashboard', 'Tab Dashboard menampilkan ringkasan bulan ini, grafik komposisi H/I/S/A, persentase hadir 10 pertemuan terakhir, dan siswa yang perlu perhatian.'],
    ['Rekap', 'Tab Rekap menyusun jumlah Hadir/Izin/Sakit/Alpa per siswa per bulan dan siap dicetak.'],
    ['Database', 'Data presensi tersimpan pada Spreadsheet ini, di akun Google pemilik salinan. Tidak dikirim ke server mana pun.'],
    ['Peringatan', 'Jangan mengubah nama sheet atau baris judul kolom. Jangan membagikan Spreadsheet berisi data siswa ke grup publik.'],
    ['Bantuan', CONFIG.FOOTER_URL]
  ];
  sheet.clear();
  sheet.getRange(1, 1, rows.length, 2).setValues(rows);
  sheet.getRange(1, 1).setFontSize(18).setFontWeight('bold');
  sheet.getRange(1, 1, rows.length, 1).setFontWeight('bold');
  sheet.getRange(1, 1, rows.length, 2).setWrap(true).setVerticalAlignment('top');
  sheet.setColumnWidth(1, 220);
  sheet.setColumnWidth(2, 720);
  sheet.setFrozenRows(1);
}

function ensureDefaultSettings_(sheet) {
  const existing = {};
  readRows_(SHEETS.SETTINGS, HEADERS.SETTINGS).forEach(function(row) {
    existing[String(row.kunci || '')] = true;
  });
  const missing = DEFAULT_SETTINGS.filter(function(setting) { return !existing[setting.kunci]; });
  if (missing.length) {
    const startRow = Math.max(sheet.getLastRow() + 1, 2);
    sheet.getRange(startRow, 1, missing.length, HEADERS.SETTINGS.length)
      .setValues(missing.map(function(s) { return objectToRow_(HEADERS.SETTINGS, s); }));
  }
}

function formatSheet_(sheet, headers, widths) {
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#edb65c');
  widths.forEach(function(width, index) { sheet.setColumnWidth(index + 1, width); });
}

function readRows_(sheetName, headers) {
  const sheet = getSheet_(sheetName);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, headers.length).getValues()
    .filter(function(row) {
      return row.some(function(value) { return String(value || '').trim() !== ''; });
    })
    .map(function(row) { return rowToObject_(headers, row); });
}

function appendObjectRow_(sheetName, headers, object) {
  getSheet_(sheetName).appendRow(objectToRow_(headers, object));
}

function rowToObject_(headers, row) {
  const object = {};
  headers.forEach(function(header, index) { object[header] = row[index]; });
  return object;
}

function objectToRow_(headers, object) {
  return headers.map(function(header) { return safeCellValue_(object[header]); });
}

/** Mencegah teks pengguna berubah menjadi formula Spreadsheet. */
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
    sheet.appendRow(objectToRow_(HEADERS.SETTINGS, { kunci: key, nilai: value, keterangan: '' }));
    return;
  }
  const cell = sheet.getRange(index + 2, 2);
  cell.setValue(safeCellValue_(value));
  if (typeof value === 'string') cell.setNumberFormat('@');
}

function assertAdminPin_(pin) {
  const expected = String(getSettingsMap_().admin_pin || CONFIG.DEFAULT_ADMIN_PIN);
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

/* --------------------------------- Siswa --------------------------------- */

function listStudents_() {
  return readRows_(SHEETS.STUDENTS, HEADERS.STUDENTS)
    .map(function(row) {
      return {
        id: String(row.id || ''),
        nomor: Number(row.nomor) || 0,
        nama: String(row.nama || ''),
        keterangan: String(row.keterangan || '')
      };
    })
    .filter(function(student) { return student.id && student.nama; })
    .sort(function(a, b) {
      if (a.nomor !== b.nomor) return a.nomor - b.nomor;
      return a.nama.localeCompare(b.nama);
    });
}

function parseStudentLines_(text) {
  return String(text).split(/\r?\n/)
    .map(function(line) { return line.trim(); })
    .filter(Boolean)
    .map(function(line) {
      let nomor = 0;
      let rest = line.replace(/^[-•*]\s*/, '');
      const numbered = rest.match(/^(\d{1,3})\s*[.)]\s*(.+)$/);
      if (numbered) {
        nomor = Number(numbered[1]);
        rest = numbered[2].trim();
      }
      let nama = rest;
      let keterangan = '';
      const separatorIndex = rest.search(/[|\t;]/);
      if (separatorIndex !== -1) {
        nama = rest.slice(0, separatorIndex).trim();
        keterangan = rest.slice(separatorIndex + 1).trim();
      }
      return { nomor: nomor, nama: cleanText_(nama, 120), keterangan: cleanText_(keterangan, 300) };
    })
    .filter(function(entry) { return Boolean(entry.nama); })
    .slice(0, 300);
}

function assertNameAvailable_(students, nama, exceptId) {
  const duplicate = students.some(function(student) {
    return student.id !== exceptId && student.nama.toLowerCase() === nama.toLowerCase();
  });
  if (duplicate) {
    throw new Error('Siswa bernama "' + nama + '" sudah ada. Tambahkan pembeda pada nama atau keterangan bila memang dua siswa berbeda.');
  }
}

function resolveStudentNumber_(students, requestedNumber, exceptId) {
  const used = {};
  let max = 0;
  students.forEach(function(student) {
    if (student.id !== exceptId) used[student.nomor] = true;
    if (student.nomor > max) max = student.nomor;
  });
  if (requestedNumber) {
    if (used[requestedNumber]) throw new Error('Nomor absen ' + requestedNumber + ' sudah dipakai siswa lain.');
    return requestedNumber;
  }
  let candidate = max + 1;
  while (used[candidate]) candidate++;
  return candidate;
}

function findStudentRowNumber_(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  const idColumn = HEADERS.STUDENTS.indexOf('id') + 1;
  const ids = sheet.getRange(2, idColumn, lastRow - 1, 1).getValues();
  for (let index = 0; index < ids.length; index++) {
    if (String(ids[index][0]) === String(id)) return index + 2;
  }
  return 0;
}

/* -------------------------------- Presensi -------------------------------- */

function readAttendanceRows_() {
  return readRows_(SHEETS.ATTENDANCE, HEADERS.ATTENDANCE).map(function(row) {
    return {
      tanggal: normalizeDateString_(row.tanggal),
      pertemuan: String(row.pertemuan || ''),
      id_siswa: String(row.id_siswa || ''),
      status: String(row.status || ''),
      catatan: String(row.catatan || '')
    };
  });
}

function summarizeRecords_(records) {
  const summary = { Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0, total: records.length };
  records.forEach(function(record) {
    if (STATUS_LIST.indexOf(record.status) !== -1) summary[record.status]++;
  });
  return summary;
}

/* --------------------------- Validasi & tanggal --------------------------- */

function validateDateString_(value) {
  const text = cleanText_(value, 10);
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) throw new Error('Tanggal tidak valid. Gunakan format tahun-bulan-tanggal.');
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (date.getUTCFullYear() !== Number(match[1]) ||
      date.getUTCMonth() !== Number(match[2]) - 1 ||
      date.getUTCDate() !== Number(match[3])) {
    throw new Error('Tanggal tidak valid. Periksa kembali tanggal pertemuan.');
  }
  return text;
}

function validateMonthString_(value) {
  const text = cleanText_(value, 7);
  const match = text.match(/^(\d{4})-(\d{2})$/);
  if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) {
    throw new Error('Bulan rekap tidak valid. Gunakan format tahun-bulan.');
  }
  return text;
}

function normalizeDateString_(value) {
  if (value instanceof Date) return Utilities.formatDate(value, 'Asia/Jakarta', 'yyyy-MM-dd');
  return String(value || '').trim();
}

function todayString_() {
  return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
}

function shiftDateString_(dateString, days) {
  const parts = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + days));
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return date.getUTCFullYear() + '-' + month + '-' + day;
}

function parseOptionalNumber_(value) {
  if (value === '' || value == null) return 0;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1 || number > 999) {
    throw new Error('Nomor absen harus berupa angka 1 sampai 999.');
  }
  return number;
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
