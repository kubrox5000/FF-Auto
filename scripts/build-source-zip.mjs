// يولّد أرشيف مضغوط لكود مصدر المشروع في public/project-source.zip
// يُشغَّل كخطوة ما قبل التشغيل/البناء (predev / prebuild) حتى يبقى الرابط داخل الموقع محدَّثًا دائمًا.
// يستثني عمدًا أي ملفات/مجلدات حساسة أو غير ضرورية (أسرار، تبعيات، نواتج بناء).

import { createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import archiver from 'archiver';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, '..');
const outputDir = join(projectRoot, 'public');
const outputFile = join(outputDir, 'project-source.zip');

// يبني نسخة "آمنة" من .env تحتوي فقط على المتغيرات التي يحتاج
// المستخدم لتعديلها يدويًا (مثل DATABASE_URL)، دون كشف أسرار
// البنية الداخلية الخاصة بمنصة HappySeeds/Reactus.
const EDITABLE_ENV_KEYS = new Set([
  'DATABASE_URL',
  'LLM_API_KEY',
  'LLM_BASE_URL',
  'NEXT_PUBLIC_UMAMI_SCRIPT_URL',
  'NEXT_PUBLIC_UMAMI_WEBSITE_ID',
]);

function buildSafeEnvContent() {
  const envPath = join(projectRoot, '.env');
  if (!existsSync(envPath)) return null;

  const lines = readFileSync(envPath, 'utf-8').split('\n');
  const kept = [];
  for (const line of lines) {
    const match = line.match(/^([A-Z0-9_]+)=/);
    if (match && EDITABLE_ENV_KEYS.has(match[1])) {
      kept.push(line);
    }
  }
  if (kept.length === 0) return null;
  return (
    '# عدّل القيم أدناه حسب مشروعك (مثل رابط قاعدة بياناتك الخاصة).\n' +
    '# تم حذف بقية المتغيرات الداخلية الخاصة بمنصة HappySeeds من هذا الملف لأسباب أمنية.\n' +
    kept.join('\n') +
    '\n'
  );
}

// أسماء مجلدات مستبعدة بالكامل: تبعيات، نواتج بناء، تحكم إصدار، مرفقات.
const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.git',
  '.next',
  '.open-next',
  '.wrangler',
  'out',
  'coverage',
  'attachements',
]);

// أسماء/امتدادات ملفات مستبعدة: أسرار وملفات نظام.
function isExcludedFile(name) {
  if (name === '.env') return true;
  if (name.startsWith('.env.') && name !== '.env.example') return true;
  if (name.endsWith('.tsbuildinfo')) return true;
  if (name === '.DS_Store') return true;
  if (name.endsWith('.pem')) return true;
  if (/^(npm|yarn|\.pnpm)-(debug|error)\.log/.test(name)) return true;
  if (name === 'project-source.zip') return true;
  return false;
}

function collectFiles(dir, baseDir, files) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      collectFiles(fullPath, baseDir, files);
    } else if (entry.isFile()) {
      if (isExcludedFile(entry.name)) continue;
      files.push(fullPath);
    }
  }
  return files;
}

async function main() {
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  const files = collectFiles(projectRoot, projectRoot, []);

  await new Promise((resolve, reject) => {
    const output = createWriteStream(outputFile);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', resolve);
    archive.on('warning', (err) => console.warn('[build-source-zip]', err.message));
    archive.on('error', reject);

    archive.pipe(output);

    for (const filePath of files) {
      const relPath = relative(projectRoot, filePath).split(sep).join('/');
      archive.file(filePath, { name: relPath });
    }

    // يضيف نسخة آمنة من .env (تحتوي فقط على المتغيرات القابلة للتعديل
    // مثل DATABASE_URL) حتى يستطيع المستخدم تعديلها يدويًا داخل الكود المحمَّل.
    const safeEnvContent = buildSafeEnvContent();
    if (safeEnvContent) {
      archive.append(safeEnvContent, { name: '.env' });
    }

    archive.finalize();
  });

  const sizeMb = (statSync(outputFile).size / (1024 * 1024)).toFixed(2);
  console.log(`[build-source-zip] تم إنشاء public/project-source.zip بنجاح (${files.length} ملف، ${sizeMb} MB)`);
}

main().catch((err) => {
  // خطوة اختيارية: لا نفشل عملية dev/build بسببها
  console.warn('[build-source-zip] تعذّر إنشاء أرشيف كود المصدر:', err.message);
});
