const fs=require('fs'),es=require('esbuild');const rd=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const v=es.buildSync({entryPoints:[__dirname+'/src/vendor.js'],bundle:true,minify:true,format:'iife',globalName:'THREE',write:false,legalComments:'none'}).outputFiles[0].text;
const f=(p,fam,w)=>`@font-face{font-family:"${fam}";font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(__dirname+'/node_modules/@fontsource/'+p).toString('base64')}) format("woff2")}`;
const fonts=[f('chango/files/chango-latin-400-normal.woff2','Chango',400),f('barlow-condensed/files/barlow-condensed-latin-600-normal.woff2','Barlow Condensed',600),f('barlow-condensed/files/barlow-condensed-latin-700-normal.woff2','Barlow Condensed',700)].join('\n');
const g=['art','world','audio','table','game','pwa'].map(n=>rd('src/'+n+'.js')).join('\n').replaceAll('{{VERSIONE}}',JSON.parse(rd('package.json')).version.replace(/\.0$/,''));
const ver=JSON.parse(rd('package.json')).version.replace(/\.0$/,'');const segno=k=>'data:image/svg+xml;base64,'+Buffer.from(rd('src/firma/ilkajino-segno-'+k+'.svg')).toString('base64');
fs.writeFileSync(__dirname+'/sw.js',rd('src/sw.js').replace('/*VERSIONE*/',ver));
const h=rd('src/index.src.html').replaceAll('{{VERSIONE}}',ver).replace('{{SEGNO-CHIARO}}',segno('chiaro')).replace('{{SEGNO-SCURO}}',segno('scuro')).replace('/*FONTS*/',()=>fonts).replace('/*THREE*/',()=>'/* three.js 0.188.0 — licenza MIT */\n'+v.replace(/<\/script/g,'<\\/script')).replace('/*GAME*/',()=>g);
fs.writeFileSync(__dirname+'/index.html',h);
// anteprima privata: una pagina sola, senza installazione né collegamenti ai file del sito
if(process.argv[2])fs.writeFileSync(process.argv[2],h.replace(/<meta property="og:[^>]*>|<meta name="twitter[^>]*>|<link rel="(manifest|icon|apple-touch-icon)"[^>]*>/g,'').replace("const web = location.protocol.startsWith('http')",'const web = false').replace("if (window.instEv) ready();",'').replace("addEventListener('instready', ready);",''));console.log((h.length/1024|0)+' KB');
