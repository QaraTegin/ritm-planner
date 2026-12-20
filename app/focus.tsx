"use client"
import {useEffect,useRef,useState} from 'react'
import {Play, Pause, RotateCcw, Wind, Timer, X} from 'lucide-react'
import {moscow,pad} from './model'
import {Scenery} from './art'

type Run={date:string,end:number,rest:number,total:number}
function fresh(min:number):Run{return {date:moscow().date,end:0,rest:min*60,total:min}}
function remember(value:Run|null){
 try{if(value)localStorage.setItem('ritm:timer',JSON.stringify(value));else localStorage.removeItem('ritm:timer')}catch{}
}
export function Focus({minutes,finish}:{minutes:number,finish:(date:string,min:number)=>void}){
 const [run,setRun]=useState<Run>(()=>fresh(minutes))
 const [breath,setBreath]=useState(false)
 const [stamp,setStamp]=useState(0)
 const [choice,choose]=useState(minutes)
 const [now,setNow]=useState(Date.now)
 const done=useRef(false)
 useEffect(()=>{
   try{
    const v=JSON.parse(localStorage.getItem('ritm:timer')||'null')
    if(v?.total>0&&v.rest>0){setRun(v);choose(v.total)}else{setRun(fresh(minutes));choose(minutes)}
   }catch{}
   function update(e:StorageEvent){if(e.key==='ritm:timer'){const v=e.newValue?JSON.parse(e.newValue):fresh(minutes);setRun(v);choose(v.total)}}
   window.addEventListener('storage',update);return ()=>window.removeEventListener('storage',update)
 },[minutes])

 useEffect(()=>{if(!run.end&&!breath)return
  const t=setInterval(()=>setNow(Date.now()),250)
  return ()=>clearInterval(t)
 },[run.end,breath])
 const seconds=run.end?Math.max(0,Math.ceil((run.end-now)/1000)):run.rest
 function update(v:Run){setNow(Date.now());setRun(v);remember(v)}
 function reset(min:number){choose(min);setRun(fresh(min));remember(null)}
 useEffect(()=>{
  if(!run.end||seconds>0){done.current=false;return}
  if(done.current)return
  done.current=true
  let won=true
  try{won=JSON.parse(localStorage.getItem('ritm:timer')||'null')?.end===run.end}catch{}
  if(won)finish(run.date,run.total)
  reset(choice)
 },[seconds,run.end])
 const elapsed=Math.max(0,Math.floor((now-stamp)/1000))
 useEffect(()=>{if(breath&&elapsed>=60)setBreath(false)},[breath,elapsed])
 const phase=elapsed%8
 return <>
 <div className="card focus">
 <Scenery/>
 <div className="cardHead"><h2><Timer/>Фокус</h2><button className="icon glass breathbtn" onClick={()=>{setNow(Date.now());setStamp(Date.now());setBreath(true)}} title="Дыхание · 1 минута" aria-label="Дыхание · 1 минута"><Wind/></button></div>
 <div className="clock">{pad(Math.floor(seconds/60))}:{pad(seconds%60)}</div>
 <div className="row controls">
 <button className="white action" onClick={()=>update(run.end?{...run,end:0,rest:seconds}:{...run,end:Date.now()+seconds*1000,date:run.rest===run.total*60?moscow().date:run.date})}>{run.end?<Pause size={15} fill="currentColor"/>:<Play size={14} fill="currentColor"/>}{run.end?'Пауза':seconds<choice*60?'Продолжить':'Старт'}</button>
 <button className="icon glass" aria-label="Сбросить таймер" onClick={()=>reset(choice)}><RotateCcw/></button>
 {!run.end&&seconds===choice*60&&<select className="miniSelect" title="Длительность фокуса" aria-label="Длительность фокуса" value={choice} onChange={e=>reset(+e.target.value)}>{Array.from(new Set([5,15,25,45,50,60,minutes])).sort((a,b)=>a-b).map(n=><option key={n} value={n}>{n} мин</option>)}</select>}
 </div>
 </div>
 {breath&&<div className="shade" onClick={()=>setBreath(false)}><div className="modal breathe" role="dialog" aria-modal="true" aria-label="Дыхание" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape')setBreath(false)}}>
 <button autoFocus className="icon glass" aria-label="Закрыть" onClick={()=>setBreath(false)}><X/></button><h2>Минута тишины</h2>
 <div className="bubble">{phase<4?'Вдох':'Выдох'}<strong>{4-phase%4}</strong></div>
 <p>Осталось {Math.max(0,60-elapsed)} сек</p></div></div>}
 </>
}
