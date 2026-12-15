#!/usr/bin/env node

import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];

const requiredRootFiles = [
  'README.md',
  'CHANGELOG.md',
  'CONTRIBUTING.md',
  'LICENSE',
  'package.json',
  '.gitignore',
  'docs/panduan-pasang.md',
  'docs/panduan-update.md',
  'docs/privasi.md',
  'docs/membuat-aplikasi-baru.md',
  'docs/checklist-rilis.md',
  'katalog/index.html',
  'katalog/panduan.html',
  'scripts/new-app.mjs',
  'scripts/validate-repo.mjs'
];

const requiredAppFiles = [
  'README.md',
  'CHANGELOG.md',
  'Code.gs',
  'Index.html',
  'appsscript.json',
  'template-spreadsheet.md',
  'screenshots/.gitkeep'
];

async function exists(relativePath) {
  try {
    await stat(path.join(rootDir, relativePath));
    return true;
  } catch {
    return false;
  }
}

async function readText(relativePath) {
  return readFile(path.join(rootDir, relativePath), 'utf8');
}

function checkJavaScriptSyntax(code, label) {
  try {
    // Hanya memeriksa sintaks; kode tidak dijalankan.
    new Function(code);
  } catch (error) {
    errors.push(`${label} memiliki kesalahan sintaks JavaScript: ${error.message}`);
  }
}

function extractInlineScripts(html) {
  return [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
    .map((match) => match[1])
    .filter((script) => script.trim());
}

async function validateAppDirectory(relativeDir, { allowPlaceholder = false } = {}) {
  for (const file of requiredAppFiles) {
    const target = path.join(relativeDir, file);
    if (!(await exists(target))) {
      errors.push(`Berkas wajib tidak ditemukan: ${target}`);
    }
  }

  const manifestPath = path.join(relativeDir, 'appsscript.json');
  if (await exists(manifestPath)) {
    try {
      const manifest = JSON.parse(await readText(manifestPath));
      if (manifest.runtimeVersion !== 'V8') {
        warnings.push(`${manifestPath} tidak memakai runtime V8.`);
      }
      if (!manifest.webapp?.executeAs || !manifest.webapp?.access) {
        errors.push(`${manifestPath} belum mengatur webapp.executeAs dan webapp.access.`);
      }
    } catch (error) {
      errors.push(`${manifestPath} bukan JSON yang valid: ${error.message}`);
    }
  }

  const codePath = path.join(relativeDir, 'Code.gs');
  if (await exists(codePath)) {
    const code = await readText(codePath);
    checkJavaScriptSyntax(code, codePath);
    if (!allowPlaceholder && code.includes('{{APP_NAME}}')) {
      errors.push(`${codePath} masih mengandung placeholder {{APP_NAME}}.`);
    }
    if (!/function doGet\(/.test(code)) {
      errors.push(`${codePath} tidak memiliki fungsi doGet().`);
    }
    if (!code.includes('function setupSpreadsheet()')) {
      errors.push(`${codePath} tidak memiliki fungsi setupSpreadsheet().`);
    }
  }

  const indexPath = path.join(relativeDir, 'Index.html');
  if (await exists(indexPath)) {
    const html = await readText(indexPath);
    extractInlineScripts(html).forEach((script, index) => {
      checkJavaScriptSyntax(script, `${indexPath} script ${index + 1}`);
    });
    if (!allowPlaceholder && html.includes('{{APP_NAME}}')) {
      errors.push(`${indexPath} masih mengandung placeholder {{APP_NAME}}.`);
    }
  }

  const frontendPath = path.join(relativeDir, 'frontend', 'index.html');
  if (await exists(frontendPath)) {
    const frontend = await readText(frontendPath);
    extractInlineScripts(frontend).forEach((script, index) => {
      checkJavaScriptSyntax(script, `${frontendPath} script ${index + 1}`);
    });
    if (!allowPlaceholder && frontend.includes('{{APP_NAME}}')) {
      errors.push(`${frontendPath} masih mengandung placeholder {{APP_NAME}}.`);
    }
    const codeForApi = (await exists(codePath)) ? await readText(codePath) : '';
    if (!codeForApi.includes('function doPost(')) {
      errors.push(`${relativeDir} punya frontend tetapi Code.gs tidak memiliki doPost() sebagai API.`);
    }
  }

  const templatePath = path.join(relativeDir, 'template-spreadsheet.md');
  if (!allowPlaceholder && (await exists(templatePath))) {
    const template = await readText(templatePath);
    if (template.includes('Belum tersedia') || template.includes('Belum diuji')) {
      warnings.push(`${relativeDir} belum memiliki tautan template/demo yang teruji.`);
    }
  }
}

function extractCatalogApps(html) {
  const marker = 'const APPS =';
  const start = html.indexOf(marker);
  if (start === -1) return null;

  const arrayStart = html.indexOf('[', start);
  if (arrayStart === -1) return null;

  let depth = 0;
  let inString = false;
  let quote = '';
  let escaped = false;

  for (let index = arrayStart; index < html.length; index++) {
    const char = html[index];

    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) inString = false;
      continue;
    }

    if (char === '"' || char === "'" || char === '`') {
      inString = true;
      quote = char;
    } else if (char === '[') {
      depth++;
    } else if (char === ']') {
      depth--;
      if (depth === 0) {
        const arrayCode = html.slice(arrayStart, index + 1);
        return Function(`"use strict"; return (${arrayCode});`)();
      }
    }
  }

  return null;
}

