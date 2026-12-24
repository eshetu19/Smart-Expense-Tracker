import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const sourceRoots = [
  path.resolve(process.cwd(), 'src'),
  path.resolve(process.cwd(), 'scripts'),
];

const collectJavaScriptFiles = async (directory) => {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectJavaScriptFiles(fullPath)));
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      files.push(fullPath);
    }
  }

  return files;
};

const files = [];

for (const root of sourceRoots) {
  try {
    files.push(...(await collectJavaScriptFiles(root)));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

let failed = 0;

for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], {
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    failed += 1;
    process.stderr.write(result.stderr || result.stdout);
  }
}

if (failed > 0) {
  process.stderr.write(`Syntax check failed for ${failed} file(s).\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`Syntax check passed for ${files.length} JavaScript file(s).\n`);
}
