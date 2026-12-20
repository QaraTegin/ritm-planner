import {useEffect, useRef, useState} from 'react'
import {FileUp, ListMinus} from 'lucide-react'
import {Data, initial, validPatch} from './model'

// Only the static build substitutes the flag. The hosted app keeps its D1 API.
export const localMode = process.env.NEXT_PUBLIC_RITM_STORAGE === 'device'
const key = 'ritm-planner:local:v1'
type Status = 'ok' | 'offline' | 'failed' | 'saving' | 'wait'

export function parseBackup(text:string):Data {
  const value = JSON.parse(text)
  if (!value || typeof value !== 'object' || Array.isArray(value) || !value.profile) {
    throw new Error('Missing profile')
  }
  const pairs = Object.entries(value)
  for (let offset=0; offset<pairs.length; offset+=64) {
    const part = pairs.slice(offset,offset+64)
    if (part.some(([id])=>!id.includes(':') && id!=='profile') ||
        !validPatch.safeParse(Object.fromEntries(part)).success) {
      throw new Error('Invalid planner record')
    }
  }
  return value
}

function openDevice():{data:Data,state:Status} {
  let raw:string|null
  try {raw=localStorage.getItem(key)}
  catch {return {data:initial(),state:'offline'}}
  if(raw===null) return {data:initial(),state:'ok'}
  try {return {data:parseBackup(raw),state:'ok'}}
  catch {return {data:initial(),state:'failed'}}
}

export function useLocalPlan() {
  const [view,setView]=useState(openDevice)
  const snapshot=useRef(view)
  function show(next:typeof view){
    snapshot.current=next
    setView(next)
  }
  function save(changes:Data){
    const previous=snapshot.current
    if(previous.state==='failed')return
    const next={...previous.data,...changes}
    try {
      const current=localStorage.getItem(key)
      const merged=previous.state==='offline'||!current
        ? next : {...parseBackup(current),...changes}
      localStorage.setItem(key,JSON.stringify(merged))
      show({data:merged,state:'ok'})
    } catch {show({data:next,state:'offline'})}
  }
  useEffect(()=>{
    function refresh(e:StorageEvent){
      if((e.key===key||e.key===null)&&snapshot.current.state!=='offline') show(openDevice())
    }
    window.addEventListener('storage',refresh)
    return ()=>window.removeEventListener('storage',refresh)
  },[])
  return {...view,save,reload:()=>view.state==='offline'?save({}):show(openDevice())}
}

export function DeviceSettings({data,save,close}:{
  data:Data,save:(patch:Data)=>void,close:()=>void
}){
  const picker=useRef<HTMLInputElement>(null)
  const [message,setMessage]=useState('')
  const samples=Object.entries(initial()).filter(([k,v])=>k!=='profile'&&
    JSON.stringify(v)===JSON.stringify(data[k]))
  async function restore(file:File){
    try{
      if(file.size>5_000_000)throw new Error('Too large')
      const loaded=parseBackup(await file.text())
      if(!window.confirm('Перенести записи из файла в этот браузер? Данные с одинаковыми ключами, включая настройки, будут заменены. Остальные записи сохранятся.'))return
      save(loaded)
      close()
    } catch {
      setMessage('Файл не прочитан. Выбери JSON из настроек «Ритма» размером до 5 МБ.')
    }
  }
  function removeExamples(){
    if(!window.confirm('Убрать исходные примеры задач, привычек и целей? Твои новые и изменённые записи останутся.'))return
    save(Object.fromEntries(samples.map(([k])=>[k,null])))
    close()
  }
  return <>
    <input hidden ref={picker} type="file" accept=".json,application/json" style={{display:'none'}}
      aria-label="Резервная копия" onChange={e=>{
        const file=e.currentTarget.files?.[0]
        e.currentTarget.value=''
        if(file)void restore(file)
      }}/>
    <button className="textbtn" type="button" onClick={()=>picker.current?.click()}><FileUp size={17}/> Загрузить записи из JSON</button>
    {samples.length>0&&<button className="textbtn" type="button" onClick={removeExamples}><ListMinus size={17}/> Убрать примеры</button>}
    {message&&<small role="alert">{message}</small>}
  </>
}
