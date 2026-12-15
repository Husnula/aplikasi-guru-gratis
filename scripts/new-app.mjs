#!/usr/bin/env node

import { cp, mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(rootDir, 'shared', 'boilerplate');
const appsDir = path.join(rootDir, 'apps');

const [slug, ...nameParts] = process.argv.slice(2);
const appName = nameParts.join(' ').trim();

function fail(message) {
  console.error(`\nGagal: ${message}\n`);
  console.error('Contoh:');
  console.error('  npm run new-app -- 01-presensi-kelas "Presensi Kelas Tap Nama"\n');
  process.exit(1);
}

if (!slug || !appName) {
  fail('Nama folder dan nama aplikasi wajib diisi.');
}

if (!/^\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  fail('Nama folder harus berformat NN-nama-aplikasi, misalnya 01-presensi-kelas.');
}

if (/[<>{}\r\n]/.test(appName)) {
  fail('Nama aplikasi tidak boleh mengandung <, >, {, }, atau baris baru.');
}

const destinationDir = path.join(appsDir, slug);

async function exists(target) {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

function escapeForAppsScript(value) {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function escapeForHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function replacePlaceholders(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await replacePlaceholders(target);
      continue;
    }

    if (!/\.(gs|html|md|json)$/i.test(entry.name)) continue;

    const original = await readFile(target, 'utf8');
    if (!original.includes('{{APP_NAME}}')) continue;

    const replacement = entry.name.endsWith('.gs')
      ? escapeForAppsScript(appName)
      : entry.name.endsWith('.html')
        ? escapeForHtml(appName)
        : appName;

    await writeFile(target, original.replaceAll('{{APP_NAME}}', replacement), 'utf8');
  }
}

if (await exists(destinationDir)) {
  fail(`Folder apps/${slug} sudah ada. Generator tidak menimpa aplikasi lama.`);
}

await mkdir(appsDir, { recursive: true });
await cp(sourceDir, destinationDir, { recursive: true, errorOnExist: true });
await replacePlaceholders(destinationDir);

console.log(`\nBerhasil membuat apps/${slug}/ untuk "${appName}".\n`);
console.log('Langkah berikutnya:');
console.log(`1. Ubah CONFIG, HEADERS, dan logika khusus di apps/${slug}/Code.gs`);
console.log(`2. Sesuaikan form dan tampilan di apps/${slug}/Index.html`);
console.log(`3. Lengkapi apps/${slug}/README.md dengan bahasa untuk guru`);
console.log('4. Buat template Spreadsheet dan isi template-spreadsheet.md');
console.log('5. Jalankan npm run validate\n');
