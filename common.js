/* Shared helpers for the store (index.html) and the admin page (admin.html). */
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>{const n=Number(String(v??"").replace(/,/g,""));return Number.isFinite(n)&&n>0?Math.round(n*100)/100:0};
const inr=n=>"₹"+new Intl.NumberFormat("en-IN",{maximumFractionDigits:2}).format(n);
const usd=n=>"$"+(+n).toFixed(2);
const resLabel=(w,h)=>{const m=Math.max(+w||0,+h||0);return m>=7680?"8K":m>=3840?"4K":m>=2560?"QHD":m>=1920?"Full HD":m?"HD":""};
const ori=i=>(+i.h||0)>=(+i.w||0)?"phone":"desktop";
const te=new TextEncoder(),td=new TextDecoder();
const MAX_FILE=24*1048576; /* Cloudflare Pages serves files up to 25 MiB */
const MIME={jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",mp4:"video/mp4",webm:"video/webm",mov:"video/quicktime"};

/* random codes and unlock codes */
const AL="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>AL[b%AL.length]).join("");
const normCode=c=>String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const fmtCode=c=>normCode(c).replace(/(.{4})(?=.)/g,"$1-");

/* base64 that copes with big files */
function b64(u8){let s="";for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
function ub64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}

/* encryption: paid files are AES-GCM encrypted with a per-item key.
   The owner keeps item keys locked with their secret phrase; each approved buyer gets
   the item key locked with their own unlock code at data/u/<hash>.json */
async function sha256hex(str,n=32){const h=new Uint8Array(await crypto.subtle.digest("SHA-256",te.encode(str)));return [...h].map(b=>b.toString(16).padStart(2,"0")).join("").slice(0,n)}
const hashId=code=>sha256hex("ws-id:"+normCode(code));
async function passKey(pass,salt,iter){const k=await crypto.subtle.importKey("raw",te.encode(pass),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:iter,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
const codeKey=code=>passKey(normCode(code),te.encode("ws-unlock-v1"),150000);
const rawKey=raw=>crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["encrypt","decrypt"]);
async function seal(key,bytes){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,bytes));return{iv:b64(iv),ct:b64(ct)}}
async function unseal(key,box){return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:ub64(box.iv)},key,ub64(box.ct)))}
async function encFile(raw,bytes){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},await rawKey(raw),bytes));const out=new Uint8Array(12+ct.length);out.set(iv);out.set(ct,12);return out}
async function decFile(raw,buf){const u=new Uint8Array(buf);return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:u.subarray(0,12)},await rawKey(raw),u.subarray(12)))}

/* catalog */
const DEF={name:"Wallpaper Studio",tagline:"Hand-made 4K wallpapers for your phone and desktop, plus the editing tutorials behind them.",upi:"",payee:"",paypal:"",wa:"",ig:"",email:"",hours:"a few hours",qr:"",qrMode:"own",cats:["Anime","Nature","Cars","Abstract","Minimal","AMOLED"]};
const okPath=p=>typeof p==="string"&&/^media\/[a-z]\/[\w.-]+$/.test(p)?p:"";
const okLink=u=>typeof u==="string"&&/^https:\/\/[^\s"'<>]+$/.test(u)?u:"";
function cleanSettings(d){const o={...DEF};for(const k of Object.keys(DEF))if(typeof d?.[k]==="string")o[k]=d[k];
  o.cats=Array.isArray(d?.cats)?d.cats.filter(s=>typeof s==="string"&&s.trim()).slice(0,30):DEF.cats;
  o.name=o.name.trim()||DEF.name;o.tagline=o.tagline.trim()||DEF.tagline;o.hours=o.hours.trim()||DEF.hours;
  o.wa=o.wa.replace(/\D/g,"");o.ig=o.ig.replace(/[^\w.]/g,"");o.paypal=o.paypal.replace(/\W/g,"");o.upi=o.upi.replace(/[^\w.@-]/g,"");o.qr=okPath(o.qr);
  o.qrMode=o.qrMode==="auto"?"auto":"own";return o}
function cleanItems(a){return (Array.isArray(a)?a:[]).filter(i=>i&&typeof i.id==="string"&&/^[a-z0-9]{4,20}$/.test(i.id)&&(i.kind==="wall"||i.kind==="video")&&typeof i.title==="string").sort((a,b)=>(+b.at||0)-(+a.at||0))}
const extOf=(n,d)=>{const e=String(n||"").split(".").pop().toLowerCase();return /^[a-z0-9]{2,5}$/.test(e)?e:d};
function fileName(i){const base=String(i.title||"wallpaper").replace(/[^\w -]+/g,"").trim().replace(/\s+/g,"-").slice(0,60)||"file";
  return base+(i.kind==="wall"?"-"+(resLabel(i.w,i.h)||"HD").replace(/\s/g,""):"")+"."+(extOf("."+i.ext,i.kind==="wall"?"jpg":"mp4"))}
function saveBlob(blob,name){const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),120000)}

/* small UI helpers */
let toastTimer;
function toast(m){const t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true},4500)}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast("Copied")}catch{toast("Couldn't copy. Press and hold the text to copy it.")}}
function arm(btn,label){const o=btn.textContent;btn.dataset.sure="1";btn.textContent=label;setTimeout(()=>{btn.dataset.sure="";btn.textContent=o},3000)}
