/*
 HELLS STARS — Cloudflare Worker (archivo único)
 Requiere un binding D1 llamado DB y variables ALLOWED_ORIGIN.
 Secreto requerido: ADMIN_TOKEN (nunca lo pongas en index.html ni en GitHub).
 Las tablas se crean automáticamente al recibir la primera petición.
*/
const SCHEMA = `
CREATE TABLE IF NOT EXISTS licenses (
 id TEXT PRIMARY KEY,
 key_hash TEXT NOT NULL UNIQUE,
 status TEXT NOT NULL DEFAULT 'active',
 created_at TEXT NOT NULL,
 activated_at TEXT,
 expires_at TEXT,
 max_devices INTEGER NOT NULL DEFAULT 1,
 note TEXT
);
CREATE TABLE IF NOT EXISTS devices (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 license_id TEXT NOT NULL,
 device_id TEXT NOT NULL,
 device_label TEXT,
 first_seen TEXT NOT NULL,
 last_seen TEXT NOT NULL,
 UNIQUE(license_id, device_id),
 FOREIGN KEY(license_id) REFERENCES licenses(id)
);
CREATE TABLE IF NOT EXISTS admin_users (
 id TEXT PRIMARY KEY,
 username TEXT NOT NULL UNIQUE,
 role TEXT NOT NULL,
 token_hash TEXT NOT NULL UNIQUE,
 created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_log (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 actor TEXT NOT NULL,
 action TEXT NOT NULL,
 target TEXT,
 created_at TEXT NOT NULL,
 details TEXT
);
CREATE INDEX IF NOT EXISTS idx_licenses_status ON licenses(status);
CREATE INDEX IF NOT EXISTS idx_devices_license ON devices(license_id);
`;
const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status, headers:{"Content-Type":"application/json; charset=utf-8", ...headers}});
const now = () => new Date().toISOString();
const randomChars = (n) => { const alphabet="abcdefghijklmnopqrstuvwxyz0123456789"; const bytes=new Uint8Array(n); crypto.getRandomValues(bytes); return Array.from(bytes,b=>alphabet[b%alphabet.length]).join(""); };
async function sha256(value){const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");}
function cors(request, env){const origin=request.headers.get("Origin")||"";const allowed=env.ALLOWED_ORIGIN||"*";const allow=(allowed==="*"||allowed.split(",").map(x=>x.trim()).includes(origin))? (allowed==="*"?"*":origin):"null";return {"Access-Control-Allow-Origin":allow,"Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type,Authorization","Access-Control-Max-Age":"86400","Vary":"Origin"};}
async function init(env){if(!env.DB)throw new Error("Falta el binding D1 llamado DB");await env.DB.exec(SCHEMA);}
async function body(request){try{return await request.json();}catch{return {};}}
async function requireAdmin(request,env){const token=(request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");if(!token||!env.ADMIN_TOKEN)return false;return (await sha256(token))===(await sha256(env.ADMIN_TOKEN));}
async function audit(env,actor,action,target,details={}){await env.DB.prepare("INSERT INTO audit_log(actor,action,target,created_at,details) VALUES(?,?,?,?,?)").bind(actor,action,target||null,now(),JSON.stringify(details)).run();}
export default {
 async fetch(request,env){
  const headers=cors(request,env); if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
  try{await init(env);const url=new URL(request.url);const path=url.pathname;
   if(request.method==="GET"&&path==="/health")return json({ok:true,service:"HELLS STARS licensing API"},200,headers);
   if(request.method==="POST"&&path==="/api/license/validate"){
    const data=await body(request);const key=String(data.key||"").trim();const deviceId=String(data.deviceId||"").trim();const deviceLabel=String(data.deviceLabel||"Dispositivo").slice(0,180);
    if(!/^Hells-[a-z0-9]{16}-lic$/i.test(key)||deviceId.length<8||deviceId.length>160)return json({valid:false,message:"La licencia o el identificador del dispositivo no tienen un formato válido."},400,headers);
    const keyHash=await sha256(key.toLowerCase());const lic=await env.DB.prepare("SELECT * FROM licenses WHERE key_hash=? LIMIT 1").bind(keyHash).first();
    if(!lic||lic.status!=="active")return json({valid:false,message:"La licencia no existe, está revocada o está desactivada."},200,headers);
    if(lic.expires_at&&Date.parse(lic.expires_at)<=Date.now())return json({valid:false,message:"La licencia ha vencido."},200,headers);
    const existing=await env.DB.prepare("SELECT id FROM devices WHERE license_id=? AND device_id=?").bind(lic.id,deviceId).first();
    if(!existing){const count=await env.DB.prepare("SELECT COUNT(*) AS total FROM devices WHERE license_id=?").bind(lic.id).first();if(Number(count?.total||0)>=Number(lic.max_devices||1))return json({valid:false,message:"Se alcanzó el límite de dispositivos de esta licencia. Contacta con soporte."},200,headers);}
    const timestamp=now();if(!lic.activated_at)await env.DB.prepare("UPDATE licenses SET activated_at=? WHERE id=?").bind(timestamp,lic.id).run();
    await env.DB.prepare("INSERT INTO devices(license_id,device_id,device_label,first_seen,last_seen) VALUES(?,?,?,?,?) ON CONFLICT(license_id,device_id) DO UPDATE SET device_label=excluded.device_label,last_seen=excluded.last_seen").bind(lic.id,deviceId,deviceLabel,timestamp,timestamp).run();
    return json({valid:true,activationDate:lic.activated_at||timestamp,expiresAt:lic.expires_at,message:"Licencia verificada correctamente."},200,headers);
   }
   if(path.startsWith("/api/admin/")){
    if(request.method!=="POST")return json({error:"Método no permitido"},405,headers);
    if(!await requireAdmin(request,env))return json({error:"No autorizado"},401,headers);
    const data=await body(request);
    if(path==="/api/admin/licenses/create"){
      const days=Math.max(0,Math.min(3650,Number(data.days||30)));const maxDevices=Math.max(1,Math.min(100,Number(data.maxDevices||1)));const key="Hells-"+randomChars(16)+"-lic";const id=crypto.randomUUID();const created=now();const expires=days===0?null:new Date(Date.now()+days*86400000).toISOString();
      await env.DB.prepare("INSERT INTO licenses(id,key_hash,status,created_at,expires_at,max_devices,note) VALUES(?,?,?,?,?,?,?)").bind(id,await sha256(key.toLowerCase()),"active",created,expires,maxDevices,String(data.note||"").slice(0,200)).run();await audit(env,"owner","license.create",id,{days,maxDevices});return json({ok:true,key,expiresAt:expires,maxDevices},201,headers);
    }
    if(path==="/api/admin/licenses/revoke"){
      const id=String(data.id||"");if(!id)return json({error:"Falta id"},400,headers);await env.DB.prepare("UPDATE licenses SET status='revoked' WHERE id=?").bind(id).run();await audit(env,"owner","license.revoke",id);return json({ok:true},200,headers);
    }
    if(path==="/api/admin/licenses/renew"){
      const id=String(data.id||"");const days=Math.max(1,Math.min(3650,Number(data.days||30)));if(!id)return json({error:"Falta id"},400,headers);const lic=await env.DB.prepare("SELECT expires_at FROM licenses WHERE id=?").bind(id).first();if(!lic)return json({error:"Licencia no encontrada"},404,headers);const base=lic.expires_at&&Date.parse(lic.expires_at)>Date.now()?Date.parse(lic.expires_at):Date.now();const expires=new Date(base+days*86400000).toISOString();await env.DB.prepare("UPDATE licenses SET status='active',expires_at=? WHERE id=?").bind(expires,id).run();await audit(env,"owner","license.renew",id,{days});return json({ok:true,expiresAt:expires},200,headers);
    }
    if(path==="/api/admin/licenses/list"){
      const rows=await env.DB.prepare("SELECT id,status,created_at,activated_at,expires_at,max_devices,note,(SELECT COUNT(*) FROM devices d WHERE d.license_id=licenses.id) AS device_count FROM licenses ORDER BY created_at DESC LIMIT 500").all();return json({licenses:rows.results||[]},200,headers);
    }
    if(path==="/api/admin/devices/remove"){
      const id=String(data.id||"");const deviceId=String(data.deviceId||"");if(!id||!deviceId)return json({error:"Faltan id y deviceId"},400,headers);await env.DB.prepare("DELETE FROM devices WHERE license_id=? AND device_id=?").bind(id,deviceId).run();await audit(env,"owner","device.remove",id,{deviceId});return json({ok:true},200,headers);
    }
    return json({error:"Ruta administrativa no encontrada"},404,headers);
   }
   return json({error:"No encontrado"},404,headers);
  }catch(err){return json({error:"Error interno del servidor",detail:env?.DEBUG?String(err):undefined},500,headers);}
 }
};
