"use client"
import {useEffect,useRef,useState} from 'react'
import {Activity,BookOpen,CalendarDays,CalendarRange,ChartNoAxesColumn,Check,ChevronLeft,ChevronRight,CircleCheckBig,CircleDashed,ClipboardList,HardDrive,CloudCheck,CloudOff,Droplet,Flame,Heart,House,LoaderCircle,ListTodo,Menu,Minus,Moon,NotebookPen,Pencil,Plus,Settings2,Settings,Smile,Sparkles,Sun,Target,Timer,Trophy,X} from 'lucide-react'
import {asDate,cap,cats,colors,daysText,duration,fmt,Habit,list,moscow,Profile,quickTask,range,shift,sleepMins,Sleep,Task,uid,weekdays,weekOf} from './model'
import {usePlan as useServerPlan} from './use-plan'
import {useLocalPlan,localMode} from './local'
import {active,Goals,Habits,hit,Meter,moods,Stats,summarize,Tick} from './insights'
import {Dial,Flower,Glass,Trails,Weather} from './art'
import {Focus} from './focus'
import {Calendar} from './calendar'
import {Editor,Edit} from './editor'

const usePlan=localMode?useLocalPlan:useServerPlan
const nav=[{name:'Мой день',short:'День',icon:Sun},{name:'Календарь',short:'Календарь',icon:CalendarDays},{name:'Привычки',short:'Привычки',icon:CircleCheckBig},{name:'Мои цели',short:'Цели',icon:Target},{name:'Статистика',short:'Итоги',icon:ChartNoAxesColumn}]
const greeting=(h:number)=>h<5?'Доброй ночи':h<12?'Доброе утро':h<18?'Добрый день':h<23?'Добрый вечер':'Доброй ночи'
const litres=(n:number)=>String(n*.25).replace('.',',')
const initTime={date:'2026-12-20',hour:12}
export default function Home(){
 const {data,state,save,reload}=usePlan()
 const [now,setNow]=useState(initTime)
 const [selected,select]=useState('')
 const [page,setPage]=useState(0),[editor,edit]=useState<Edit|null>(null)
 const [narrow,setNarrow]=useState(false)
 const [input,type]=useState(''),[msg,notify]=useState('')
 const [showDone,expand]=useState(false)
 const [showMore,more]=useState(false)
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const day=selected||now.date,today=now.date,p=data.profile as Profile
 const week=weekOf(day)
 const tasks=list<Task>(data,'task').sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'25').localeCompare(b.time||'25'))
 const daily=tasks.filter(t=>t.date===day)
 const pending=daily.filter(t=>!t.done),done=daily.filter(t=>t.done)
 const events=tasks.filter(t=>t.event&&!t.done&&t.date>=day)
 const mood=Number(data['mood:'+day]||0)
 const water=Number(data['water:'+day]||0),read=Number(data['read:'+day]||0)
 const z=data['sleep:'+day] as Sleep|undefined
 const habits=list<Habit>(data,'habit').filter(h=>active(h,day))
 const summary=summarize(data,day,today)
 const won=summary.awards.filter(a=>a.value>=a.target).length
 const memo=String(data['note:'+day]||'')
 const settings=()=>edit({type:'profile'})
 const go=(i:number,d?:string)=>{
  if(d)select(d===today?'':d)
  else if(i===0)select('')
  setPage(i);window.scrollTo({top:0,behavior:'instant'})
 }
 function toast(s:string){notify(s);if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>notify(''),3600)}
 useEffect(()=>{
  const update=()=>setNow(moscow())
  const resize=()=>setNarrow(window.innerWidth<=660)
  resize();window.addEventListener('resize',resize)
  update();const id=setInterval(update,15000)
  return ()=>{clearInterval(id);window.removeEventListener("resize",resize)}
 },[])
 useEffect(()=>{expand(false);more(false)},[day])
 function finish(d:string,minutes:number){
  const key='focus:'+d
  save({[key]:Math.min(1440,Number(data[key]||0)+minutes)})
  toast('Готово! Время в фокусе · '+duration(minutes))
 }
 function addQuick(){
  if(!input.trim()){edit({type:'task'});return}
  const t=quickTask(input,day,today)
  if(!t.title){edit({type:'task',task:t});return}
  save({['task:'+uid()]:t});type('')
  toast('Задача добавлена на '+fmt(t.date)+(t.time?' в '+t.time:''))
 }
 function taskRow({id,...t}:Task&{id:string}){
  return <div key={id} className="taskRow">
   <button className="taskText" onClick={()=>edit({type:'task',id})} title={cats[t.cat]+(t.note?' · '+t.note:'')}>
    <span className="taskTime">{t.time||'—'}</span><i style={{background:colors[t.cat]}}/><span className={t.done?'done':''}>{t.title}</span>
   </button>
   <Tick label={t.title} done={t.done} click={()=>save({[id]:{...t,done:!t.done}})}/>
  </div>
 }
 function count(k:'read'|'water',n:number){
  save({[k+':'+day]:Math.max(0,Math.min(k==='read'?10000:99,n))})
 }
 const props={data,day,today,select,edit,save}
 if(state==='wait'||state==='failed')return <main className="loading"><Flower/><h2>{state==='wait'?'Ритм':'Не удалось загрузить планер'}</h2>{state==='failed'&&<button className="action white" onClick={reload}>Повторить</button>}</main>
 return <div className={'shell theme'+p.theme}>
 <div className="background"/>
 <aside>
  <div className="brand"><Flower/>Ритм</div>
  <nav>{nav.map((v,i)=><button key={i} onClick={()=>go(i)} className={page===i?'currentNav':''} aria-current={page===i?'page':undefined}><v.icon/><span>{v.name}</span><span className="mobOnly">{v.short}</span></button>)}</nav>
  <div className="spacer"/><Trails/>
  <div className="asideBtm">
  <button className="settings" onClick={settings}><Settings/>Настройки</button>
  <div className="sync">{state==='saving'?<><LoaderCircle className="spin"/>Сохранение</>:state==='offline'?<button onClick={reload}><CloudOff/>Повторить</button>:localMode?<><HardDrive/>В браузере</>:<><CloudCheck/>Сохранено</>}</div>
  </div>
 </aside>
 <main className="workspace">
 <header>
  <div className="mainTitle">
  <div className="date">{cap(fmt(day,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}</div>
  <h1>{page===0?(day===today?greeting(now.hour)+(p.name?', '+p.name:'')+'!':day===shift(today,1)?'Завтра':day===shift(today,-1)?'Вчера':cap(fmt(day,{weekday:'long'}))):nav[page].name}</h1>
  </div>
  <button className="mobSettings icon glass" aria-label="Настройки" onClick={settings}><Settings/></button>
  {!page&&<div className="datePicker">
   <button className="icon" aria-label="Предыдущая неделя" onClick={()=>select(shift(day,-7))}><ChevronLeft/></button>
   {week.map((d,i)=><button key={d} onClick={()=>select(d===today?'':d)} aria-label={fmt(d)} aria-pressed={day===d} className={'dateBox '+(day===d?'chosen ':'')+(d===today?'isToday':'')}><small>{weekdays[i]}</small><b>{asDate(d).getDate()}</b>{tasks.some(t=>t.date===d&&t.event&&!t.done)&&<i/>}</button>)}
   <button className="icon" aria-label="Следующая неделя" onClick={()=>select(shift(day,7))}><ChevronRight/></button>
  </div>}
 </header>
 {state==='offline'&&<button className="offline" onClick={reload}><CloudOff size={18}/>{localMode?'Браузер не сохранил записи. Повторить':'Нет связи с сервером. Повторить сохранение'}</button>}
 <div className="daily" hidden={page!==0}>
 <form className="quick" onSubmit={e=>{e.preventDefault();addQuick()}}>
 <Sparkles size={20}/><input aria-label="Быстро добавить задачу" value={input} onChange={e=>type(e.target.value)} maxLength={130} placeholder={narrow?(day!==today?"Новая задача":"Дари завтра в 10:00"):"Добавить задачу, например «Дари завтра в 10:00»"}/>
 {day!==today&&<button type="button" className="action glass" onClick={()=>select('')}>Сегодня</button>}
 <button type="submit" aria-label="Добавить" className="action white"><Plus size={18}/><span>Добавить</span></button>
 </form>
 <div className="dashboard">
<div className="column">
<section className="card tasks">
 <div className="cardHead"><h2><ListTodo/>План на день</h2><span className="tag">{done.length} из {daily.length}</span></div>
 <Meter v={done.length} max={daily.length}/>
 {pending.filter(t=>t.time).map(taskRow)}
 {pending.some(t=>!t.time)&&<div className="eyebrow">В любое время</div>}
 {pending.filter(t=>!t.time).map(taskRow)}
 {!pending.length&&<div className="empty"><CircleCheckBig size={27}/>{done.length?'На этот день всё готово!':'День пока свободен'}</div>}
 <div className="spread taskFoot">
 <button className="textbtn" onClick={()=>edit({type:'task'})}><Plus size={17}/>Новая задача</button>
 {done.length>0&&<button className="textbtn" onClick={()=>expand(!showDone)}>{showDone?'Скрыть':'Готово ('+done.length+')'}</button>}</div>
 {showDone&&done.map(taskRow)}
 </section>
<section className="card water">
 <div className="cardHead"><h2><Droplet/>Вода</h2><button className="tag" onClick={settings}>Цель {litres(p.water)} л</button></div>
 <div className="waterBody">
 <Glass percent={water/p.water}/>
 <div>
 <button className="waterNum" onClick={()=>edit({type:'water'})}><strong>{water}</strong> из {p.water} {p.water%10===1&&p.water!==11?'стакана':'стаканов'}</button>
 <div className="sub">{litres(water)} л</div>
 <div className="bars">{range(p.water).map(i=><i key={i} className={i<water?'full':''}/>)}</div>
 </div>
 </div>
 <div className="row waterBtns"><button className="icon glass" disabled={!water} onClick={()=>count('water',water-1)} aria-label="Убрать стакан"><Minus/></button>
 <button className="glass action" onClick={()=>count('water',water+1)}>+ Стакан</button><button className="action glass" onClick={()=>count('water',water+2)}>+ 0,5 л</button></div>
 </section>
<section className="card reading">
 <div className="cardHead"><h2><BookOpen/>Чтение</h2><button className="tag" onClick={settings}>Цель {p.read} стр.</button></div>
 <div className="spread readCount"><button aria-label="Убрать страницу" disabled={!read} className="icon glass" onClick={()=>count('read',read-1)}><Minus/></button><button onClick={()=>edit({type:'read'})} aria-label="Указать число страниц">{read}</button><button className="icon glass" aria-label="Добавить страницу" onClick={()=>count('read',read+1)}><Plus/></button></div>
 <Meter v={read} max={p.read}/>
 </section>
</div>
<div className="column">
<section className="card sleep">
 <div className="cardHead"><h2><Moon/>Сон</h2><button className="tag" onClick={settings}>Цель {duration(p.sleep)}</button></div>
 <button className="dialBtn" onClick={()=>edit({type:'sleep'})} aria-label="Изменить время сна">
 <Dial mins={z?sleepMins(z):p.sleep}/>
 <span className="sub">{z?z.start+' — '+z.end:'План сна'}</span></button>
 <button className="action glass wide" onClick={()=>edit({type:'sleep'})}>{z?<Pencil size={15}/>:<Plus size={17}/>}{z?'Изменить время':'Записать сон'}</button>
 </section>
<section className="card mood">
 <div className="cardHead"><h2><Smile/>Настроение</h2>{mood>0&&<span className="tag">{moods[mood-1]}</span>}</div>
 <div className="weather">{moods.map((m,i)=><button key={m} title={m} aria-label={m} aria-pressed={i+1===mood} onClick={()=>save({['mood:'+day]:i+1===mood?0:i+1})}><Weather i={i+1}/></button>)}</div>
 <div className="spread sub"><span>Тяжело</span><span>Отлично</span></div>
 </section>
<section className="card habits">
 <div className="cardHead"><h2><CircleCheckBig/>Привычки</h2><button className="icon small glass" aria-label="Добавить привычку" onClick={()=>edit({type:'habit'})}><Plus/></button></div>
 {habits.map(h=><div className="line" key={h.id}><Tick done={!!data[hit(h,day)]} label={h.title} click={()=>save({[hit(h,day)]:!data[hit(h,day)]})}/><button aria-label={'Изменить привычку «'+h.title+'»'} className={data[hit(h,day)]?'done':''} onClick={()=>edit({type:'habit',id:h.id})}>{h.title}</button></div>)}
 <button className="textbtn allDates" onClick={()=>go(2,day)}>Открыть неделю</button>
 </section>
</div>
<div className="column">
<Focus minutes={p.focus} finish={finish}/>
<section className="card events">
 <div className="cardHead"><h2><CalendarRange/>Важные даты</h2><button className="icon glass small" aria-label="Добавить важную дату" onClick={()=>edit({type:'task',event:true})}><Plus/></button></div>
 {events.slice(0,showMore?undefined:3).map(t=><button key={t.id} className="eventRow" onClick={()=>edit({type:'task',id:t.id})}>
 <span className="dateTile"><b>{asDate(t.date).getDate()}</b>{fmt(t.date,{month:'short'}).replace('.','')}</span><span>{t.title}<small><i style={{background:colors[t.cat]}}/>{cats[t.cat]}{t.time?' · '+t.time:''}</small></span></button>)}
 {!events.length&&<button className="textbtn" onClick={()=>edit({type:'task',event:true})}><Plus size={17}/>Добавить событие</button>}
 {events.length>3&&<button className="textbtn allDates" onClick={()=>more(!showMore)}>{showMore?'Свернуть':'Все даты ('+events.length+')'}</button>}
 </section>
<section className="card medals">
 <div className="cardHead"><h2><Trophy/>Медали недели</h2><span className="tag">{won} из 5</span></div>
 <button className="medalGroup" onClick={()=>go(4,day)} aria-label="Условия получения медалей">{summary.awards.map((a,i)=><span className={'badge b'+i+(a.value>=a.target?' won':'')} title={a.name} key={i}><a.icon/></span>)}</button>
 <button className="textbtn allDates" onClick={()=>go(4,day)}><Flame size={18} color="#ffce96"/>Текущая серия · {daysText(summary.streak)}</button>
 </section>
<section className="card notebook">
 <div className="cardHead"><h2><NotebookPen/>Заметка дня</h2><button aria-label="Редактировать заметку" className="icon glass small" onClick={()=>edit({type:'note'})}><Pencil/></button></div>
 <button className={'memo '+(!memo?'muted':'')} onClick={()=>edit({type:'note'})}>{memo||'Что хочется запомнить?'}</button>
 </section>
</div>
 </div>
 </div>
 {page===1&&<Calendar {...props} tasks={tasks} toDay={d=>go(0,d)}/>}
 {page===2&&<Habits {...props}/>}
 {page===3&&<Goals {...props}/>}
 {page===4&&<Stats {...props}/>}
 </main>
 {editor&&<Editor edit={editor} data={data} today={today} day={day} save={save} close={()=>edit(null)}/>}
 {msg&&<button className="toast" role="status" onClick={()=>notify('')}><Check size={18}/>{msg}</button>}
 </div>
}
