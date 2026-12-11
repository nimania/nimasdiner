/* Visual gate only. Public source files remain accessible. Do not treat this as authentication. */
(function(){
"use strict";
const EXPECTED="0a1d5b4cc6d35a4fa748afd143a7eef474d4d748195ad027115fb12e71a5583b";
const KEY="mermaid-view-gate-v1";
const root=document.documentElement;
const read=()=>{try{return sessionStorage.getItem(KEY)===EXPECTED}catch(_){return false}};
const save=()=>{try{sessionStorage.setItem(KEY,EXPECTED)}catch(_){}};
const clear=()=>{try{sessionStorage.removeItem(KEY)}catch(_){}};
const normalize=s=>s.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
async function digest(user,pass){
 const bytes=new TextEncoder().encode(user.trim().toLowerCase()+"\n"+normalize(pass));
 const hash=await crypto.subtle.digest("SHA-256",bytes);
 return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,"0")).join("");
}
function start(){
 if(document.getElementById("mermaid-gate"))return;
 const gate=document.createElement("div");gate.id="mermaid-gate";
 gate.innerHTML='<form id="mermaid-gate-form" aria-labelledby="mermaid-gate-title"><div class="gate-brand">MERMAID / NIMA DINER</div><h1 id="mermaid-gate-title">ورود به میز کار مرمید</h1><p>برای مشاهده گزارش‌ها و ابزارهای پروژه، نام کاربری و رمز عبور را وارد کنید.</p><label for="mermaid-gate-user">نام کاربری</label><input id="mermaid-gate-user" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required><label for="mermaid-gate-pass">رمز عبور</label><input id="mermaid-gate-pass" name="password" type="password" autocomplete="current-password" required><button type="submit" id="mermaid-gate-submit">ورود</button><div id="mermaid-gate-error" role="alert" aria-live="polite"></div></form>';
 const logout=document.createElement("button");logout.id="mermaid-gate-logout";logout.type="button";logout.textContent="خروج از مرمید";
 document.body.append(gate,logout);
 const form=document.getElementById("mermaid-gate-form"),user=document.getElementById("mermaid-gate-user"),pass=document.getElementById("mermaid-gate-pass"),submit=document.getElementById("mermaid-gate-submit"),error=document.getElementById("mermaid-gate-error");
 let localUnlocked=false;
 function locked(focus=false){root.setAttribute("data-mermaid-locked","true");gate.hidden=false;logout.hidden=true;pass.value="";error.textContent="";if(focus)user.focus()}
 function unlocked(){root.removeAttribute("data-mermaid-locked");gate.hidden=true;logout.hidden=false;pass.value="";error.textContent="";logout.focus({preventScroll:true})}
 function sync(focus=false){if(read()||localUnlocked){root.removeAttribute("data-mermaid-locked");gate.hidden=true;logout.hidden=false}else locked(focus)}
 sync(!read());
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(submit.disabled)return;submit.disabled=true;error.textContent="";
  try{if(await digest(user.value,pass.value)===EXPECTED){save();localUnlocked=true;unlocked()}else{error.textContent="نام کاربری یا رمز عبور نادرست است.";pass.value="";pass.focus()}}
  catch(_){error.textContent="ورود در این مرورگر ممکن نیست. از نشانی HTTPS و مرورگر به‌روز استفاده کنید."}
  finally{submit.disabled=false}
 });
 logout.addEventListener("click",()=>{clear();localUnlocked=false;locked(true)});
 window.addEventListener("pageshow",e=>{if(e.persisted){localUnlocked=false;sync()}});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
