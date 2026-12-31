// Pack the classic scripts in index order. No build dependencies or remote assets.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
// 统一换行，确保 Windows 打包的 HTML、ZIP 内页面与 GitHub 源文件一致。
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const args = process.argv.slice(2);
const demo = args.includes('--demo');
function inlineStyle(file) {
  const bundled = read(file).replace(/url\(\.\.\/assets\/((?:fluent\/)?[a-z-]+\.(svg|jpg))\)/g,
    (_, image, ext) => {
      const type = ext === 'svg' ? 'svg+xml' : 'jpeg';
      return 'url(data:image/' + type + ';base64,' +
        fs.readFileSync(path.join(root, 'assets', image)).toString('base64') + ')';
    });
  if (/url\(\s*['"]?\.\.\//.test(bundled)) throw Error('未打包的样式资源 ' + file);
  return '<style>' + bundled + '</style>';
}
const offlinePolicy = `<meta http-equiv="Content-Security-Policy" content="connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">`;
const page = read('index.html')
  .replaceAll('assets/qingyu.svg', 'data:image/svg+xml;base64,' +
    Buffer.from(read('assets/qingyu.svg')).toString('base64'))
  .replace('<head>', demo ? '<head>\n' + offlinePolicy : '<head>')
  .replace('</head>', '<!--\n' + read('assets/fluent/LICENSE.txt') + '\n-->\n</head>')
  .replace('<html lang="zh-CN">', demo ? '<html lang="zh-CN" data-demo>' : '<html lang="zh-CN">')
  .replace(/<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?"\s*\/>/g,
    (_, file) => inlineStyle(file))
  .replace(/<script src="([^"]+)"><\/script>/g,
    (_, file) => '<script>' + read(file) + '</script>');
if (/<script src=|<link rel="stylesheet"/.test(page)) throw Error('Unbundled assets');
if (demo && (!page.includes('<html lang="zh-CN" data-demo>') || !page.includes(offlinePolicy))) {
  throw Error('Missing demo mode or offline policy');
}
const destination = args.find(arg => arg !== '--demo') || path.join(root, 'output', demo ? 'demo.html' : 'qingyu.html');
fs.mkdirSync(path.dirname(destination), { recursive: true });
fs.writeFileSync(destination, page);
