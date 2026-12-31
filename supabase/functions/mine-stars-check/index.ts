const headers={'Access-Control-Allow-Origin':'https://vladik4231456-blip.github.io','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
const reply=(data:unknown,status=200)=>Response.json(data,{headers,status})
const enc=new TextEncoder()
const key=(bytes:Uint8Array)=>crypto.subtle.importKey('raw',bytes,{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
async function verify(raw:string,token:string){
 const params=new URLSearchParams(raw)
 const hash=params.get('hash')||''
 if(!/^[a-f0-9]{64}$/.test(hash)||new Set(params.keys()).size!==Array.from(params.keys()).length)return
 params.delete('hash')
 params.sort()
 const data=Array.from(params,([k,v])=>k+'='+v).join('\n')
 const secret=await crypto.subtle.sign('HMAC',await key(enc.encode('WebAppData')),enc.encode(token))
 const bytes=Uint8Array.from(hash.match(/../g)!,x=>parseInt(x,16))
 if(!await crypto.subtle.verify('HMAC',await key(new Uint8Array(secret)),bytes,enc.encode(data)))return
 const age=Date.now()/1000-Number(params.get('auth_date'))
 if(!Number.isFinite(age)||age< -60||age>1800)return
 const id=JSON.parse(params.get('user')||'{}').id
 if(Number.isSafeInteger(id)&&id>0)return id
}
const label='oddly:live-check:v1:'
const digest='2f863131fa451df76a6e4a568d29fad01f8a7cb68a08113597173a2e3f2b3226'
async function sha(text){
 const bytes=await crypto.subtle.digest('SHA-256',enc.encode(text))
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
const owner=async id=>Number.isSafeInteger(id)&&await sha('oddly-stars:'+id)===digest
const token=Deno.env.get('TELEGRAM_BOT_TOKEN')
const endpoint=Deno.env.get('SUPABASE_URL')+'/functions/v1/mine-stars-check'
async function api(method,body={}){
 const res=await fetch('https://api.telegram.org/bot'+token+'/'+method,{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(6000)
 })
 const data=await res.json()
 if(data.ok)return data.result
 if(method==='refundStarPayment'&&String(data.description).includes('CHARGE_ALREADY_REFUNDED'))return true
 throw Error(method)
}
const refund=(id,charge)=>api('refundStarPayment',{user_id:id,telegram_payment_charge_id:charge})
const matches=p=>p?.currency==='XTR'&&p.total_amount===1&&String(p.invoice_payload).startsWith(label)
async function history(id){
 const {transactions:rows}=await api('getStarTransactions',{limit:100})
 const payments=rows.filter(t=>t.amount===1&&t.source?.user?.id===id&&t.source.transaction_type==='invoice_payment'&&t.source.invoice_payload?.startsWith(label))
 const open=payments.find(t=>!rows.some(r=>r.id===t.id&&r.receiver?.user?.id===id))
 if(open)return {state:'pending',charge:open.id}
 if(payments.length)return {state:'refunded'}
 if(rows.length>=100||rows.some(t=>t.source?.user?.id===id&&t.source.transaction_type==='invoice_payment'&&!t.source.invoice_payload))return {state:'unknown'}
 return {state:'ready'}
}
async function hook(update){
 const q=update.pre_checkout_query
 if(q){
  const age=Date.now()-Number(q.invoice_payload?.slice(label.length))
  const ok=matches(q)&&age>=0&&age<300000&&await owner(q.from.id)
  await api('answerPreCheckoutQuery',{pre_checkout_query_id:q.id,ok,...(ok?{}:{error_message:'Счёт устарел или открыт с другого аккаунта.'})})
 }
 const m=update.message,p=m?.successful_payment
 if(matches(p)&&await owner(m.from.id)){
  await refund(m.from.id,p.telegram_payment_charge_id)
 }
 if(m?.text==='/paysupport'&&m.chat?.type==='private'&&await owner(m.from.id)){
  await api('sendMessage',{chat_id:m.chat.id,text:'Тест 1 ⭐ · Бот запрашивает возврат автоматически. Открой проверку для статуса и повторного запроса возврата: https://t.me/OddlyMineBot?startapp=starcheck'})
 }
 return reply({ok:true})
}
async function run(req){
 if(req.method==='OPTIONS')return new Response(null,{headers})
 if(req.method!=='POST'||!token)return reply({},403)
 try{
  const secret=await sha('mine-stars-webhook:'+token)
  const incoming=req.headers.get('X-Telegram-Bot-Api-Secret-Token')
  if(incoming!==null){
   if(incoming!==secret)return reply({},403)
   return await hook(await req.json())
  }
  const {initData,cmd}=await req.json()
  if(typeof initData!=='string'||initData.length>16384)return reply({},403)
  const id=await verify(initData,token)
  if(!await owner(id)||new URLSearchParams(initData).get('start_param')!=='starcheck')return reply({state:'denied'},403)
  if(!['status','invoice','refund'].includes(cmd))return reply({},400)
  const current=await history(id)
  if(cmd==='refund'&&current.charge){
   await refund(id,current.charge)
   return reply({state:'refunded'})
  }
  if(cmd!=='invoice'||current.state!=='ready')return reply({state:current.state})
  const info=await api('getWebhookInfo')
  if(info.url&&info.url!==endpoint)return reply({state:'busy'})
  if(!info.url)await api('setWebhook',{url:endpoint,secret_token:secret,allowed_updates:['message','pre_checkout_query'],drop_pending_updates:false})
  const verified=await api('getWebhookInfo')
  if(verified.url!==endpoint)return reply({state:'busy'})
  const url=await api('createInvoiceLink',{title:'ДНА НЕТ · проверка платежа',description:'Спишется 1 настоящая звезда. Бот сразу запросит возврат. Энергия не начисляется.',currency:'XTR',provider_token:'',payload:label+Date.now(),prices:[{label:'Проверка',amount:1}]})
  return reply({state:'invoice',url})
 }catch(e){
  const method=String(e?.message)
  return reply({state:'error',step:['getStarTransactions','getWebhookInfo','setWebhook','createInvoiceLink','refundStarPayment'].includes(method)?method:''},503)
 }
}
Deno.serve(run)
