import {BookOpen,CalendarCheck,Check,ChartNoAxesColumn,Droplets,Flame,Medal,Moon,Pencil,Plus,Sparkles,Target,Timer,Trophy} from 'lucide-react'
import {Data,Goal,Habit,Profile,Sleep,Task,list,daysText,duration,fmt,shift,sleepMins,weekOf,weekdays,asDate} from './model'
import {Arrows} from './calendar'
import type {Save} from './use-plan'
import type {Edit} from './editor'
type Props={data:Data,day:string,today:string,select:(d:string)=>void,edit:(v:Edit)=>void,save:Save}
export const moods=['Тяжело','Грустно','Спокойно','Хорошо','Отлично']
export const active=(h:Habit,d:string)=>h.start<=d&&(!h.end||h.end>=d)
export function hit(h:Habit&{id:string},d:string){return 'hit:'+d+':'+h.id.slice(6)}
export function Meter({v,max}:{v:number,max:number}){
 return <div className="meter" role="progressbar" aria-valuenow={Math.min(max,v)} aria-valuemin={0} aria-valuemax={max}><i style={{width:(max?Math.min(1,v/max)*100:0)+'%'}}/></div>
}
export function Tick({done,click,label}:{done:boolean,click:()=>void,label:string}){
 return <button aria-pressed={done} aria-label={label} onClick={click} className={'tick '+(done?'filled':'')}>{done&&<Check size={15} strokeWidth={3}/>}</button>
}
export function summarize(data:Data,day:string,today:string){
 const habits=list<Habit>(data,'habit')
 const tasks=list<Task>(data,'task')
 const set=new Set(tasks.filter(t=>t.done).map(t=>t.date))
 for(const [key,value] of Object.entries(data))if(value&&['hit','focus','read','sleep','mood','water','note'].includes(key.split(':')[0]))set.add(key.split(':')[1])
 let streak=0,tail=set.has(today)?today:shift(today,-1)
 while(set.has(tail)){streak++;tail=shift(tail,-1)}
 const rows=weekOf(day).map(d=>{
  const hs=habits.filter(h=>active(h,d)),ts=tasks.filter(t=>t.date===d)
  const sleep=data['sleep:'+d] as Sleep
  return {d,done:ts.filter(t=>t.done).length,total:ts.length,habit:hs.filter(h=>data[hit(h,d)]).length,hs:hs.length,sleep:sleep?sleepMins(sleep):0,water:Number(data['water:'+d]||0),focus:Number(data['focus:'+d]||0),read:Number(data['read:'+d]||0),mood:Number(data['mood:'+d]||0)}
 })
 const sum=(k:Exclude<keyof typeof rows[number],'d'>)=>rows.reduce((n,r)=>n+r[k],0)
 const p=data.profile as Profile
 const awards=[
  {name:'Первый шаг',icon:Sparkles,value:sum('done'),target:1,unit:'задач'},
  {name:'В потоке',icon:Timer,value:sum('focus'),target:50,unit:'минут'},
  {name:'Баланс',icon:Droplets,value:rows.filter(r=>r.water>=p.water).length,target:3,unit:'дней по цели воды'},
  {name:'Книголюб',icon:BookOpen,value:sum('read'),target:p.read*3,unit:'страниц'},
  {name:'Ритм недели',icon:Trophy,value:rows.filter(r=>set.has(r.d)).length,target:7,unit:'дней с записями'}
 ]
 return {rows,streak,sum,awards}
}
export function Goals({data,edit,save}:Props){
 const goals=list<Goal>(data,'goal')
 return <><div className="sectionTop"><span>Выполнено целей · {goals.filter(g=>g.steps.every(s=>s.done)).length} из {goals.length}</span><button className="action white push" onClick={()=>edit({type:'goal'})}><Plus size={18}/>Новая цель</button></div>
 <div className="goalGrid">{goals.map(({id,...g})=>{
  const n=g.steps.filter(s=>s.done).length
  return <section className="card goal" key={id}><div className="cardHead"><Target/><span>{g.by?fmt(g.by,{day:'numeric',month:'long',year:'numeric'}):'Без срока'}</span><button className="icon glass push" aria-label="Изменить цель" onClick={()=>edit({type:'goal',id})}><Pencil/></button></div>
  <h2>{g.title}</h2><div className="spread sub"><span>{n} из {g.steps.length}</span><span>{Math.round(n*100/g.steps.length)}%</span></div>
  <Meter v={n} max={g.steps.length}/>
  {g.steps.map((s,i)=><div className="line" key={i}><Tick label={s.title} done={s.done} click={()=>save({[id]:{...g,steps:g.steps.map((st,j)=>j===i?{...st,done:!st.done}:st)}})}/><span className={s.done?'done':''}>{s.title}</span></div>)}
  </section>})}</div></>
}
export function Habits({data,day,today,select,edit,save}:Props){
 const days=weekOf(day)
 const habits=list<Habit>(data,'habit').filter(h=>days.some(d=>active(h,d)))
 return <><div className="sectionTop"><Arrows move={n=>select(shift(day,7*n))} reset={()=>select(today)}/><strong>{fmt(days[0])} — {fmt(days[6])}</strong>
 <button className="action white push" onClick={()=>edit({type:'habit'})}><Plus size={18}/>Привычка</button></div>
 <div className="card habitTable">
 <div className="habitWeek head"><span>Каждый день</span>{days.map((d,i)=><div key={d} className={d===today?'markDay':''}>{weekdays[i]}<strong>{asDate(d).getDate()}</strong></div>)}</div>
 {habits.map(h=><div key={h.id} className="habitWeek">
 <button className="textbtn" onClick={()=>edit({type:'habit',id:h.id})}>{h.title}<Pencil size={14}/></button>
 {days.map(d=>{const key=hit(h,d);return <div key={d}>{active(h,d)?<Tick label={h.title+', '+fmt(d)} done={!!data[key]} click={()=>save({[key]:!data[key]})}/>:<span className="muted">–</span>}</div>})}
 </div>)}
 {!habits.length&&<p>На эту неделю пока нет привычек.</p>}
 </div></>
}
export function Stats({data,day,today,select}:Props){
 const {rows,sum,streak,awards}=summarize(data,day,today)
 const avg=rows.filter(r=>r.sleep).length
 const plan=sum('total'),done=sum('done')
 const metrics=[{icon:CalendarCheck,label:'Задачи',value:done+' из '+plan},{icon:Timer,label:'Фокус',value:duration(sum('focus'))},{icon:Moon,label:'Сон в среднем',value:avg?duration(Math.round(sum('sleep')/avg)):'—'},{icon:Flame,label:'Текущая серия',value:daysText(streak)}]
 return <><div className="sectionTop"><Arrows move={n=>select(shift(day,7*n))} reset={()=>select(today)}/><strong>{fmt(rows[0].d)} — {fmt(rows[6].d)}</strong></div>
 <div className="metrics">{metrics.map(m=><div key={m.label} className="card"><h2><m.icon/>{m.label}</h2><strong>{m.value}</strong></div>)}</div>
 <div className="statsGrid">
 <div className="card"><div className="cardHead"><h2><ChartNoAxesColumn/>Итоги недели</h2></div>
 <div className="statsTable"><table><thead><tr>{['День','Задачи','Привычки','Стаканы','Страницы','Фокус','Сон','Настроение'].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>
 {rows.map((r,i)=><tr key={r.d}><td>{weekdays[i]} {asDate(r.d).getDate()}</td><td>{r.total?r.done+' / '+r.total:'—'}</td><td>{r.hs?r.habit+' / '+r.hs:'—'}</td><td>{r.water||'—'}</td><td>{r.read||'—'}</td><td>{r.focus?duration(r.focus):'—'}</td><td>{r.sleep?duration(r.sleep):'—'}</td><td>{moods[r.mood-1]||'—'}</td></tr>)}
 </tbody></table></div><p className="sub">Серия растёт каждый день, когда ты выполняешь задачу или делаешь запись в трекерах.</p>
 </div>
 <div className="card"><div className="cardHead"><h2><Medal/>Медали недели</h2></div>
 {awards.map((a,i)=><div className="badgeLine" key={a.name}><span className={'badge b'+i+(a.value>=a.target?' won':'')}><a.icon/></span><div><b>{a.name}</b><small>{a.value} / {a.target} · {a.unit}</small></div></div>)}
 </div></div></>
}
