import {useState,DragEvent} from 'react'
import {ChevronLeft,ChevronRight, Plus,Sparkles} from 'lucide-react'
import {Task,asDate,dayKey,range,weekOf,weekdays,shift,monday,colors,cats,fmt,cap,pad,timeToMins} from './model'
import type {Edit} from './editor'
import type {Save} from './use-plan'
import {WeekPlan} from './week-plan'
type Item=Task&{id:string}
type Props={tasks:Item[],day:string,today:string,select:(d:string)=>void,toDay:(d:string)=>void,edit:(v:Edit)=>void,save:Save}
export function Arrows({move,reset}:{move:(i:number)=>void,reset:()=>void}){
 return <div className="row navDates"><button className="icon glass" aria-label="Назад" onClick={()=>move(-1)}><ChevronLeft/></button><button className="action glass" onClick={reset}>Сегодня</button><button className="icon glass" aria-label="Вперёд" onClick={()=>move(1)}><ChevronRight/></button></div>
}
export function Calendar({tasks,day,today,select,toDay,edit,save}:Props){
 const [planning,plan]=useState(false)
 const [month,M]=useState(false),[filter,F]=useState<number|null>(null)
 const week=weekOf(day),first=day.slice(0,8)+'01',start=monday(first)
 const next=(n:number)=>{const a=asDate(first);a.setMonth(a.getMonth()+n);return dayKey(a)}
 const days=month?range(shift(start,35)<next(1)?42:35).map(i=>shift(start,i)):week
 const shown=tasks.filter(t=>days.includes(t.date)&&(filter===null||t.cat===filter))
 const timed=shown.filter(t=>t.time)
 const from=Math.min(8,...timed.map(t=>+t.time.slice(0,2))),to=Math.min(24,Math.max(22,...timed.map(t=>Math.ceil((timeToMins(t.time)+t.len)/60))))
 function drop(e:DragEvent,d:string,when?:string){
  e.preventDefault();const id=e.dataTransfer.getData('text/plain')
  const t=tasks.find(t=>t.id===id)
  if(t)save({[id]:{...t,date:d,time:when??t.time}})
 }
 function event(t:Item,mini=false){
  return <button key={t.id} title={t.title} style={{background:colors[t.cat]}} className={'event '+(t.done?'done ':'')+(mini?'mini':'')} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',t.id)} onClick={e=>{e.stopPropagation();edit({type:'task',id:t.id})}}><span>{t.time&&<small>{t.time} </small>}{t.title}</span></button>
 }
 const chip=(d:string)=><button className={'dayNo '+(d===today?'picked':'')} aria-label={'Открыть '+fmt(d)} onClick={()=>toDay(d)}>{asDate(d).getDate()}</button>
 return <>
 <div className="sectionTop">
 <div className="seg"><button className={!month?'on':''} onClick={()=>M(false)}>Неделя</button><button className={month?'on':''} onClick={()=>M(true)}>Месяц</button></div>
 <Arrows move={n=>select(month?next(n):shift(day,n*7))} reset={()=>select(today)}/>
 <strong>{month?cap(fmt(day,{month:'long',year:'numeric'})):fmt(week[0])+' — '+fmt(week[6],{day:'numeric',month:'long',year:'numeric'})}</strong>
 {!month&&<button className="action glass push" onClick={()=>plan(true)}><Sparkles size={16}/>Заполнить неделю</button>}
 <button className={month?"action white push":"action white"} onClick={()=>edit({type:'task',cat:filter??5})}><Plus size={18}/>Задача</button>
 </div>
 <div className="legend">{cats.map((c,i)=><button key={c} className={filter!==null&&filter!==i?'dim':''} aria-pressed={filter===i} onClick={()=>F(filter===i?null:i)}><i style={{background:colors[i]}}/>{c}</button>)}</div>
 {planning&&<WeekPlan day={day} today={today} tasks={tasks} save={p=>{F(null);save(p)}} close={()=>plan(false)} select={select}/>}
 <div className="card calendar">
 {!month&&<div className="agenda">{days.map((d,i)=><div key={d} className={d===today?'current':''}>
 <div className="spread"><button onClick={()=>toDay(d)}>{weekdays[i]}, {fmt(d)}</button>
 <button className="icon glass small" aria-label={'Добавить на '+fmt(d)} onClick={()=>edit({type:'task',date:d,cat:filter??5})}><Plus/></button></div>
 {shown.filter(t=>t.date===d).map(t=>event(t,true))}
 </div>)}</div>}
 <div className={'calendarScroll '+(month?'monthly':'weekly')}>
 {month?<div className="monthGrid">
 {weekdays.map(w=><span className="monthDay" key={w}>{w}</span>)}
 {days.map(d=><div key={d} className={'cell '+(d.slice(0,7)===first.slice(0,7)?'':'other ')+(d===today?'current':'')} onDragOver={e=>e.preventDefault()} onDrop={e=>drop(e,d)}>
 <button className="monthMobile" onClick={()=>toDay(d)} aria-label={fmt(d)}>{asDate(d).getDate()}<span>{shown.filter(t=>t.date===d).slice(0,4).map(t=><i key={t.id} style={{background:colors[t.cat]}}/>)}</span></button>
 <div className="spread">{chip(d)}<button className="icon small" aria-label={'Добавить на '+fmt(d)} onClick={()=>edit({type:'task',date:d,cat:filter??5})}><Plus/></button></div>
 {shown.filter(t=>t.date===d).map(t=>event(t,true))}
 </div>)}</div>:<div className="weekGrid">
 <div className="dayHeads"><span/>{days.map((d,i)=><div key={d} className={d===today?'current':''}>{weekdays[i]} {chip(d)}</div>)}</div>
 <div className="allDay"><span>Весь<br/>день</span>{days.map(d=><div key={d} className={d===today?'current':''} onDragOver={e=>e.preventDefault()} onDrop={e=>drop(e,d,'')}>
 {shown.filter(t=>!t.time&&t.date===d).map(t=>event(t,true))}
 <button className="emptySlot" aria-label={'Весь день '+fmt(d)} onClick={()=>edit({type:'task',date:d,cat:filter??5})}><Plus size={16}/></button>
 </div>)}</div>
 <div className="timeline">
 <div>{range(to-from).map(i=><div className="hour" key={i}>{pad(from+i)}:00</div>)}</div>
 {days.map(d=>{
   const items=timed.filter(t=>t.date===d)
   const slots:{a:number,b:number,col:number,t:Item}[]=[]
   for(const t of items){
     const a=timeToMins(t.time),b=a+Math.max(56,t.len)
     let col=0;while(slots.some(s=>s.col===col&&s.b>a&&s.a<b))col++
     slots.push({a,b,col,t})
   }
   const columns=Math.max(1,...slots.map(s=>s.col+1))
   return <div key={d} className={'lane '+(d===today?'current':'')}>
   {range(to-from).map(i=>{const time=pad(i+from)+':00';return <button className="hour" key={i} onClick={()=>edit({type:'task',date:d,time,cat:filter??5})} onDragOver={e=>e.preventDefault()} onDrop={e=>drop(e,d,time)} aria-label={'Добавить на '+fmt(d)+' в '+time}><Plus size={16}/></button>})}
   {slots.map(({a,b,col,t})=>{
      const clash=slots.some(s=>s.t!==t&&s.b>a&&s.a<b)
      return <div className="eventBox" key={t.id} style={{top:(a-from*60)*.86,height:Math.max(34,(b-a)*.86-2),left:(clash?col*100/columns:0)+'%',width:(clash?100/columns:100)+'%'}}>{event(t)}</div>
   })}
   </div>
 })}
 </div>
 </div>}
 </div></div>
 </>
}
