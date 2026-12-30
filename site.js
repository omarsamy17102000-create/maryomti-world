import {load,theme,esc,db} from "./store.js";
import {VIEWER} from "./config.js";
const app=document.querySelector("#app"),d=document.querySelector("#d");
let s,items,timer;
const of=t=>items.filter(i=>i.type===t);
const pic=i=>i.image?`<img src="${esc(i.image)}" alt="${esc(i.title)}" loading="lazy">`:`<div class="ph">🌷</div>`;
const card=i=>i.type==="photo"?`<div class="card" data-id="${i.id??i.title}">${pic(i)}<h3>${esc(i.title)}</h3><small>${esc(i.date)}</small></div>`:
i.type==="letter"?`<div class="card env" data-id="${i.id??i.title}"><h3>💌 ${esc(i.title)}</h3><small>${esc(i.kind)} · ${esc(i.date)}</small></div>`:
`<div class="card">${i.image?pic(i):""}<h3>${esc(i.title)}</h3><small>${esc(i.date)}</small><p>${esc(i.body)}</p></div>`;
const pages={
 home:()=>{const l=[...items].reverse();return `<div class="center"><div class="arch" ${s.hero?`style="background-image:url('${esc(s.hero)}')"`:""}>${s.hero?"":"🌸"}</div><h1>${esc(s.name)}</h1><p>${esc(s.phrase)}</p></div>${["photo","letter","memory"].filter(t=>s[{photo:"gallery",letter:"letters",memory:"memories"}[t]]).map(t=>l.find(i=>i.type===t)).filter(Boolean).map(card).join("")}`},
 gallery:()=>`<h2>صورنا 📸</h2>${s.galleryCover?`<img class="card" src="${esc(s.galleryCover)}" alt="غلاف المعرض">`:""}<div class="grid">${of("photo").map(card).join("")}</div>`,
 letters:()=>`<h2>رسائلي ليكي 💌</h2>${of("letter").map(card).join("")}`,
 memories:()=>`<h2>ذكرياتنا 🌷</h2><div class="time">${of("memory").map(card).join("")}</div>`,
 gift:()=>`<div class="center welcome"><h2>مفاجأة ليكي</h2><button class="gift" id="gift" aria-label="افتحي الهدية">🎁</button></div>`};
function go(p){app.innerHTML=`<div class="fade">${pages[p]()}</div>`;scrollTo(0,0)}
function hearts(){for(let n=0;n<22;n++){const h=document.createElement("span");h.className="heart";h.textContent=["💗","🌸","✨"][n%3];h.style.cssText=`left:${Math.random()*95}%;animation-delay:${Math.random()*3}s`;(d.open?d:document.body).append(h);setTimeout(()=>h.remove(),11000)}}
function open(title,body,img){
 clearInterval(timer);
 d.innerHTML=`${img?`<img src="${esc(img)}" alt="">`:""}<h2>${esc(title)}</h2><p></p><button>إغلاق</button>`;
 d.showModal();d.querySelector("button").onclick=()=>d.close();
 const w=String(body??"").split(/(\s+)/),p=d.querySelector("p");let n=0;
 timer=setInterval(()=>{p.textContent+=w[n++]??"";if(n>=w.length)clearInterval(timer)},60);
}
app.onclick=e=>{
 if(e.target.id==="gift"){open("ليكي إنتِ",s.surprise);hearts();return}
 const c=e.target.closest("[data-id]");if(!c)return;
 const i=items.find(x=>String(x.id??x.title)===c.dataset.id);open(i.title,i.body,i.image);
};
async function start(){
 try{
 ({s,items}=await load(location.search.includes("preview")));
 theme(s);document.title=s.site;
 app.innerHTML=`<div class="center welcome fade"><h1>${esc(s.welcome)}</h1><p>${esc(s.sub)}</p><div><button id="in">${esc(s.enter)}</button></div></div>`;
 document.querySelector("#in").onclick=()=>{
  const n=document.createElement("nav");
  n.innerHTML=[["home","الرئيسية"],["gallery","صورنا"],["letters","رسائل"],["memories","ذكريات"],["gift","🎁"]].filter(([k])=>k==="home"||s[k]).map(([k,t])=>`<button data-p="${k}">${t}</button>`).join("");
  n.onclick=e=>e.target.dataset.p&&go(e.target.dataset.p);document.body.append(n);go("home");hearts();
 };
}catch(e){app.textContent="تعذّر تحميل الموقع، حاولي تاني. "+e.message}
}
function lock(){
 app.innerHTML=`<div class="center welcome"><h1>عالم مريومتي ❤️</h1><form class="card"><input type="password" placeholder="كلمة السر" aria-label="كلمة السر" required><button>افتحي 🔐</button><p role="alert"></p></form></div>`;
 app.querySelector("form").onsubmit=async e=>{
  e.preventDefault();
  const {error}=await db.auth.signInWithPassword({email:VIEWER,password:e.target.querySelector("input").value});
  if(error)e.target.querySelector("p").textContent="مقدرناش ندخلك، اتأكدي من كلمة السر والنت وحاولي تاني.";else start();
 };
}
if(db&&!(await db.auth.getSession()).data.session)lock();else start();
