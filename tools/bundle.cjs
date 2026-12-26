// Pack the classic scripts in index order. No build dependencies or remote assets.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const page = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?"\s*\/>/g,
    (_, file) => '<style>' + read(file) + '</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,
    (_, file) => '<script>' + read(file) + '</script>');
if (/<script src=|<link rel="stylesheet"/.test(page)) throw Error('Unbundled assets');
const destination = process.argv[2] || path.join(root, 'output', 'qingyu.html');
fs.mkdirSync(path.dirname(destination), { recursive: true });
fs.writeFileSync(destination, page);
