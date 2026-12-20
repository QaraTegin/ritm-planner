// Run from the repository root with npm run build:pages.
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises'
import path from 'node:path'
import {build} from 'esbuild'
import sharp from 'sharp'

const dest='docs'
await mkdir(dest,{recursive:true})
const result=await build({
  stdin:{
    resolveDir:process.cwd(),
    contents:"import {createRoot} from 'react-dom/client';import {createElement} from 'react';import Home from './app/page';import './app/globals.css';createRoot(document.getElementById('root')).render(createElement(Home))"
  },
  target:['safari16','chrome110','firefox115'],
  jsx:'automatic',
  define:{'process.env.NODE_ENV':'"production"','process.env.NEXT_PUBLIC_RITM_STORAGE':'"device"'},
  plugins:[{
    name:'browser-only',
    setup(ctx){
      // Never ship the authenticated server hook in the Pages bundle.
      ctx.onResolve({filter:/^\.\/use-plan$/},()=>({path:'storage',namespace:'device'}))
      ctx.onLoad({filter:/.*/,namespace:'device'},()=>({
        contents:"export {useLocalPlan as usePlan} from './app/local'",
        resolveDir:process.cwd()
      }))
    }
  }],
  bundle:true,format:'iife',minify:true,legalComments:'inline',
  metafile:true,outfile:'docs/ritm.js'
})
if(Object.keys(result.metafile.inputs).some(name=>name.endsWith('app/use-plan.ts')||name.includes('app/api/')))throw Error('Server import in static bundle')
const notices=[]
for(const pkg of ['react','react-dom','scheduler','zod','lucide-react']){
  const license=await readFile(path.join('node_modules',pkg,'LICENSE'),'utf8')
  notices.push(pkg+'\n'+license)
}
await writeFile('docs/licenses.txt',notices.join('\n\n'))
await copyFile('public/favicon.svg','docs/favicon.svg')
await sharp('public/favicon.svg',{density:576}).resize(512,512).flatten({background:'#932c80'}).png().toFile('docs/icon.png')
await writeFile('docs/.nojekyll','\n')
await writeFile('docs/site.webmanifest',JSON.stringify({
  name:'Ритм · Личный планер',short_name:'Ритм',lang:'ru',
  start_url:'./',scope:'./',display:'standalone',background_color:'#532484',theme_color:'#762e81',
  icons:[{src:'./icon.png',sizes:'512x512',type:'image/png'}]
},null,2))
await writeFile('docs/index.html',`<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#762e81">
  <meta name="description" content="Планируй неделю, отмечай привычки и следи за своими целями. Записи хранятся в твоём браузере.">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="Ритм">
  <title>Ритм · Личный планер</title>
  <link rel="icon" type="image/svg+xml" href="./favicon.svg">
  <link rel="apple-touch-icon" href="./icon.png">
  <link rel="manifest" href="./site.webmanifest">
  <link rel="stylesheet" href="./ritm.css">
  <script defer src="./ritm.js"></script>
</head>
<body><div id="root"></div><noscript>Включи JavaScript для работы планера.</noscript></body>
</html>
`)
