import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
const notices = [
  'Logos browser dependencies\nGenerated from the locked installed packages. License text is preserved below.\n',
];
for (const [relative, entry] of Object.entries(lock.packages)) {
  if (!relative || entry.dev || !relative.startsWith('node_modules/')) continue;
  const directory = join(root, relative);
  const info = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));
  notices.push(
    `\n${'='.repeat(72)}\n${info.name} ${info.version} · ${info.license ?? 'See license text'}\n`,
  );
  const files = readdirSync(directory).filter((name) =>
    /^(?:licen[cs]e(?:[.-]|$)|OFL\.txt$)/i.test(name),
  );
  const upstream = {
    '@react-three/fiber': 'react-three-fiber-LICENSE.txt',
  }[info.name];
  if (upstream) notices.push(readFileSync(join(root, 'licenses', upstream), 'utf8'));
  if (!files.length) {
    // These MathJax font tarballs declare Apache-2.0 but omit the standard text.
    // Preserve that text explicitly rather than silently dropping their notice.
    if (
      ['@mathjax/mathjax-newcm-font', '@mathjax/mathjax-tex-font'].includes(info.name) &&
      info.license === 'Apache-2.0'
    ) {
      notices.push(readFileSync(join(root, 'licenses/MathJax-fonts-APACHE-2.0.txt'), 'utf8'));
      continue;
    }
    if (!upstream) throw new Error(`Missing license text for ${info.name}`);
  }
  for (const filename of files) notices.push(readFileSync(join(directory, filename), 'utf8'));
}
writeFileSync(
  join(root, 'public/THIRD_PARTY_NOTICES.txt'),
  notices
    .join('\n')
    .replace(/\r\n/g, '\n')
    .replace(/[\t ]+$/gm, ''),
);
