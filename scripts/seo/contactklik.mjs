// Anonieme contactklik-meting voor de statische SEO-pagina's (vakpagina, inmeetsoftware).
// Zelfde afspraken als src/lib/analytics.ts: geen cookies, geen persoonsgegevens, geen nummer,
// alleen eventnaam + vaste plek. Do Not Track, Global Privacy Control en bots tellen niet mee.
// De publishable key is bedoeld voor de browser; de beveiliging zit in de RLS-policy (supabase/analytics.sql).
const SUPABASE_URL = 'https://cdhrbfawrhburztuzdha.supabase.co'
const SUPABASE_KEY = 'sb_publishable_GxcILb6LAbuiuF7L7Tktew_7pPbHwvD'

/** Inline script dat WhatsApp- en belklikken op deze pagina één keer per paginabezoek telt. */
export function contactKlikScript(plek) {
  return `<script>(function(){try{
if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true||navigator.webdriver===true)return;
var gezien={};
function sessie(){var dag=new Date().toISOString().slice(0,10);try{var r=sessionStorage.getItem('mk-sessie');if(r&&r.indexOf(dag+':')===0)return r.slice(11);var n=Math.random().toString(36).slice(2,10);sessionStorage.setItem('mk-sessie',dag+':'+n);return n}catch(e){return Math.random().toString(36).slice(2,10)}}
function meet(naam){if(gezien[naam])return;gezien[naam]=1;var ref=null;try{var h=document.referrer?new URL(document.referrer).hostname:'';ref=h&&h!==location.hostname?h.slice(0,100):null}catch(e){}
var ua=navigator.userAgent||'';
var ev={site:'main',name:naam,path:location.pathname.slice(0,100),referrer_host:ref,device:(/Mobi|Android|iPhone|iPad/i.test(ua)||(window.matchMedia&&matchMedia('(max-width: 767px)').matches))?'mobile':'desktop',inapp:/\\bwv\\b|WhatsApp|FBAN|FBAV|Instagram|Line\\/|Snapchat|TikTok|; ?wv\\)/i.test(ua),session:sessie(),detail:'${plek}'};
fetch('${SUPABASE_URL}/rest/v1/events',{method:'POST',keepalive:true,headers:{apikey:'${SUPABASE_KEY}',authorization:'Bearer ${SUPABASE_KEY}','content-type':'application/json',prefer:'return=minimal'},body:JSON.stringify([ev])}).catch(function(){})}
document.querySelectorAll('[data-wa]').forEach(function(a){a.addEventListener('click',function(){meet('whatsapp_klik')})});
document.querySelectorAll('a[href^="tel:"]').forEach(function(a){a.addEventListener('click',function(){meet('bel_klik')})});
}catch(e){}})()</script>`
}
