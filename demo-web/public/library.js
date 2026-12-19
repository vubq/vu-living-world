import {status} from "./releases.js?v=30";
import {studio} from "./studio.js?v=35";
import {icon} from "./icons.js?v=30";

const $=id=>document.getElementById(id);
const groups={"Tất cả mẫu":"grid","Nhân vật":"person","Rồng":"dragon","Thiên nhiên":"tree",
  "Công trình":"tower","Hàng hải":"ship","Đạo cụ":"props","Vật phẩm":"blade","Hiệu ứng":"spark"};
const fold=text=>text.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replaceAll("đ","d");
const button=(text,fn)=>{
  const b=document.createElement("button");
  b.type="button";b.textContent=text;b.onclick=fn;return b;
};
function pressed(el,value){
  el.setAttribute("aria-pressed",value);
}
function choices(id,label,items,current,onPick){
  const host=$(id);
  host.replaceChildren();
  if(!items.length||id==="variants"&&items.length===1)return;
  const h=document.createElement("h3");
  h.textContent=label;host.append(h);
  for(const [key,title] of items){
    const b=button(title,()=>onPick(key));pressed(b,key===current);host.append(b);
  }
}

export async function mount(pixelPresets,timePresets){
  const res=await fetch("./files/asset-manifest.json",{cache:"no-store"});
  if(!res.ok)throw Error("Không đọc được danh mục");
  const {assets}=await res.json();
  const part=$("part"),light=$("light"),level=$("level");
  light.add(new Option("Mặc định","0.34"));
  for(const p of timePresets)if(!p.auto)light.add(new Option(p.label,p.t));
  level.onchange=()=>select(item,false);
  const view=studio($("model"));
  part.onchange=()=>view.isolate(part.value);
  light.onchange=()=>view.light(Number(light.value));
  $("mapAngle").onclick=()=>{
    if($("spin").ariaPressed==="true")$("spin").click();
    view.mapAngle();
  };
  const pixelKey="vlw.library.pixel";
  const picker=$("modelPixelPills");
  let pixel;
  function setPixels(px){
    pixel=pixelPresets.find(p=>p.px===px) ?? pixelPresets.find(p=>p.px===1);
    view.setPixelScale(pixel.px);
    for(const b of picker.children)pressed(b,b.value===String(pixel.px));
    try{localStorage.setItem(pixelKey,String(pixel.px));}catch{/* Dùng trong phiên nếu bị chặn lưu. */}
  }
  for(const {px,label} of pixelPresets){
    const b=button(px ? px+"×" : label,()=>setPixels(px));
    b.value=px;
    b.title=px ? label : "Tự động · 2×, chuyển sang 1× khi phóng từ 1,8×";
    b.setAttribute("aria-label",label);
    picker.append(b);
  }
  let initial=1;
  try{initial=Number(localStorage.getItem(pixelKey) ?? 1);}catch{/* Giữ độ nét gốc. */}
  setPixels(initial);
  let item,variant,action,group="Tất cả mẫu",filter="",detail="";
  const filters={"Mẫu thử riêng":a=>status(a)==="draft","Trên map demo":a=>status(a)!=="draft"};
  function showStatus(a){
    const state=status(a),preview=a.previewVariants?.includes(variant);
    $("state").textContent=preview?"Biến thể xem thử":{draft:"Mẫu thử riêng",standard:"Trên map demo",local:"Đang thử trên demo"}[state];
    $("state").dataset.state=preview?"draft":state;
  }
  function select(a,reset=true){
    if(reset){
      variant=Object.keys(a.variants)[0];action=a.actions[0];
    }
    item=a;
    const prev=part.value;
    $("levelField").hidden=a.model!=="chr001";
    if(reset)level.value="full";
    const names=view.select(a,variant,action,reset,level.value);
    part.replaceChildren(new Option("Toàn bộ",""),...names.map(n=>new Option(n,n)));
    $("partField").hidden=names.length<2;
    if(!reset&&names.includes(prev)){part.value=prev;part.onchange();}
    showStatus(a);
    $("code").textContent=a.code.toUpperCase()+" · "+a.version;

    $("title").textContent=a.title;
    $("category").textContent=a.group+"  /  "+a.subgroup;
    $("description").textContent=a.description;
    $("model").setAttribute("aria-label",a.title+". Kéo để xoay, cuộn để thu phóng.");
    $("play").hidden=!view.animated;
    choices("variants",a.group==="Thiên nhiên"?"Mùa":"Biến thể",Object.entries(a.variants),variant,k=>{variant=k;select(a,false);});
    choices("actions","Chuyển động",a.actions.map(k=>[k,k]),action,k=>{action=k;select(a,false);});
    for(const card of $("grid").children)pressed(card,card.dataset.code===a.code);
  }
  function choose(a){
    if(!a)return;
    if(a!==item)select(a);
    history.replaceState(null,"","#asset/"+a.code);
    $("libraryLink").dataset.code=a.code;
    window.scrollTo(0,0);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting||!target.isConnected)continue;
      observer.unobserve(target);
      view.thumbnail(assets.find(a=>a.code===target.dataset.code),target);
    }
    view.refresh();
  },{rootMargin:"100px"});
  function draw(focusResult=false){
    observer.disconnect();
    const q=fold($("search").value.trim());
    const shown=assets.filter(a=>(group==="Tất cả mẫu"||group===a.group)&&(!filter||filters[filter](a))&&
      fold([a.title,a.code,a.slug,a.group,a.subgroup,...Object.values(a.variants)].join(" ")).includes(q));
    const sub=$("subgroup"),types=[...new Set(shown.map(a=>a.subgroup))];
    if(!types.includes(detail))detail="";
    sub.replaceChildren(new Option("Tất cả loại",""),...types.map(t=>new Option(t,t)));
    sub.value=detail;
    const result=shown.filter(a=>!detail||a.subgroup===detail);
    if(focusResult && result.length && !result.includes(item))choose(result[0]);
    $("groupTitle").textContent=filter||group;
    $("total").textContent=result.length;
    $("empty").hidden=result.length>0;
    $("grid").replaceChildren();
    for(const a of result){
      const tile=button("",()=>choose(a));
      tile.dataset.code=a.code;
      tile.className="card";pressed(tile,item?.code===a.code);
      const thumb=document.createElement("canvas");
      thumb.width=204;thumb.height=136;thumb.dataset.code=a.code;
      const name=document.createElement("strong"),label=document.createElement("small");
      name.textContent=a.title;label.textContent=a.code.toUpperCase();
      tile.append(thumb,name,label);
      if(status(a)!=="standard"){
        const tag=document.createElement("i");
        tag.textContent=status(a)==="local"?"Trên demo":"Thử";
        tile.append(tag);
      }
      $("grid").append(tile);observer.observe(thumb);
    }
    for(const b of $("groups").children)pressed(b,b.dataset.key===group);
    for(const b of $("filters").children){
      pressed(b,filter===b.dataset.key);
      b.lastChild.textContent=assets.filter(filters[b.dataset.key]).length;
    }
  }
  function nav(host,key,symbol,n,fn){
    const b=button(key,fn);b.title=key;b.setAttribute("aria-label",key);b.dataset.key=key;
    b.insertAdjacentHTML("afterbegin",icon(symbol));
    const count=document.createElement("small");
    count.textContent=n;b.append(count);$(host).append(b);
  }
  for(const [key,symbol] of Object.entries(groups)){
    nav("groups",key,symbol,assets.filter(a=>key==="Tất cả mẫu"||a.group===key).length,()=>{
      group=key;detail="";filter="";$("search").value="";draw(true);
    });
  }
  for(const key of Object.keys(filters)){
    nav("filters",key,key==="Trên map demo"?"map":"spark",0,()=>{
      group="Tất cả mẫu";detail="";filter=filter===key?"":key;$("search").value="";draw(true);
    });
  }
  $("subgroup").onchange=e=>{detail=e.target.value;draw(true);};
  $("search").oninput=()=>{detail="";draw(true);};
  $("clear").onclick=()=>$("groups").firstChild.click();
  $("spin").onclick=()=>pressed($("spin"),view.spin());
  $("reset").onclick=()=>{if($("spin").ariaPressed==="true")$("spin").click();view.reset();};
  $("minus").onclick=()=>view.zoom(.8);
  $("plus").onclick=()=>view.zoom(1.25);
  $("background").onclick=()=>$("stage").classList.toggle("light");
  $("expand").onclick=()=>pressed($("expand"),$("stage").classList.toggle("expanded"));
  function playback(){
    const b=$("play");
    b.title=view.playing?"Tạm dừng":"Tiếp tục";
    b.setAttribute("aria-label",b.title);
    b.innerHTML=icon(view.playing?"pause":"play");
  }
  $("play").onclick=()=>{view.play();playback();};
  playback();
  window.addEventListener("keydown",e=>{
    if($("library").hidden||e.target.matches("input,select"))return;
    if(e.key==="/"&&!e.ctrlKey){e.preventDefault();$("search").focus();}
    if(e.key==="Escape"&&$("stage").classList.contains("expanded"))$("expand").click();
  });
  return {open(hash){
    const a=assets.find(x=>hash==="#asset/"+x.code)||item||assets[0];
    if(item!==a)select(a);else showStatus(a);
    $("libraryLink").dataset.code=a.code;
    draw();
  }};
}
