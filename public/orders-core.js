/* Order ka logic. Netlify function (asli) aur demo mode (browser) dono isi ko chalate hain.
   store = {get(key), set(key,value), list(prefix)} */
(function(){
var STEPS=["Ordered","Shipped","Reached Near You","Delivered"];
function clean(v,n){return String(v==null?"":v).replace(/[\u0000-\u001f]+/g," ").trim().slice(0,n)}
function find(cat,pid){
  for(var i=0;i<cat.brands.length;i++){var b=cat.brands[i];
    for(var j=0;j<b.items.length;j++)if(b.id+j===pid)return {b:b,it:b.items[j]};}
  return null;
}
function code(n){
  var abc="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",a=new Uint8Array(n),out="";
  globalThis.crypto.getRandomValues(a);
  for(var i=0;i<n;i++)out+=abc[a[i]%abc.length];
  return out;
}
function mobile(v){var d=String(v||"").replace(/\D/g,"");if(d.length===12&&d.slice(0,2)==="91")d=d.slice(2);if(d.length===11&&d[0]==="0")d=d.slice(1);return d}
function pub(o){var c=JSON.parse(JSON.stringify(o));delete c.token;return c}
function fail(msg,status){return {error:msg,status:status||400}}
function create(store,cat,opt){
  async function load(id){id=clean(id,20).toUpperCase();return /^SS[A-Z0-9]{8}$/.test(id)?await store.get("o/"+id):null}
  async function all(){
    var keys=await store.list("o/");
    var rows=await Promise.all(keys.map(function(k){return store.get(k)}));
    return rows.filter(Boolean).sort(function(a,b){return b.times[0]-a.times[0]});
  }
  return async function(body){
    body=body||{};var act=body.action;
    if(act==="create"){
      var f=find(cat,clean(body.productId,40));if(!f)return fail("Product nahi mila");
      var qty=Math.floor(+body.qty);if(!(qty>=1&&qty<=10))return fail("Quantity 1 se 10 tak rakhein");
      var c={name:clean(body.name,60),phone:mobile(body.phone),address:clean(body.address,200),city:clean(body.city,40),pin:clean(body.pin,6)};
      if(c.name.length<2)return fail("Apna naam likhein");
      if(!/^[6-9]\d{9}$/.test(c.phone))return fail("10 ank ka sahi mobile number likhein");
      if(c.address.length<8)return fail("Poora pata likhein");
      if(c.city.length<2)return fail("Shehar ka naam likhein");
      if(!/^\d{6}$/.test(c.pin))return fail("6 ank ka PIN code likhein");
      var pay=body.pay==="upi"?"upi":"cod";
      if(pay==="upi"&&!opt.upi)return fail("Online payment abhi chalu nahi hai");
      var ref=clean(body.payRef,30);
      if(pay==="upi"&&!/^\d{12}$/.test(ref))return fail("Payment ke baad 12 ank ka UTR number likhein");
      var now=Date.now(),o={id:"SS"+code(8),token:code(24),productId:body.productId,product:f.it[0],brand:f.b.name,price:f.it[2],qty:qty,total:f.it[2]*qty,
        customer:c,pay:pay,payRef:pay==="upi"?ref:"",paid:false,status:0,times:[now,0,0,0],eta:now+(opt.days||5)*864e5,stars:0};
      await store.set("o/"+o.id,o);
      return {order:pub(o),token:o.token};
    }
    if(act==="mine"){
      var list=Array.isArray(body.list)?body.list.slice(0,30):[];
      var found=await Promise.all(list.map(async function(x){var o=await load(x&&x.id);return o&&o.token===x.token?pub(o):null}));
      return {orders:found.filter(Boolean)};
    }
    if(act==="track"){
      var t=await load(body.id);
      if(!t||t.customer.phone!==mobile(body.phone))return fail("Is Order ID aur mobile number ka order nahi mila",404);
      return {order:pub(t),token:t.token};
    }
    if(act==="rate"){
      var r=await load(body.id),st=Math.floor(+body.stars);
      if(!r||r.token!==body.token)return fail("Order nahi mila",404);
      if(r.status!==3)return fail("Delivery ke baad hi rating de sakte hain");
      if(!(st>=1&&st<=5))return fail("1 se 5 star chunein");
      r.stars=st;await store.set("o/"+r.id,r);return {order:pub(r)};
    }
    if(act==="ratings"){
      var sum={};
      (await all()).forEach(function(o){if(!o.stars)return;var x=sum[o.productId]||(sum[o.productId]={total:0,count:0});x.total+=o.stars;x.count++});
      Object.keys(sum).forEach(function(k){sum[k]={avg:Math.round(sum[k].total/sum[k].count*10)/10,count:sum[k].count}});
      return {ratings:sum};
    }
    if(act==="staffList"||act==="staffStatus"||act==="staffPaid"){
      if(!opt.staffPin)return fail("Server par STAFF_PIN set nahi hai",503);
      if(String(body.pin||"")!==String(opt.staffPin))return fail("Galat PIN",401);
      if(act==="staffList")return {orders:(await all()).map(pub)};
      var s=await load(body.id);if(!s)return fail("Order nahi mila",404);
      if(act==="staffPaid")s.paid=true;
      else{
        var next=Math.floor(+body.status);
        if(!(next>s.status&&next<=3))return fail("Ye status pehle hi ho chuka hai");
        for(var i=s.status+1;i<=next;i++)s.times[i]=Date.now();
        s.status=next;
        if(next===3&&s.pay==="cod")s.paid=true;
      }
      await store.set("o/"+s.id,s);return {order:pub(s)};
    }
    return fail("Galat request");
  };
}
globalThis.SS_ORDERS={STEPS:STEPS,create:create};
})();
