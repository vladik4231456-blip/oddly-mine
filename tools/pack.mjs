// node tools/pack.mjs
import {readFileSync,writeFileSync} from 'node:fs'
const load=name=>readFileSync(new URL('../shaft/'+name,import.meta.url),'utf8')
const order=["platform","config","repository","save","game","api","cloud","icons","board","lab","friends","art","render","ui","main"]
const output=order.map(name=>'// '+name+'\n'+load(name+'.js').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n;\n')
new Function('"use strict";\n'+output)
writeFileSync(new URL('../shaft/mine.js',import.meta.url),output)
