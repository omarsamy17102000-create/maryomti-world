import * as S from "./store.js";
const app=document.querySelector("#app"),{db,esc}=S;
const L={site:"اسم الموقع",name:"اسمها",welcome:"عبارة الترحيب",sub:"العبارة تحتها",enter:"زر الدخول",phrase:"العبارة الرومانسية",surprise:"رسالة المفاجأة",hero:"الصورة الرئيسية",galleryCover:"غلاف المعرض",c1:"اللون الأساسي",c2:"اللون الثاني",bg:"الخلفية",gallery:"إظهار الصور",letters:"إظهار الرسائل",memories:"إظهار الذكريات",gift:"إظهار المفاجأة"};
const say=m=>alert(m);
const run=f=>async e=>{e.preventDefault();const b=e.submitter||e.target;b.disabled=true;try{await f(e)}catch(x){say("حصل خطأ: "+x.message)}b.disabled=false};
function field(k,v){
 const l=L[k];
 if(typeof v==="boolean")return `<label><input type="checkbox" name="${k}" ${v?"checked":""}> ${l}</label><br>`;
 if(k==="hero"||k==="galleryCover")return `<label>${l}<input type="file" accept="image/*" name="${k}"></label>`;
 if(k==="surprise")return `<label>${l}<textarea name="${k}" rows="6">${esc(v)}</textarea></label>`;
 return `<label>${l}<input name="${k}" type="${["c1","c2","bg"].includes(k)?"color":"text"}" value="${esc(v)}"></label>`;
}
async function dash(edit={type:"photo",visible:true,date:new Date().toISOString().slice(0,10)}){
 const {s,items}=await S.load(true);
 app.innerHTML=`<h1>لوحة التحكم</h1>
 <form id="it" class="card"><h2>${edit.id?"تعديل":"إضافة"} صورة أو رسالة أو ذكرى</h2>
 <select name="type">${[["photo","صورة"],["letter","رسالة"],["memory","ذكرى"]].map(([v,t])=>`<option value="${v}" ${edit.type===v?"selected":""}>${t}</option>`).join("")}</select>
 <select name="kind">${["رسالة قصيرة","رسالة طويلة","رسالة مفاجأة"].map(k=>`<option ${edit.kind===k?"selected":""}>${k}</option>`).join("")}</select>
 <input name="title" placeholder="العنوان" required value="${esc(edit.title)}">
 <textarea name="body" rows="5" placeholder="الوصف أو نص الرسالة">${esc(edit.body)}</textarea>
 <input type="date" name="date" required value="${esc(edit.date)}">
 <input type="file" name="file" accept="image/*">
 <label><input type="checkbox" name="visible" ${edit.visible?"checked":""}> ظاهر للزوار</label><br><button>حفظ</button></form>
 ${items.map(i=>`<div class="card">${esc(i.title)} ${i.visible?"":"(مخفي)"} <button data-e="${i.id}">تعديل</button> <button data-x="${i.id}">حذف</button></div>`).join("")}
 <form id="st" class="card"><h2>النصوص والشكل والأقسام</h2>${Object.keys(L).map(k=>field(k,s[k])).join("")}
 <button value="draft">حفظ كمسودة</button> <button value="live">نشر</button> <a class="btn" href="index.html?preview" target="_blank">معاينة</a></form>
 <button id="out">خروج</button>`;
 document.querySelector("#it").onsubmit=run(async e=>{
  const f=new FormData(e.target),file=f.get("file"),row=Object.fromEntries(f);delete row.file;
  row.visible=f.has("visible");if(edit.id)row.id=edit.id;
  row.image=file.size?await S.upload(file):edit.image??null;
  await S.saveItem(row);
  if(file.size)await S.removeFile(edit.image);
  say("اتحفظ ✓");await dash();
 });
 document.querySelector("#st").onsubmit=run(async e=>{
  const id=e.submitter.value,f=new FormData(e.target),o={...s};
  for(const k in L){
   if(typeof s[k]==="boolean")o[k]=f.has(k);
   else if(k==="hero"||k==="galleryCover"){if(f.get(k).size)o[k]=await S.upload(f.get(k))}
   else o[k]=f.get(k);
  }
  await S.saveSettings("draft",o);if(id==="live")await S.saveSettings("live",o);
  say(id==="live"?"اتنشر ✓":"اتحفظت المسودة ✓");await dash(edit);
 });
 app.onclick=async ev=>{
  const {e,x}=ev.target.dataset;
  try{
   if(e){await dash(items.find(i=>i.id===e));scrollTo(0,0)}
   if(x&&confirm("تأكيد الحذف؟")){const old=await S.delItem(x);await S.removeFile(old.image);await dash()}
   if(ev.target.id==="out"){await db.auth.signOut();location.reload()}
  }catch(err){say("حصل خطأ: "+err.message)}
 };
}
async function start(){
 if(!db){app.textContent="ضيف رابط ومفتاح Supabase في config.js الأول (اقرأ README).";return}
 const {data}=await db.auth.getSession();
 if(data.session&&(await db.rpc("is_admin")).data)return dash();
 app.innerHTML=`<form class="card"><h2>دخول المدير</h2><input type="email" name="email" placeholder="الإيميل" required><input type="password" name="password" placeholder="كلمة المرور" required><button>دخول</button></form>`;
 app.querySelector("form").onsubmit=run(async e=>{const r=await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));if(r.error)throw r.error;await dash()});
}
start().catch(e=>app.textContent="خطأ: "+e.message);
