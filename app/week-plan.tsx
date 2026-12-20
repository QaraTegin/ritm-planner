import {useEffect,useRef,useState} from 'react'
import {X,Check} from 'lucide-react'
import {Task,uid,fmt,weekOf,weekdays,shift,timeToMins,newTask,colors,moscow} from './model'
import type {Save} from './use-plan'
const study=[
 ['Перевод с листа с дари',0,25],
 ['Английский · политический перевод',1,40],
 ['Диплом · разобрать один источник',2,45],
 ['Дари · пересказать новость',0,25],
 ['Английский · устный комментарий',1,30],
 ['Диплом · написать абзац',2,45],
 ['Подвести итоги недели',5,15]
] as const
export function makePlan(tasks:Task[],week:string[],today:string){
 const current=moscow()
 return week.flatMap((d,i)=>{
   const [title,cat,len]=study[i]
   const items=tasks.filter(t=>t.date===d)
   if(d<today||items.some(t=>t.title===title))return []
   const time=['10:00','12:00','15:00','17:00','19:00','20:00'].find(at=>{
     const m=timeToMins(at)
     if(d===current.date&&m<=current.hour*60)return false
     return !items.some(t=>t.time&&timeToMins(t.time)<m+len&&timeToMins(t.time)+t.len>m)
   })
   return time?[newTask(d,title,time,cat,len)]:[]
 })
}
export function WeekPlan({day,today,tasks,save,close,select}:{day:string,today:string,tasks:Task[],save:Save,close:()=>void,select:(d:string)=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const [start,S]=useState(weekOf(day)[0])
 const week=weekOf(start)
 const plan=makePlan(tasks,week,today)
 const [skip,setSkip]=useState<string[]>([])
 const chosen=plan.filter(t=>!skip.includes(t.date))
 useEffect(()=>{const el=ref.current!;el.showModal();return ()=>el.close()},[])
 return <dialog ref={ref} className="modal" onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
 <form onSubmit={e=>{e.preventDefault();if(!chosen.length)return;save(Object.fromEntries(chosen.map(t=>['task:'+uid(),t])));select(start);close()}}>
 <div className="cardHead"><h2>Заполнить неделю</h2><button className="icon glass" type="button" aria-label="Закрыть" onClick={close}><X/></button></div>
 <label>Неделя<select value={start} onChange={e=>{S(e.target.value);setSkip([])}}>{[weekOf(day)[0],shift(weekOf(day)[0],7)].map(w=><option key={w} value={w}>{fmt(w)} — {fmt(shift(w,6))}</option>)}</select></label>
 <small>По одному занятию в свободное время. Проверь дни с экзаменами, если их время ещё неизвестно.</small>
 {plan.map(t=><label key={t.date} className="box planItem"><input type="checkbox" checked={!skip.includes(t.date)} onChange={e=>setSkip(e.target.checked?skip.filter(d=>d!==t.date):[...skip,t.date])}/><span><small style={{color:colors[t.cat]}}>{weekdays[week.indexOf(t.date)]}, {fmt(t.date)} · {t.time} · {t.len} мин</small>{t.title}</span></label>)}
 {!plan.length&&<p>Для этого шаблона свободных дней нет. Можно выбрать следующую неделю.</p>}
 <footer className="row"><button type="button" className="action glass" onClick={close}>Отмена</button><button type="submit" className="action white" disabled={!chosen.length}><Check size={16}/>Добавить ({chosen.length})</button></footer>
 </form></dialog>
}
