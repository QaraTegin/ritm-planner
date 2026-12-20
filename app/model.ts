import {z} from 'zod'
export const cats=['Дари','Английский','Диплом','Учёба','Спорт','Личное'] as const
export const colors=['#73e9ef','#ffcd83','#edabff','#90bafa','#a1f2c7','#ff95bc']
export const weekdays=['Пн','Вт','Ср','Чт','Пт','Сб','Вс']
export const pad=(n:number)=>String(n).padStart(2,'0')
export const dayKey=(d:Date)=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
export const asDate=(k:string)=>new Date(k+'T12:00:00')
export function shift(k:string,n:number){const d=asDate(k);d.setDate(d.getDate()+n);return dayKey(d)}
export const range=(n:number)=>Array.from({length:n},(_,i)=>i)
export const monday=(k:string)=>shift(k,-(asDate(k).getDay()+6)%7)
export const weekOf=(k:string)=>range(7).map(i=>shift(monday(k),i))
export const fmt=(k:string,o:Intl.DateTimeFormatOptions={day:'numeric',month:'long'})=>asDate(k).toLocaleDateString('ru-RU',o).replace(/ г\.$/,'')
export const cap=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1)
export function moscow(){
 const v=new Date(Date.now()+10800000).toISOString()
 return {date:v.slice(0,10),hour:Number(v.slice(11,13))}
}
export function timeToMins(s:string){const [h,m]=s.split(':').map(Number);return h*60+m}
export const sleepMins=(s:Sleep)=>(1440+timeToMins(s.end)-timeToMins(s.start))%1440
export const duration=(m:number)=>[Math.floor(m/60)?Math.floor(m/60)+' ч':'',m%60?m%60+' мин':''].filter(Boolean).join(' ')||'0 мин'
export const plural=(n:number,a:string,b:string,c:string)=>n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c
export const daysText=(n:number)=>n+' '+plural(n,'день','дня','дней')
export const uid=()=>crypto.randomUUID()
const date=z.string().regex(/^\d{4}-\d\d-\d\d$/).refine(k=>!isNaN(asDate(k).getTime())&&dayKey(asDate(k))===k)
const time=z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
const label=z.string().trim().min(1).max(130)
const count=(n:number)=>z.number().int().min(0).max(n)
const task=z.object({title:label,cat:count(5),date,time:z.union([time,z.literal('')]),len:count(720).min(5),done:z.boolean(),event:z.boolean(),note:z.string().max(2500)})
const habit=z.object({title:label,start:date,end:date.optional()})
const goal=z.object({title:label,by:z.union([date,z.literal('')]),steps:z.array(z.object({title:label,done:z.boolean()})).min(1).max(40)})
const profile=z.object({name:z.string().max(40),sleep:count(720).min(240),water:count(24).min(1),read:count(1000).min(1),focus:count(120).min(1),theme:count(2)})
const sleep=z.object({start:time,end:time})
const key=z.string().regex(/^[a-zA-Z0-9:-]{1,110}$/)
const types={task,goal,habit,profile,sleep,water:count(99),read:count(10000),mood:count(5),note:z.string().max(5000),hit:z.boolean(),focus:count(1440)}
export type Task=z.infer<typeof task>
export type Goal=z.infer<typeof goal>
export type Habit=z.infer<typeof habit>
export type Sleep=z.infer<typeof sleep>
export type Profile=z.infer<typeof profile>
export type Data=Record<string,unknown>
export const validPatch=z.record(key,z.unknown()).superRefine((obj,ctx)=>{
 const items=Object.entries(obj)
 if(items.length>80||!items.length)ctx.addIssue({code:'custom',message:'Размер запроса'})
 for(const [k,v] of items){
  const [type,id,sub,extra]=k.split(':')
  const schema=Object.hasOwn(types,type)?types[type as keyof typeof types]:null
  const validKey=type==='profile'?k==='profile':type==='hit'?date.safeParse(id).success&&!!sub&&extra===undefined:['task','goal','habit'].includes(type)?!!id&&sub===undefined:date.safeParse(id).success&&sub===undefined
  if(!schema||!validKey||(v!==null&&!schema.safeParse(v).success))ctx.addIssue({code:'custom',message:'Некорректная запись'})
 }
})
export const defaultProfile:Profile={name:'',sleep:480,water:8,read:20,focus:25,theme:0}
export function newTask(d:string,title='',time='',cat=5,len=30,event=false):Task{return {title,date:d,time,cat,len,event,done:false,note:''}}
const goalOf=(title:string,by:string,steps:string[]):Goal=>({title,by,steps:steps.map(title=>({title,done:false}))})
export function initial():Data{
 const day='2026-12-20'
 const data:Data={
  profile:defaultProfile,
  'task:dar':newTask(day,'Повторить лексику по дари','10:00',0,25),
  'task:eng':newTask(day,'Перевести статью с английского','12:00',1,60),
  'task:thesis':newTask(day,'Разобрать источник для диплома','15:30',2,45),
  'task:walk':newTask(day,'Вечерняя прогулка','18:00',4,30),
  'task:desk':newTask(day,'Подготовить словарь к экзамену','',3),
  'task:w21':newTask('2026-12-21','Политперевод · АНГ → РУС','',1,90,true),
  'task:w23':newTask('2026-12-23','Политперевод · РУС → АНГ','',1,90,true),
  'task:w25':newTask('2026-12-25','Analytical Review','',1,120,true),
  'task:jan22':newTask('2027-01-22','Экзамен по дари','',0,90,true),
  'task:jan27':newTask('2027-01-27','Английский · устный экзамен','',1,90,true),
  'goal:dari':goalOf('Подготовиться к экзамену по дари','2027-01-22',['Повторить политическую лексику','Перевести с листа в обе стороны','Записать устный пересказ','Пройти пробный экзамен']),
  'goal:eng':goalOf('Сдать английский C1','2027-01-27',['Отработать письменный перевод','Написать Analytical Review','Подготовить Analytical Commentary','Прорепетировать устную часть']),
  'goal:thesis':goalOf('Написать магистерскую диссертацию','',['Уточнить исследовательский вопрос','Разобрать источники по хазарейцам и политике Ирана','Согласовать план','Написать главы','Проверить ссылки и оформить текст'])
 }
 ;['Карточки Anki','Аудирование на дари','Английский вслух','Прогулка'].forEach((title,i)=>data['habit:h'+i]={title,start:day})
 return data
}
export function list<T>(data:Data,type:string){return Object.entries(data).filter(([k,v])=>k.startsWith(type+':')&&v).map(([id,v])=>({...v as T,id})).sort((a,b)=>a.id.localeCompare(b.id))}
export function quickTask(raw:string,d:string,now:string){
 let s=raw.trim(),day=d,clock=''
 s=s.replace(/(?:^|\s)(сегодня|завтра|послезавтра)(?=\s|$)/iu,(_,word:string)=>{day=shift(now,['сегодня','завтра','послезавтра'].indexOf(word.toLowerCase()));return ' '})
 s=s.replace(/(?:^|\s)(?:в\s+)?([01]?\d|2[0-3])[:.]([0-5]\d)(?=\s|$)/iu,(_,h,m)=>{clock=pad(+h)+':'+m;return ' '})
 if(!clock)s=s.replace(/(?:^|\s)в\s+([01]?\d|2[0-3])(?=\s|$)/iu,(_,h)=>{clock=pad(+h)+':00';return ' '})
 const category=[/дари|anki/i,/англи|english|review/i,/диплом|диссертац/i,/лекци|семинар|экзамен/i,/трениров|прогул|спорт|бег/i].findIndex(x=>x.test(s))
 return newTask(day,s.replace(/\s+/g,' ').trim(),clock,category<0?5:category)
}
