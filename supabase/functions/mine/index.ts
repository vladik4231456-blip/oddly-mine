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
 if(!Number.isFinite(age)||age< -60||age>21600)return
 const id=JSON.parse(params.get('user')||'{}').id
 if(Number.isSafeInteger(id)&&id>0)return id
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers})
 if(req.method!=='POST')return reply({},405)
 const token=Deno.env.get('TELEGRAM_BOT_TOKEN')
 if(!token)return reply({error:'setup'},503)
 try{
  const {initData,cmd,n,idx,expected}=await req.json()
  if(typeof initData!=='string'||initData.length>16384)return reply({},400)
  const uid=await verify(initData,token)
  if(!uid)return reply({},401)
  if(!['read','dig','buy','board','share','friends'].includes(cmd)||![n,idx,expected].every(Number.isSafeInteger))return reply({},400)
  const user=JSON.parse(new URLSearchParams(initData).get('user')||'{}')
  const nick=String(user.first_name||'Шахтёр').slice(0,32)
  const pic=/^https:\/\/(?:[a-z0-9-]+\.)*(?:t\.me|telegram\.org|telegram-cdn\.org)\//i.test(user.photo_url||'')?user.photo_url:null
  const secret=JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')||'{}').default||Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if(!secret)return reply({},503)
  const h:Record<string,string>={apikey:secret,'Content-Type':'application/json'}
  if(!secret.startsWith('sb_secret_'))h.Authorization='Bearer '+secret
  const r=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/mine_game',{method:'POST',headers:h,body:JSON.stringify({uid,cmd,n,idx,expected,nick,pic,invite:new URLSearchParams(initData).get('start_param')||''})})
  return r.ok?reply(await r.json()):reply({},r.status===400?409:502)
 }catch{return reply({},400)}
})