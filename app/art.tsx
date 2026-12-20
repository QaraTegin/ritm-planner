import {range,pad} from './model'
import {Moon} from 'lucide-react'
export function Flower(){
 return <svg viewBox="0 0 64 64" aria-hidden="true" width="38" height="38">{range(10).map(i=><ellipse key={i} cx="32" cy="15" rx="4.3" ry="12.5" transform={'rotate('+i*36+' 32 32)'} fill="currentColor"/>)}</svg>
}
function sparkle(x:number,y:number,r:number,k:number){
 return <path key={k} d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10" fill="#ffefdf" transform={'translate('+x+' '+y+') scale('+r/10+')'}/>
}
export function Scenery(){
 return <svg className="scenery" viewBox="0 0 420 224" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
 <defs>
  <linearGradient id="sky" x2="0.35" y2="1"><stop stopColor="#61369b"/><stop offset=".48" stopColor="#c860b0"/><stop offset=".73" stopColor="#ff9c97"/><stop offset="1" stopColor="#FFC69A"/></linearGradient>
  <radialGradient id="haze"><stop stopColor="#ffd8a9" stopOpacity=".9"/><stop offset="1" stopColor="#ff9d8e" stopOpacity="0"/></radialGradient>
  <linearGradient id="disk" x2="0" y2="1"><stop stopColor="#fffada"/><stop offset="1" stopColor="#ffbb91"/></linearGradient>
  <linearGradient id="veil"><stop stopColor="#703585"/><stop offset="1" stopColor="#703585" stopOpacity="0"/></linearGradient>
  <path id="fir" d="M0 0L-3 10L-1.6 9L-4.1 15L-2 14L-5.2 21L-2.7 19L-6.7 27L-1 25V32H1V25L6.7 27L2.7 19L5.2 21L2 14L4.1 15L1.6 9L3 10Z"/>
 </defs>
 <path fill="url(#sky)" d="M0 0H420V224H0Z"/>
 <circle cx="318" cy="115" r="118" fill="url(#haze)"/>
 {range(49).map(i=><circle key={i} cx={100+i*199%320} cy={i*i*31%97} r={i%4*.25+.25} opacity={.3+i%5*.1} fill="#fff"/>)}
 {[[217,61,4],[349,30,4],[268,32,3],[384,67,3],[295,77,2.4],[200,104,3]].map(([x,y,r],k)=>sparkle(x,y,r,k))}
 <circle cx="318" cy="115" r="34" fill="url(#disk)"/>
 <g stroke="#ffe0c5" opacity=".5" strokeLinecap="round"><path d="M358 94h38M371 91h24M227 104h76M248 101h31M251 87h14M332 115h50M360 112h32"/></g>
 <path d="M0 110L120 122L180 103L204 114L222 119L235 129L251 127L269 137L276 136L287 143L306 134L320 139L339 129L351 127L375 115L393 119L420 99V224H0Z" fill="#cc6599"/>
 <path d="M0 95L125 119L165 112L194 123L224 138L242 141L287 157L308 151L337 147L373 132L397 129L420 119V224H0Z" fill="#ad5297"/>
 <path d="M0 131L127 131Q165 137 207 154L248 164L284 172L322 170L340 163L380 158L420 145V224H0Z" fill="#81428f"/>
 <path d="M0 177L111 160Q201 159 293 195L349 207L420 179V224H0Z" fill="#633784"/>
 <path d="M172 224Q258 208 293 196T350 177L386 167L420 154V224Z" fill="#492c73"/>
 {range(61).map(i=>{const x=264+i*2.7,h=(.26+Math.sin(i*53)*.21)*(1+i/47);return <use href="#fir" fill="#492c73" key={i} transform={'translate('+x+','+(206-(x-264)*.338-h*23)+') scale('+h+')'}/>})}
 {[[404,85,3],[380,119,2.25],[361,146,1.3],[395,104,2.6],[342,158,1],[418,69,3.8],[321,166,1.1],[373,133,2.2]].map(([x,y,s],i)=><use href="#fir" key={i} fill="#412769" transform={'translate('+x+','+y+') scale('+s+')'}/>)}
 <rect width="315" height="224" fill="url(#veil)"/>
 </svg>
}
export function Trails(){
 return <svg className="trails" viewBox="0 0 320 300" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
 {range(21).map(i=><path key={i} d={'M-20 '+(80+i*6)+' C90 '+(50+i*3)+' 115 '+(255-i*2)+' 220 '+(150+i*3)+' S330 '+(100+i*8)+' 355 '+(110+i*8)} stroke="#fdd7fc" strokeOpacity={.35-i*.012} strokeWidth=".85"/>)}
 {[[59,50,5],[118,85,9],[149,48,3],[240,102,4],[71,229,4],[178,255,6],[216,227,3]].map(([x,y,r],k)=>sparkle(x,y,r,k))}
 </svg>
}
export function Glass({percent}:{percent:number}){
 const y=114-98*Math.min(percent,1)
 return <svg viewBox="0 0 104 132" width="93" height="119" aria-hidden="true">
 <defs>
 <linearGradient id="cup"><stop stopColor="#fff" stopOpacity=".53"/><stop offset=".18" stopColor="#fff" stopOpacity=".12"/><stop offset=".75" stopColor="#ffc3e3" stopOpacity=".19"/><stop offset="1" stopColor="#fff" stopOpacity=".5"/></linearGradient>
 <linearGradient id="water" x1="0" x2=".28" y1="0" y2="1"><stop stopColor="#8efaff"/><stop offset="1" stopColor="#548bff"/></linearGradient>
 <clipPath id="inside"><path d="M13 14Q52 19 91 14L80 111Q79 121 24 113Z"/></clipPath>
 </defs>
 <ellipse cx="52" cy="122" rx="35" ry="6" fill="#4a0b57" opacity=".16"/>
 <path d="M10 12Q8 6 52 6T94 12L82 115Q81 125 22 117Z" fill="url(#cup)" stroke="#ffedff" strokeWidth="2"/>
 <g clipPath="url(#inside)">
 <g style={{transform:'translateY('+y+'px)',transition:'transform .6s cubic-bezier(.2,.8,.2,1)'}}>
 <path d="M4 1Q22 -7 49 0T100 -2V122H4Z" fill="#a2fbff"/>
 <path d="M4 0Q28 11 56 3T100 1V122H4Z" fill="url(#water)"/>
 {[[40,15,2],[36,29,3.5],[58,49,1.8],[64,17,1.8],[42,60,2.8]].map(([x,y,r],i)=><circle cx={x} cy={y} r={r} key={i} stroke="#fff" fill="none" strokeOpacity=".7"/>)}
 </g></g>
 <ellipse cx="52" cy="11" rx="42" ry="5.6" stroke="#fff2ff" strokeWidth="2" fill="none"/>
 <path d="M18 22L26 95M85 28L83 47" fill="none" stroke="#fff" strokeWidth="3" strokeOpacity=".48" strokeLinecap="round"/>
 </svg>
}
export function Dial({mins}:{mins:number}){
 const p=Math.min(1,mins/720),angle=(p-1)*Math.PI
 return <div className="dial">
 <svg viewBox="0 0 280 148" aria-hidden="true">
 <defs>
 <linearGradient id="sleepArc"><stop stopColor="#a5bbff"/><stop offset=".48" stopColor="#ffd6fc"/><stop offset=".82" stopColor="#ffd6af"/><stop offset="1" stopColor="#fff1ba"/></linearGradient>
 <radialGradient id="sheen" cx=".5" cy="1" r=".9"><stop stopColor="#ffbcf5" stopOpacity=".04"/><stop offset="1" stopColor="#fecddf" stopOpacity=".19"/></radialGradient>
 </defs>
 <path d="M30 133a110 110 0 01110-110a110 110 0 01110 110Z" fill="url(#sheen)"/>
 {range(61).map(i=><path key={i} d={'M140 5v'+(i%5===0?'10':'5')} transform={'rotate('+(i*3-90)+' 140 133)'} stroke={i/60<=p?'#ffe9fa':'#ffcffb77'} strokeWidth={i%5===0?2:1.5} strokeLinecap="round"/>)}
 <path d="M30 133a110 110 0 01220 0" fill="none" stroke="#fff" strokeOpacity=".19" strokeWidth="9" strokeLinecap="round"/>
 <path d="M30 133a110 110 0 01220 0" fill="none" pathLength="100" stroke="url(#sleepArc)" strokeDasharray={100*p+' 100'} strokeWidth="9" strokeLinecap="round"/>
 <circle cx={140+110*Math.cos(angle)} cy={133+110*Math.sin(angle)} r="8" fill="#fff" stroke="#ffc2ef" strokeWidth="3"/>
 {[[90,73,4],[176,52,5],[191,76,3],[114,48,2.5]].map(([x,y,r],k)=>sparkle(x,y,r,k))}
 </svg>
 <div className="dialnum"><Moon size={29} strokeWidth={1.2} fill="#ffe2aa" color="#ffecbe"/><div>{Math.floor(mins/60)}<small> ч </small>{pad(mins%60)}<small> мин</small></div></div>
 </div>
}
export function Weather({i}:{i:number}){
 const cloud=i<5,sun=i>=4,id='w'+i
 return <svg viewBox="0 0 64 60" width="52" height="49" aria-hidden="true">
 <defs>
 <linearGradient id={id+'c'} x1=".1" x2=".5" y2="1"><stop stopColor={i<3?'#d1d6ff':'#fff'}/><stop offset="1" stopColor={i<3?'#858bc8':'#cad4ff'}/></linearGradient>
 <radialGradient id={id+'s'} cx=".34" cy=".29" r=".74"><stop stopColor="#fffab4"/><stop offset=".6" stopColor="#ffd35c"/><stop offset="1" stopColor="#ff9636"/></radialGradient>
 </defs>
 {sun&&<g transform={i===5?'translate(32 30)':'translate(42 22) scale(.74)'}>{range(10).map(j=><path key={j} d="M0 -21v-4.5" stroke="#ffda76" strokeWidth="3.6" strokeLinecap="round" transform={'rotate('+j*36+')'}/>)}<circle r="16.8" fill={'url(#'+id+'s)'}/></g>}
 {cloud&&<path d="M17 40C1 40 2 20 16 20C19 1 45 4 46 21C62 20 63 40 48 40Z" transform={i===4?'translate(0 11) scale(.86)':i===3?'translate(0 5)':'translate(1 -2)'} fill={'url(#'+id+'c)'}/>}
 {i<3&&<path d={i===1?'M19 43l-3 6M46 43l-3 6':'M20 43l-3 6M33 44l-3 7M46 43l-3 6'} stroke="#8bdcff" strokeWidth="3.7" strokeLinecap="round"/>}
 {i===1&&<path d="M32 32H41L34 42H39L25 57L29 46H23Z" fill="#ffda71"/>}
 </svg>
}
