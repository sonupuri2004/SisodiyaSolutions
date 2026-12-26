/* Sisodiya Solutions ka product catalog. Website aur order server dono yahi file padhte hain.
   Item: [naam, type, price, naya(1/0), {imgs:["photos/a.jpg","photos/b.jpg"], desc:"..."}]  (aakhri hissa optional) */
(function(){
/* Cosmetics: yahan apne asli brands, products aur price likhein. Ye abhi NAMOONE hain.
   Item: [naam, type, price, naya(1/0)] */
var types={face:"Face wash",skin:"Cream aur serum",lip:"Lip",base:"Foundation",eye:"Eye makeup",nail:"Nail polish",hair:"Hair care",scent:"Perfume"};
var syn={face:"facewash cleanser sabun chehra",skin:"cream serum sunscreen lotion moisturizer skincare",lip:"lipstick balm hoth lali",base:"foundation makeup",eye:"kajal eyeliner surma eyeshadow aankh",nail:"nailpolish paint nakhun",hair:"shampoo baal",scent:"perfume itra attar deo khushbu"};
var brands=[
 {id:"derma",name:"Derma Care",c:["#CDE8F0","#EAF6FA","#1F6F8B"],items:[["Derma Face Wash","face",299,1],["Derma Sunscreen Gel","skin",449,1],["Derma Night Cream","skin",599,0],["Derma Anti Dandruff Shampoo","hair",349,0]]},
 {id:"aurelle",name:"Aurelle Paris",c:["#F8D0D8","#FCEBED","#B03A5B"],items:[["Velvet Matte Lipstick","lip",549,0],["Silk Skin Foundation","base",899,0],["Intense Kajal","eye",249,0],["Rose Water Face Mist","skin",329,1]]},
 {id:"velvet",name:"Velvet Rose",c:["#EBC6E8","#F8E6F6","#8E3A8A"],items:[["Creme Lip Colour","lip",399,0],["Gel Shine Nail Polish","nail",199,0],["Liquid Eyeliner","eye",299,1],["Bridal Glow Foundation","base",1199,0]]},
 {id:"noor",name:"Noor Botanics",c:["#CFE8C8","#EEF7E9","#3E7D4A"],items:[["Aloe Face Wash","face",225,0],["Vitamin C Serum","skin",699,1],["Neem Face Wash","face",199,0],["Tinted Lip Balm","lip",175,0]]},
 {id:"lumiere",name:"Lumiere",c:["#FBE3B6","#FDF3DC","#B7791F"],items:[["Eau de Parfum","scent",1499,0],["Body Mist","scent",449,1],["Pocket Perfume","scent",199,0],["Roll-on Attar","scent",249,0]]},
 {id:"zenara",name:"Zenara Pro",c:["#C9D7F2","#E9EFFB","#2F4F9D"],items:[["Studio Foundation","base",1299,0],["Eyeshadow Palette","eye",999,1],["Makeup Setting Spray","skin",649,0],["Matte Lip Kit","lip",849,0]]}
];
globalThis.SS_CATALOG={
  upi:"sonu001@fam",            /* apni UPI ID likhein, jaise "name@okaxis". Khaali ho to sirf Cash on Delivery */
  deliveryDays:5,    /* kitne din me delivery */
  types:types, syn:syn, brands:brands
};
})();
