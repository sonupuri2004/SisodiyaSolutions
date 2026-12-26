/* Product details, checkout, order confirmation, My Orders aur rating */
(function(){
"use strict";
var X=window.SS,esc=ssEsc,C=SS_CATALOG,STEPS=SS_ORDERS.STEPS;
var $=function(s,r){return (r||document).querySelector(s)};
var KEY=SS_DEMO?"ss-orders-demo":"ss-orders",memList=[],timer=0,cur=null,back=null;
function myList(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return memList}}
function remember(id,token){var l=myList().filter(function(x){return x.id!==id});l.unshift({id:id,token:token});memList=l.slice(0,30);try{localStorage.setItem(KEY,JSON.stringify(memList))}catch(e){}}
var rupee=function(n){return "\u20B9"+X.inr(n)};

var ov=document.createElement("div");ov.className="pm-ov";ov.hidden=true;ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");
document.body.appendChild(ov);
function show(html){
  ov.innerHTML='<div class="pbox"><button class="x" data-x aria-label="Band karein">&times;</button>'+html+'</div>';
  if(ov.hidden){back=document.activeElement;ov.hidden=false;document.body.style.overflow="hidden"}
  $(".x",ov).focus();
}
function close(){ov.hidden=true;ov.innerHTML="";document.body.style.overflow="";if(back&&back.focus)back.focus()}
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!ov.hidden)close()});

