// Pack the classic scripts in index order. No build dependencies or remote assets.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const args = process.argv.slice(2);
const demo = args.includes('--demo');
const page = read('index.html')
  .replace('<html lang="zh-CN">', demo ? '<html lang="zh-CN" data-demo>' : '<html lang="zh-CN">')
  .replace(/<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?"\s*\/>/g,
    (_, file) => '<style>' + read(file) + '</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,
    (_, file) => '<script>' + read(file) + '</script>');
if (/<script src=|<link rel="stylesheet"/.test(page)) throw Error('Unbundled assets');
const destination = args.find(arg => arg !== '--demo') || path.join(root, 'output', demo ? 'demo.html' : 'qingyu.html');
fs.mkdirSync(path.dirname(destination), { recursive: true });
fs.writeFileSync(destination, page);
