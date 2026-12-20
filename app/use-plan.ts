"use client"
import {useEffect,useRef,useState} from 'react'
import {Data,initial} from './model'
export type Save=(patch:Data)=>void
export function usePlan(){
 const [data,setData]=useState<Data>(initial)
 const [state,setState]=useState<'wait'|'failed'|'saving'|'ok'|'offline'>('wait')
 const [retry,setRetry]=useState(0)
 const store=useRef<Save>(()=>{})
 useEffect(()=>{
  let stopped=false,loaded=false,inFlight=false,fetching=false,tick=0,localKey='',queue:Data={}
  function persist(){try{if(Object.keys(queue).length)localStorage.setItem(localKey,JSON.stringify(queue));else localStorage.removeItem(localKey)}catch{}}
  async function flush(){
   if(stopped||inFlight||!loaded)return
   const sub=Object.entries(queue).slice(0,40)
   if(!sub.length){setState('ok');return}
   inFlight=true;setState('saving')
   try{
    const body=JSON.stringify(Object.fromEntries(sub))
    const result=await fetch('/api/plan',{method:'POST',headers:{'content-type':'application/json'},body,keepalive:body.length<19000,signal:AbortSignal.timeout(18000)})
    if(!result.ok||!(await result.json() as {ok:boolean}).ok)throw Error()
    if(stopped)return
    for(const [k,v] of sub)if(queue[k]===v)delete queue[k]
    inFlight=false;persist();flush()
   }catch{inFlight=false;if(!stopped)setState('offline')}
  }
  async function refresh(){
   if(fetching||inFlight||stopped)return
   if(loaded&&Object.keys(queue).length){flush();return}
   const version=tick
   fetching=true
   try{
    const result=await fetch('/api/plan',{cache:'no-store',signal:AbortSignal.timeout(14000)})
    if(!result.ok)throw Error()
    const {data,owner}=await result.json() as {data:Data,owner:string}
    if(version!==tick||stopped)return
    if(!owner||!data)throw Error()
    localKey='ritm:changes:'+owner
    if(!loaded){try{queue=JSON.parse(localStorage.getItem(localKey)||'{}')}catch{}}
    setData({...initial(),...data,...queue})
    loaded=true;flush()
   }catch{if(!stopped)setState(loaded?'offline':'failed')}
   finally{fetching=false}
  }
  store.current=(patch)=>{
   if(!loaded||stopped)return
   tick++;setData(old=>({...old,...patch}));Object.assign(queue,patch);persist();flush()
  }
  const visible=()=>{if(!document.hidden)refresh()}
  const timer=setInterval(visible,30000)
  refresh();window.addEventListener('online',visible);document.addEventListener('visibilitychange',visible)
  return ()=>{stopped=true;clearInterval(timer);window.removeEventListener('online',visible);document.removeEventListener('visibilitychange',visible)}
 },[retry])
 return {data,state,save:((p:Data)=>store.current(p)) as Save,reload:()=>{setState('wait');setRetry(n=>n+1)}}
}