/* ---- product details ---- */
function views(p){
  if(p.imgs.length)return p.imgs.map(function(u,i){return '<img src="'+esc(u)+'" alt="'+esc(p.name)+' photo '+(i+1)+'">'});
  var a=X.cosSvg(p.type,p.b.c,p.id+"m1");
  var b=X.cosSvg(p.type,[p.b.c[1],p.b.c[0],p.b.c[2]],p.id+"m2");
  var c=X.cosSvg(p.type,p.b.c,p.id+"m3").replace('viewBox="0 0 200 150"','viewBox="50 35 100 75"');
  return [a,b,c];
}
function detail(id){
  var p=X.product(id);if(!p)return;cur=p;
  var v=views(p);
  show('<div class="pgal" id="pgal">'+v.map(function(h){return '<div>'+h+'</div>'}).join("")+'</div>'+
    '<div class="pthumbs">'+v.map(function(h,i){return '<button type="button" data-ph="'+i+'" aria-pressed="'+(i===0)+'" aria-label="Photo '+(i+1)+'">'+h.replace(/id="cg/g,'id="t'+i+'cg').replace(/url\(#cg/g,'url(#t'+i+'cg')+'</button>'}).join("")+'</div>'+
    '<div class="pinfo"><div><span class="rt">'+esc(p.b.name)+' \u2022 '+esc(C.types[p.type])+'</span><h3>'+esc(p.name)+'</h3>'+X.rating(p.id)+'</div>'+
    '<div class="big">'+rupee(p.price)+'</div>'+
    '<p>'+esc(p.desc||(p.name+", "+p.b.name+" ka "+C.types[p.type].toLowerCase()+" product. Size, shade ya koi aur jaankari ke liye WhatsApp par poochhein."))+'</p>'+
    '<ul><li>Delivery lagbhag '+C.deliveryDays+' din me</li><li>Payment: Cash on Delivery'+(window.SS_UPI?' ya Online (UPI)':'. Online payment jald aayega')+'</li></ul>'+
    '<button type="button" class="btn" data-checkout>Buy Now</button>'+
    '<a class="btn wa" target="_blank" rel="noopener" href="'+X.waLink("Namaste "+X.CFG.brand+", mujhe "+p.b.name+" ka "+p.name+" ke baare me poochhna hai.")+'">WhatsApp par poochhein</a></div>');
  var g=$("#pgal",ov);
  g.addEventListener("scroll",function(){var i=Math.round(g.scrollLeft/g.clientWidth);ov.querySelectorAll("[data-ph]").forEach(function(t,j){t.setAttribute("aria-pressed",i===j)})},{passive:true});
}

/* ---- checkout ---- */
function checkout(){
  var p=cur,qty="";for(var i=1;i<=10;i++)qty+='<option>'+i+'</option>';
  show('<form class="pinfo" id="coForm" novalidate><h3>Order karein</h3>'+
    '<p><b>'+esc(p.name)+'</b><br><span class="rt">'+esc(p.b.name)+' \u2022 '+rupee(p.price)+'</span></p>'+
    '<label class="fld">Quantity<select name="qty">'+qty+'</select></label>'+
    '<div class="two"><label class="fld">Naam<input name="name" autocomplete="name" maxlength="60"></label>'+
    '<label class="fld">Mobile number<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="14"></label></div>'+
    '<label class="fld">Poora pata<textarea name="address" autocomplete="street-address" maxlength="200"></textarea></label>'+
    '<div class="two"><label class="fld">Shehar<input name="city" maxlength="40"></label>'+
    '<label class="fld">PIN code<input name="pin" inputmode="numeric" maxlength="6"></label></div>'+
    '<b>Payment kaise karenge?</b>'+
    '<label class="payopt"><input type="radio" name="pay" value="cod" checked><span>Cash on Delivery<br><span class="rt">Saamaan milne par paise dein</span></span></label>'+
    '<label class="payopt'+(window.SS_UPI?'':' off')+'"><input type="radio" name="pay" value="upi"'+(window.SS_UPI?'':' disabled')+'><span>Online (UPI)<br><span class="rt">'+(window.SS_UPI?'GPay, PhonePe, Paytm':'Jald aayega')+'</span></span></label>'+
    '<div id="upiBox" hidden></div>'+
    '<div class="big" id="coTotal">Total: '+rupee(p.price)+'</div>'+
    '<span class="rt">Aapka naam, number aur pata sirf is order ki delivery ke liye liya jata hai.</span>'+
    '<p class="err" id="coErr" role="alert"></p><button class="btn" type="submit">Order Confirm karein</button></form>');
  var f=$("#coForm",ov);
  function upd(){
    var total=p.price*+f.qty.value,box=$("#upiBox",ov);
    $("#coTotal",ov).textContent="Total: "+rupee(total);
    box.hidden=f.pay.value!=="upi";
    if(!box.hidden){
      var link="upi://pay?pa="+encodeURIComponent(window.SS_UPI)+"&pn="+encodeURIComponent(X.CFG.brand)+"&am="+total+"&cu=INR";
      var old=$("[name=payRef]",box),val=old?old.value:"";
      box.innerHTML=(SS_DEMO?'<p class="err">Demo: asli paisa na bhejein. UTR me koi bhi 12 ank likhein.</p>':'<a class="btn" href="'+link+'">UPI app se '+rupee(total)+' bhejein</a><p class="rt">UPI ID: '+esc(window.SS_UPI)+'</p>')+
        '<label class="fld">Payment ke baad UTR number (12 ank)<input name="payRef" inputmode="numeric" maxlength="12"></label>';
      $("[name=payRef]",box).value=val;
    }
  }
  f.addEventListener("change",function(e){if(e.target.name==="qty"||e.target.name==="pay")upd()});
  f.addEventListener("submit",async function(e){
    e.preventDefault();
    var btn=$("[type=submit]",f),err=$("#coErr",ov);
    var d={action:"create",productId:p.id};
    new FormData(f).forEach(function(v,k){d[k]=v});
    btn.disabled=true;btn.textContent="Order bhej rahe hain...";err.textContent="";
    var r=await ssApi(d);
    if(r.order){remember(r.order.id,r.token);confirmed(r.order);return}
    btn.disabled=false;btn.textContent="Order Confirm karein";
    err.textContent=r.error||"Order nahi ho paya";
    if(r.offline){
      var msg="Namaste "+X.CFG.brand+", mera order:\n"+p.b.name+" "+p.name+" x "+d.qty+" = "+rupee(p.price*d.qty)+"\nNaam: "+d.name+"\nPhone: "+d.phone+"\nPata: "+d.address+", "+d.city+" "+d.pin+"\nPayment: "+(d.pay==="upi"?"UPI, UTR "+d.payRef:"Cash on Delivery");
      err.innerHTML=esc(r.error)+'. Order abhi jama nahi hua.<br><a class="btn wa" target="_blank" rel="noopener" href="'+X.waLink(msg)+'">WhatsApp se order bhejein</a>';
    }
  });
}
function confirmed(o){
  var msg="Namaste "+X.CFG.brand+", maine order kiya hai. Order ID: "+o.id+", "+o.product+" x "+o.qty+".";
  show('<div class="okbox" role="status"><div class="tick"><svg viewBox="0 0 64 64"><path d="M14 34l13 13 24-28"/></svg></div>'+
    '<h3 style="font-size:1.6rem">Order Confirmed!</h3><p>Order ID: <b>'+o.id+'</b><br>'+esc(o.product)+' x '+o.qty+' \u2022 '+rupee(o.total)+'</p>'+
    '<p><b>'+ssDate(o.eta)+'</b> tak pahunch jayega</p>'+(o.pay==="upi"?'<p class="rt">Aapka payment check karke confirm kiya jayega.</p>':'')+
    '<a class="btn" href="#orders" data-x>My Orders me track karein</a>'+
    '<a class="btn ghost" target="_blank" rel="noopener" href="'+X.waLink(msg)+'">WhatsApp par bhi batayein</a></div>');
  if(navigator.vibrate)try{navigator.vibrate(80)}catch(e){}
}

/* ---- My Orders ---- */
function timeline(o){
  return '<ol class="tline">'+STEPS.map(function(s,i){
    var done=i<=o.status;
    return '<li class="'+(done?"done ":"")+(i<o.status?"line ":"")+(i===o.status&&i<3?"now":"")+'"><b>'+s+'</b><small>'+(done?ssTime(o.times[i]):"Abhi baaki")+'</small></li>';
  }).join("")+'</ol>';
}
function orderCard(o){
  var days=Math.ceil((o.eta-Date.now())/864e5);
  var eta=o.status===3?"Deliver ho gaya, "+ssDate(o.times[3]):o.status===2?"Aapke paas pahunch gaya hai, jald milega":days>0?"Lagbhag "+days+" din me pahunchega ("+ssDate(o.eta)+" tak)":"Thodi der ho rahi hai, jald pahunchega";
  var stars="";
  if(o.status===3){
    stars='<p style="margin-top:14px"><b>'+(o.stars?"Aapki rating":"Product kaisa laga? Rating dein")+'</b></p><div class="stars">';
    for(var i=1;i<=5;i++)stars+='<button type="button" class="'+(i<=o.stars?"on":"")+'" data-rate="'+o.id+'" data-stars="'+i+'" aria-label="'+i+' star">\u2605</button>';
    stars+='</div>';
  }
  return '<article class="ocard"><h3>'+esc(o.product)+'</h3><p class="meta">'+esc(o.brand)+' \u2022 Qty '+o.qty+' \u2022 '+rupee(o.total)+' \u2022 '+(o.pay==="upi"?(o.paid?"UPI (mil gaya)":"UPI (check ho raha hai)"):"Cash on Delivery")+'<br>Order ID: <b>'+o.id+'</b></p><div class="eta">'+eta+'</div>'+timeline(o)+stars+'</article>';
}
var lastHtml="";
async function loadOrders(){
  var box=$("#ordList"),list=myList();
  if(!list.length){box.innerHTML=lastHtml='<p class="rt">Is phone par abhi koi order nahi hai.</p>';return}
  var r=await ssApi({action:"mine",list:list});
  var html=!r.orders?'<p class="err">'+esc(r.error||"Order load nahi ho paye")+'</p>':r.orders.length?r.orders.map(orderCard).join(""):'<p class="rt">Koi order nahi mila.</p>';
  if(html!==lastHtml){box.innerHTML=html;lastHtml=html}
}
async function loadRatings(){
  var r=await ssApi({action:"ratings"});
  if(r.ratings){X.ratings=r.ratings;X.rerender()}
}
function onRoute(){
  clearInterval(timer);
  if(location.hash==="#orders"){loadOrders();timer=setInterval(function(){if(!document.hidden)loadOrders()},30000)}
  if(location.hash==="#cosmetics")loadRatings();
}
window.addEventListener("hashchange",onRoute);
window.addEventListener("storage",function(){if(SS_DEMO&&location.hash==="#orders")loadOrders()});

document.addEventListener("click",async function(e){
  var t=e.target.closest("[data-pid],[data-x],[data-ph],[data-checkout],[data-rate]");
  if(e.target===ov){close();return}
  if(!t)return;
  if(t.dataset.pid)detail(t.dataset.pid);
  else if(t.hasAttribute("data-x"))close();
  else if(t.dataset.ph){var g=$("#pgal",ov);g.scrollTo({left:g.clientWidth*+t.dataset.ph,behavior:"smooth"})}
  else if(t.hasAttribute("data-checkout"))checkout();
  else if(t.dataset.rate){
    var x=myList().filter(function(v){return v.id===t.dataset.rate})[0];if(!x)return;
    var r=await ssApi({action:"rate",id:x.id,token:x.token,stars:+t.dataset.stars});
    if(r.order){loadOrders();loadRatings()}
  }
});
$("#trackForm").addEventListener("submit",async function(e){
  e.preventDefault();
  var r=await ssApi({action:"track",id:this.oid.value,phone:this.phone.value});
  if(r.order){remember(r.order.id,r.token);this.reset();$("#trackErr").textContent="";loadOrders()}
  else $("#trackErr").textContent=r.error||"Order nahi mila";
});
if(SS_DEMO){var d=document.createElement("div");d.className="demo";d.innerHTML='DEMO MODE: ye order asli nahi hai, sirf isi phone me save hota hai. <a href="delivery.html?demo=1" target="_blank">Delivery panel kholein (PIN 1234)</a>';document.body.insertBefore(d,document.body.firstChild)}
onRoute();loadRatings();
})();
