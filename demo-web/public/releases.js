// Danh sách bổ sung dùng chung cho map demo. Bản game chỉ đọc assets/game/catalog.json.
export const published = new Set([
  // Danh sách bổ sung hiện trống.
]);
const key="vlw.demo.approved";
export const token=a=>a.code+"@"+a.version+"/"+a.model;

function local(){
  try{
    const entries=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(entries))return new Set(entries.filter(x=>typeof x==="string"));
  }catch{/* Không đọc được thì chỉ dùng bản đã phát hành. */}
  return new Set();
}

export function status(a){
  if(!a.prototype||published.has(token(a)))return "standard";
  return local().has(token(a))?"local":"draft";
}

export function approve(a,enabled){
  if(!a.prototype||published.has(token(a)))throw Error("Phiên bản cố định");
  const items=local();
  if(enabled)items.add(token(a));
  else items.delete(token(a));
  localStorage.setItem(key,JSON.stringify([...items]));
}

export async function loadExtras(){
  if(!published.size&&!local().size)return [];
  const res=await fetch("./files/asset-manifest.json",{cache:"no-store"});
  if(!res.ok)throw Error("Không đọc được danh mục");
  const {assets}=await res.json();
  return assets.filter(a=>a.prototype===true&&a.source===a.folder+"/model.js"&&status(a)!=="draft");
}