async function validateCatalog() {
  const html = await readText('katalog/index.html');
  extractInlineScripts(html).forEach((script, index) => {
    checkJavaScriptSyntax(script, `katalog/index.html script ${index + 1}`);
  });

  let apps;
  try {
    apps = extractCatalogApps(html);
  } catch (error) {
    errors.push(`Data APPS pada katalog tidak dapat dibaca: ${error.message}`);
    return;
  }

  if (!Array.isArray(apps)) {
    errors.push('Data APPS tidak ditemukan pada katalog/index.html.');
    return;
  }

  if (apps.length !== 16) {
    warnings.push(`Katalog berisi ${apps.length} aplikasi; katalog awal berisi 16 aplikasi.`);
  }

  const numbers = new Set();
  const names = new Set();

  for (const app of apps) {
    if (numbers.has(app.number)) errors.push(`Nomor katalog duplikat: ${app.number}`);
    if (names.has(app.name)) errors.push(`Nama aplikasi katalog duplikat: ${app.name}`);
    numbers.add(app.number);
    names.add(app.name);

    if (!['guru', 'sekolah'].includes(app.category)) {
      errors.push(`Kategori tidak dikenal pada ${app.name}: ${app.category}`);
    }
    if (!['segera', 'tersedia'].includes(app.status)) {
      errors.push(`Status tidak dikenal pada ${app.name}: ${app.status}`);
    }
    if (app.status === 'tersedia') {
      // Demo bersifat opsional: aplikasi boleh tersedia hanya dengan tautan salin.
      if (app.demoUrl && !/^https:\/\//.test(app.demoUrl)) {
        errors.push(`${app.name} demoUrl terisi tetapi belum berupa URL HTTPS.`);
      }
      if (!/^https:\/\//.test(app.copyUrl || '')) {
        errors.push(`${app.name} berstatus tersedia tetapi copyUrl belum berupa URL HTTPS.`);
      }
    }
  }
}

async function scanForSecrets(directory = rootDir, relative = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  const secretPatterns = [
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /ghp_[A-Za-z0-9]{30,}/,
    /github_pat_[A-Za-z0-9_]{30,}/,
    /AIza[0-9A-Za-z_-]{30,}/
  ];

  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const relativePath = path.join(relative, entry.name);
    const absolutePath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      await scanForSecrets(absolutePath, relativePath);
      continue;
    }

    if (!/\.(md|gs|html|js|mjs|json|ya?ml|txt)$/i.test(entry.name)) continue;
    const content = await readFile(absolutePath, 'utf8');
    if (secretPatterns.some((pattern) => pattern.test(content))) {
      errors.push(`Kemungkinan rahasia ditemukan pada ${relativePath}. Periksa sebelum publikasi.`);
    }
  }
}

for (const file of requiredRootFiles) {
  if (!(await exists(file))) errors.push(`Berkas wajib tidak ditemukan: ${file}`);
}

try {
  JSON.parse(await readText('package.json'));
} catch (error) {
  errors.push(`package.json bukan JSON yang valid: ${error.message}`);
}

await validateAppDirectory('shared/boilerplate', { allowPlaceholder: true });
await validateCatalog();

const appsDir = path.join(rootDir, 'apps');
let appEntries = [];
try {
  appEntries = await readdir(appsDir, { withFileTypes: true });
} catch {
  errors.push('Folder apps/ tidak ditemukan.');
}

let appCount = 0;
for (const entry of appEntries) {
  if (!entry.isDirectory()) continue;
  appCount++;
  if (!/^\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.name)) {
    errors.push(`Nama folder aplikasi tidak sesuai format NN-nama-aplikasi: apps/${entry.name}`);
  }
  await validateAppDirectory(path.join('apps', entry.name));
}

await scanForSecrets();

console.log('\nValidasi repo Aplikasi Guru Gratis');
console.log(`- Folder aplikasi terdeteksi: ${appCount}`);
console.log(`- Peringatan: ${warnings.length}`);
warnings.forEach((warning) => console.log(`  ! ${warning}`));
console.log(`- Kesalahan: ${errors.length}`);
errors.forEach((error) => console.error(`  × ${error}`));

if (errors.length) {
  console.error('\nValidasi gagal. Perbaiki kesalahan di atas sebelum publikasi.\n');
  process.exit(1);
}

console.log('\nValidasi berhasil.\n');
