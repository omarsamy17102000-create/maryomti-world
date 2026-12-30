import {URL_,KEY} from "./config.js";
export const db = URL_&&KEY ? supabase.createClient(URL_,KEY) : null;
export const DEF={site:"MARYOMTI'S WORLD ❤️",name:"مريومتي",welcome:"أهلًا بيكي في عالمك يا مريومتي ❤️",sub:"هنا كل تفصيلة صغيرة ليها حكاية، وكل حكاية فيها جزء منكِ.",enter:"ادخلي عالمنا 🌷",phrase:"كل الطرق الحلوة بتوصل ليكي.",surprise:"لو الدنيا كلها اتلخبطت، هفضل عارف إن أحلى حاجة فيها إنتِ. شكرًا إنك موجودة، وإن ضحكتك بتخلي اليوم العادي عيد. بحبك النهارده، وبكرة أكتر.",hero:"",galleryCover:"",c1:"#d9567f",c2:"#f8c8d8",bg:"#fff5f8",gallery:true,letters:true,memories:true,gift:true};
const demo=[{type:"photo",title:"أول صورة لينا",body:"بدّليها من لوحة التحكم",date:"2026-01-01"},{type:"letter",kind:"رسالة قصيرة",title:"ليكي",body:"صباح الخير على أحلى حد في دنيتي. دي رسالة تجريبية، غيّرها بكلامك.",date:"2026-02-14"},{type:"memory",title:"أول حكاية",body:"اكتب هنا حكاية أول يوم.",date:"2026-01-01"}];
const ok=r=>{if(r.error)throw r.error;return r.data};
export async function load(preview){
 if(!db)return{s:DEF,items:demo};
 const s=ok(await db.from("settings").select("data").eq("id",preview?"draft":"live").single()).data;
 let q=db.from("items").select("*").order("date");
 if(!preview)q=q.eq("visible",true);
 return{s:{...DEF,...s},items:ok(await q)};
}
export const saveSettings=async(id,data)=>ok(await db.from("settings").upsert({id,data}).select().single());
export const saveItem=async it=>ok(await db.from("items").upsert(it).select().single());
export const delItem=async id=>ok(await db.from("items").delete().eq("id",id).select().single());
export async function upload(f){
 const p=crypto.randomUUID()+"."+f.name.split(".").pop();
 ok(await db.storage.from("media").upload(p,f));
 return db.storage.from("media").getPublicUrl(p).data.publicUrl;
}
export async function removeFile(url){if(url?.includes("/media/"))ok(await db.storage.from("media").remove([url.split("/media/")[1]]))}
export const esc=t=>String(t??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
export function theme(s){for(const k of["c1","c2","bg"])document.documentElement.style.setProperty("--"+k,s[k])}
