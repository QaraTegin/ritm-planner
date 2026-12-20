import {useEffect,useRef,useState,FormEvent} from 'react'
import {X,Trash2,Check,Plus,Download} from 'lucide-react'
import {cats,Data,Goal,Habit,Task,Profile,Sleep,uid,newTask,duration,sleepMins,shift,fmt,pad} from './model'
import type {Save} from './use-plan'
import {DeviceSettings,localMode} from './local'

export type Edit={type:'task'|'profile'|'habit'|'goal'|'sleep'|'read'|'note'|'water',id?:string,date?:string,time?:string,event?:boolean,cat?:number,task?:Task}
type Props={edit:Edit,data:Data,day:string,today:string,save:Save,close:()=>void}
const names={task:'Задача',profile:'Настройки',habit:'Привычка',goal:'Цель',sleep:'Записать сон',read:'Чтение',note:'Заметка дня',water:'Вода'}
export function Editor({edit,data,day,today,save,close}:Props){
 const {type,id}=edit,d=edit.date||day
 const k=id||type+':'+d
 const pf=data.profile as Profile
 const base=data[k]
 const [t,T]=useState<Task>(edit.task||base as Task||newTask(d,'',edit.time||'',edit.cat??5,30,!!edit.event))
 const [p,P]=useState<Profile>(pf)
 const [s,S]=useState<Sleep>(type==='sleep'&&base?base as Sleep:{start:'00:00',end:pad(Math.floor(pf.sleep/60))+':'+pad(pf.sleep%60)})
 const [g,G]=useState<Goal>(type==='goal'&&base?base as Goal:{title:'',by:'',steps:[{title:'',done:false}]})
 const [h,H]=useState<Habit>(type==='habit'&&base?base as Habit:{title:'',start:d})
 const [val,V]=useState(String(base??(type==='note'?'':0)))
 const [confirm,C]=useState(false),[error,E]=useState('')
 const modal=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=modal.current!;el.showModal();return ()=>el.close()},[])
 const updateT=(x:Partial<Task>)=>T(old=>({...old,...x}))
 function commit(e:FormEvent){
  e.preventDefault()
  const put=(key:string,value:unknown)=>{save({[key]:value});close()}
  if(confirm){
   if(type==='habit'&&h.start<today)return put(k,{...data[k] as Habit,end:shift(today,-1)})
   return put(k,null)
  }
  switch(type){
   case 'task':if(!t.title.trim())return E('Укажи название задачи.');return put(id||'task:'+uid(),{...t,title:t.title.trim()})
   case 'profile':return put('profile',{...p,name:p.name.trim()})
   case 'sleep':if(!sleepMins(s))return E('Проверь время сна и подъёма.');return put(k,s)
   case 'goal':{
    const steps=g.steps.filter(x=>x.title.trim()).map(x=>({...x,title:x.title.trim()}))
    if(!g.title.trim()||!steps.length)return E('Укажи название цели и хотя бы один шаг.')
    return put(id||'goal:'+uid(),{...g,title:g.title.trim(),steps})}
   case 'habit':if(!h.title.trim())return E('Введи название привычки.');return put(id||'habit:'+uid(),{...h,title:h.title.trim()})
   case 'note':return put(k,val.trim())
   default:return put(k,+val)
  }
 }
 function download(){
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='ritm-'+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 const del=id||(type==='sleep'&&!!base)
 const label=names[type]
 return <dialog ref={modal} className="modal" onCancel={close} onClick={e=>{if(e.target===modal.current)close()}}>
 <form onSubmit={commit}>
 <div className="cardHead"><h2>{confirm?(type==='habit'?'Убрать привычку?':'Удалить запись?'):label}</h2><button className="icon glass" type="button" aria-label="Закрыть" onClick={close}><X/></button></div>
 {confirm?<p>{type==='habit'?'Прошлые отметки сохранятся. Привычка исчезнет из плана с сегодняшнего дня.':'Запись будет удалена из планера.'}</p>:<>
 {type==='task'&&<>
 <label>Название<input autoFocus required maxLength={130} placeholder="Что запланируем?" value={t.title} onChange={e=>updateT({title:e.target.value})}/></label>
 <div className="pair"><label>Дата<input required type="date" value={t.date} onChange={e=>updateT({date:e.target.value})}/></label><label>Время<input aria-label="Время" type="time" value={t.time} onChange={e=>updateT({time:e.target.value})}/></label></div>
 <div className="pair"><label>Категория<select value={t.cat} onChange={e=>updateT({cat:+e.target.value})}>{cats.map((c,i)=><option key={c} value={i}>{c}</option>)}</select></label>
 {t.time?<label>Минут<input type="number" min={5} max={720} required value={t.len||''} onChange={e=>updateT({len:+e.target.value})}/></label>:<small>Без времени задача попадёт в список на весь день.</small>}</div>
 <label>Заметка<textarea maxLength={2500} rows={2} placeholder="Детали, ссылки, материалы" value={t.note} onChange={e=>updateT({note:e.target.value})}/></label>
 <label className="box"><input type="checkbox" checked={t.event} onChange={e=>updateT({event:e.target.checked})}/>Показывать в важных датах</label>
 <label className="box"><input type="checkbox" checked={t.done} onChange={e=>updateT({done:e.target.checked})}/>Выполнено</label>
 </>}
 {type==='profile'&&<>
 <label>Как к тебе обращаться<input maxLength={40} placeholder="Имя для приветствия" value={p.name} onChange={e=>P({...p,name:e.target.value})}/></label>
 <label>Оформление<select value={p.theme} onChange={e=>P({...p,theme:+e.target.value})}><option value="0">Ягодный закат</option><option value="1">Северное сияние</option><option value="2">Полночь</option></select></label>
 <div className="pair"><label>Сон, ч<input type="number" min="4" max="12" step=".25" required value={p.sleep?p.sleep/60:''} onChange={e=>P({...p,sleep:+e.target.value*60})}/></label>
 <label>Вода, стаканов<input type="number" min="1" max="24" required value={p.water||''} onChange={e=>P({...p,water:+e.target.value})}/></label></div>
 <div className="pair"><label>Чтение, стр.<input type="number" min="1" max="1000" required value={p.read||''} onChange={e=>P({...p,read:+e.target.value})}/></label>
 <label>Фокус, мин<input type="number" min="1" max="120" required value={p.focus||''} onChange={e=>P({...p,focus:+e.target.value})}/></label></div>
 <small>{localMode?'Время московское. Записи хранятся только в этом браузере. Для переноса на другое устройство или перед очисткой браузера скачай копию в JSON.':'Часовой пояс — Москва. Данные привязаны к твоей учётной записи. Напоминания и внешний календарь не подключены.'}</small>
 <button type="button" className="textbtn" onClick={download}><Download size={17}/> Скачать записи в JSON</button>
 {localMode&&<DeviceSettings data={data} save={save} close={close}/>}
 </>}
 {type==='sleep'&&<>
 <p>Ночь на {fmt(d)}</p>
 <div className="pair"><label>Отбой<input type="time" required value={s.start} onChange={e=>S({...s,start:e.target.value})}/></label>
 <label>Подъём<input type="time" required value={s.end} onChange={e=>S({...s,end:e.target.value})}/></label></div>
 <div className="sub">Сон за ночь · {duration(sleepMins(s))}</div>
 </>}
 {type==='habit'&&<><label>Каждый день<input autoFocus required maxLength={130} placeholder="Например, слушать новости на дари" value={h.title} onChange={e=>H({...h,title:e.target.value})}/></label><label>Начиная с<input type="date" required value={h.start} onChange={e=>H({...h,start:e.target.value})}/></label></>}
 {type==='goal'&&<>
 <label>Название<input autoFocus required maxLength={130} value={g.title} onChange={e=>G({...g,title:e.target.value})}/></label>
 <label>Срок, если есть<input type="date" value={g.by} onChange={e=>G({...g,by:e.target.value})}/></label>
 <span>Шаги к цели</span>
 {g.steps.map((v,i)=><div className="row" key={i}><input aria-label={'Шаг '+(i+1)} placeholder={'Шаг '+(i+1)} maxLength={130} value={v.title} onChange={e=>G({...g,steps:g.steps.map((x,j)=>i===j?{...x,title:e.target.value}:x)})}/>{g.steps.length>1&&<button type="button" aria-label="Убрать шаг" className="icon" onClick={()=>G({...g,steps:g.steps.filter((_,j)=>i!==j)})}><X/></button>}</div>)}
 {g.steps.length<40&&<button type="button" className="textbtn" onClick={()=>G({...g,steps:[...g.steps,{title:'',done:false}]})}><Plus size={16}/>Добавить шаг</button>}
 </>}
 {(type==='read'||type==='water')&&<label>{type==='read'?'Сколько страниц прочитано':'Сколько стаканов выпито'} · {fmt(d)}<input autoFocus required type="number" min="0" max={type==='read'?10000:99} value={val} onChange={e=>V(e.target.value)}/></label>}
 {type==='note'&&<label>{fmt(d)}<textarea autoFocus value={val} rows={7} maxLength={5000} placeholder="Что хочется запомнить?" onChange={e=>V(e.target.value)}/></label>}
 </>}
 {error&&!confirm&&<span role="alert">{error}</span>}
 <footer className="row">
 {del&&!confirm&&<button className="icon delete" type="button" aria-label="Удалить" onClick={()=>C(true)}><Trash2/></button>}
 <button type="button" className="action glass" onClick={()=>confirm?C(false):close()}>Отмена</button>
 <button className={'action '+(confirm?'red':'white')} type="submit">{confirm?'Удалить':<><Check size={17}/>Сохранить</>}</button>
 </footer></form></dialog>
}
