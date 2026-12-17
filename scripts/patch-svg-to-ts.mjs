import {readFile, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

// svg-to-ts 12 calls the glob 7 callback API. Adapt only that call to glob 14.
const require = createRequire(import.meta.url);
const helper = require.resolve('svg-to-ts/src/lib/helpers/regex-helpers.js');
const glob = createRequire(helper)('glob');
if (typeof glob.glob !== 'function' || typeof glob.globSync !== 'function') {
  throw new TypeError('svg-to-ts requires the glob 14 override for the compatibility patch.');
}
const original = 'const getFilesFromRegex = util.promisify(glob_1.Glob);';
const replacement = `const getFilesFromRegex = async (pattern, options) => {
    const files = await glob_1.glob(pattern, options);
    return files.map(file => pattern.startsWith('./') && !file.startsWith('./') ? './' + file : file).sort();
};`;
const source = await readFile(helper, 'utf8');
if (source.includes(original)) {
  await writeFile(helper, source.replace(original, replacement));
} else if (!source.includes(replacement)) {
  throw new Error('Unsupported svg-to-ts helper: review the glob compatibility patch before upgrading.');
}
