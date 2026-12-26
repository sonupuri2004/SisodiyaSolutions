/* Server se baat. Address me ?demo=1 ho to sab kuch isi phone ke browser me chalta hai (sirf dikhane ke liye). */
(function(){
var DEMO=/[?&]demo=1\b/.test(location.search),mem={};
function read(){try{return JSON.parse(localStorage.getItem("ss-demo-db")||"{}")}catch(e){return mem}}
function write(d){mem=d;try{localStorage.setItem("ss-demo-db",JSON.stringify(d))}catch(e){}}
var demoStore={
  get:async function(k){return read()[k]||null},
  set:async function(k,v){var d=read();d[k]=v;write(d)},
  list:async function(p){return Object.keys(read()).filter(function(k){return k.indexOf(p)===0})}
};
window.SS_DEMO=DEMO;
window.SS_UPI=DEMO?(SS_CATALOG.upi||"demo@upi"):SS_CATALOG.upi;
window.ssApi=async function(body){
  if(DEMO)return SS_ORDERS.create(demoStore,SS_CATALOG,{staffPin:"1234",days:SS_CATALOG.deliveryDays,upi:window.SS_UPI})(body);
  try{
    var r=await fetch("/api/orders",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
    if((r.headers.get("content-type")||"").indexOf("json")<0)return r.status===429?{error:"Bahut zyada requests. Ek minute baad koshish karein."}:{offline:true,error:"Order server abhi chalu nahi hai"};
    return await r.json();
  }catch(e){return {offline:true,error:"Internet ya server se connection nahi ho paya"}}
};
window.ssEsc=function(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
window.ssDate=function(t){return new Date(t).toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})};
window.ssTime=function(t){return new Date(t).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})};
})();
