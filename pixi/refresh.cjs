const fs=require('node:fs'),crypto=require('node:crypto');
const files=fs.readdirSync('dist',{recursive:true}).filter(p=>fs.statSync('dist/'+p).isFile()&&p!=='sw.js').sort();
const template=fs.readFileSync('worker.template','utf8');
const hash=crypto.createHash('sha256').update(template);
for(const p of files)hash.update(p).update(fs.readFileSync('dist/'+p));
fs.writeFileSync('dist/sw.js',template.replace('__REV__',hash.digest('hex').slice(0,16)).replace('__FILES__',JSON.stringify(files)));
