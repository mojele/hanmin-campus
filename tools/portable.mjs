// Embed the production bundle, local fonts and license notices for file:// use.
import fs from 'node:fs'
const read = (name) => fs.readFileSync(name, 'utf8')
const file = 'dist/Hanmin3D.html'
const notices = ['three', 'lucide', '@fontsource-variable/noto-sans-kr']
  .map((name) => name + '\n' + read('node_modules/' + name + '/LICENSE'))
  .join('\n')
let html = read('dist/index.html').replace(/(src|href)="(\/assets\/[^"]+\.jpg)"/g,
  (_,attr,file)=>attr+'="data:image/jpeg;base64,'+fs.readFileSync('dist'+file).toString('base64')+'"')
html = html.replace(
  /<script [^>]*src="(\/assets\/[^"]+)"[^>]*><\/script>/,
  (_, name) =>
    '<script type="module">' + read('dist' + name).replaceAll('</script', '<\\/script') + '</script>',
)
html = html.replace(/<link rel="stylesheet" [^>]*href="(\/assets\/[^"]+)"[^>]*>/, (_, name) => {
  const css = read('dist' + name).replace(
    /url\((\/assets\/[^)]+.woff2)\)/g,
    (_, font) => 'url(data:font/woff2;base64,' + fs.readFileSync('dist' + font).toString('base64') + ')',
  )
  return '<style>' + css + '</style>'
})
fs.writeFileSync(file, html + '\n<!-- Third party notices\n' + notices + '\n-->')
console.log(file, Math.round(fs.statSync(file).size / 1024) + ' KB')
