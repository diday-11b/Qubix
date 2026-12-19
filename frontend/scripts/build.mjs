import { readdir, readFile, mkdir, copyFile, writeFile, rm, lstat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { browserConfig, browserConfigScript } from './browser-config.mjs';
import { verifyBuild } from './verify-build.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
const excluded = new Set(['.git','.github','.vercel','.agents','.codex','node_modules','dist','scripts','tests','supabase']);
const archivedPrototype = 'qubix_live_classroom_game_host_arena';
const bundledLicense = 'assets/vendor/supabase-2.118.0.LICENSE.txt';
const extensions = new Set(['.html','.css','.js','.json','.svg','.png','.jpg','.jpeg','.webp','.gif','.ico','.avif','.mp3','.wav','.ogg','.mp4','.webm','.woff','.woff2','.ttf','.pdf']);
const faviconLink = '<link rel="icon" type="image/svg+xml" href="/assets/brand/qubix-owl-mark.svg">';
let localSource = '';
try { localSource = await readFile(path.join(root,'assets/supabase-config.js'),'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const config = browserConfig(process.env, localSource);
// Never delete an arbitrary or symlinked output directory.
if (output !== path.resolve(root,'dist') || path.dirname(output) !== root) throw new Error('Unsafe output path.');
try { if ((await lstat(output)).isSymbolicLink()) throw new Error('Output directory must not be a symlink.'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
await rm(output,{recursive:true,force:true});
let count = 0;
async function copy(directory, relative = '') {
  for (const entry of await readdir(directory,{withFileTypes:true})) {
    if (entry.name.startsWith('.') || excluded.has(entry.name)) continue;
    const rel = path.join(relative, entry.name);
    if (rel === archivedPrototype) continue;
    if (entry.isDirectory()) { await copy(path.join(directory,entry.name),rel); continue; }
    const publicPath = rel.split(path.sep).join('/');
    if (!entry.isFile()) continue;
    if (!extensions.has(path.extname(entry.name).toLowerCase()) && publicPath !== bundledLicense) continue;
    if (['assets/supabase-config.js','assets/supabase-config.example.js','package.json'].includes(publicPath)) continue;
    const destination = path.join(output,rel);
    await mkdir(path.dirname(destination),{recursive:true});
    if (path.extname(entry.name).toLowerCase() === '.html') {
      const source = await readFile(path.join(directory,entry.name),'utf8');
      const content = /rel=["'][^"']*icon/i.test(source) ? source : source.replace(/<\/head>/i, `  ${faviconLink}\n</head>`);
      await writeFile(destination,content);
    } else await copyFile(path.join(directory,entry.name),destination);
    count++;
  }
}
await copy(root);
await mkdir(path.join(output,'assets'),{recursive:true});
await writeFile(path.join(output,'assets/supabase-config.js'), browserConfigScript(config));
if (!config) console.warn('Local practice build: account features need Supabase environment variables.');
await verifyBuild(output);
console.log(`Built ${count+1} public files into dist. Supabase configuration: ${config?'configured (public key only)':'local practice only'}.`);
