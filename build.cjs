const fs=require('node:fs')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const html=read('shell.html').replace('/*GAME*/',()=>[
  'const cfg='+JSON.stringify(JSON.parse(read('balance.json'))),read('rules.js'),read('art.js').replace(/(dragons|rampart|citadel|relics|golems)_DATA/g,(_,name)=>fs.readFileSync(name+'.png').toString('base64')),read('bridge.js'),read('vfx.js'),read('play.js'),read('home.js'),read('forge.js'),read('transitions.js'),read('trial.js')
].join(';\n')) 
new (require('node:vm').Script)(html.split('<script>')[1].split('</script>')[0])
fs.writeFileSync('index.html',html)
