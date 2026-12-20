import {eq} from 'drizzle-orm'
import {getDb} from '@/db'
import {entries} from '@/db/schema'
import {getChatGPTUser} from '@/app/chatgpt-auth'
import {validPatch} from '@/app/model'

export const dynamic='force-dynamic'
async function identity(){
 const user=await getChatGPTUser()
 if(user?.userId)return user.userId
 if(process.env.NODE_ENV==='development')return 'local-preview'
 return null
}
function response(data:unknown,status=200){
 return Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
}
export async function GET(){
 const owner=await identity()
 if(!owner)return response({},401)
 const rows=await getDb().select({key:entries.key,value:entries.payload}).from(entries).where(eq(entries.owner,owner))
 return response({data:Object.fromEntries(rows.map(row=>[row.key,JSON.parse(row.value)])),owner})
}
export async function POST(request:Request){
 const owner=await identity()
 if(!owner)return response({},401)
 if(!request.headers.get('content-type')?.includes('application/json')||request.headers.get('sec-fetch-site')==='cross-site')return response({},403)
 const body=await request.text()
 if(body.length>200000)return response({},413)
 const parsed=validPatch.safeParse(await Promise.resolve().then(()=>JSON.parse(body)).catch(()=>null))
 if(!parsed.success)return response({},400)
 const db=getDb()
 const actions=Object.entries(parsed.data).map(([key,v])=>{
  const payload=JSON.stringify(v)
  return db.insert(entries).values({owner,key,payload}).onConflictDoUpdate({target:[entries.owner,entries.key],set:{payload}})
 })
 await db.batch([actions[0],...actions.slice(1)])
 return response({ok:true})
}
