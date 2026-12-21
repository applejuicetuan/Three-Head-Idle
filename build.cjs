const fs=require('node:fs')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const preview=process.argv.includes('--preview')
const html=read('shell.html').replace('三頭一心',preview?'v1.1 六波試玩':'v1.0 八波經典').replace('/*GAME*/',()=>[
  'const cfg='+JSON.stringify(JSON.parse(read(preview?'balance-preview.json':'balance.json'))),read('rules.js'),read('art.js').replace(/(dragons|rampart|citadel|relics|golems)_DATA/g,(_,name)=>fs.readFileSync(name+'.png').toString('base64')),read('bridge.js'),read('vfx.js'),read('play.js'),read('home.js'),read('forge.js'),read('transitions.js'),read('trial.js')
].join(';\n')) 
new (require('node:vm').Script)(html.split('<script>')[1].split('</script>')[0])
fs.writeFileSync(preview?'balance-preview.html':'index.html',html)
