import {copyFile, mkdir} from 'node:fs/promises';

await mkdir('dist/icons', {recursive: true});
await Promise.all(
  ['package.json', 'README.md', 'LICENSE.md', 'LICENSE-AGPL', 'LICENSE-BIIT']
    .map(file => copyFile(file, `dist/icons/${file}`))
);
