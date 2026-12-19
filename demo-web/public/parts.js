// Chỉ thay chỉ mục trên bản xem riêng. Giữ nguyên mesh, xương và chuyển động.
// Bộ phận ẩn dùng drawRange để hoạt ảnh vẫn có thể điều khiển visible.
export function inspectParts(root){
  const names=new Set(), meshes=[];
  function visit(node,inherited){
    const name=node.userData.part||inherited;
    if(node.isMesh){
      const geo=node.geometry;
      const ranges=geo.userData.parts;
      const index=geo.index;
      if(ranges)for(const r of ranges)names.add(r.name||name);
      else names.add(name);
      meshes.push({geo,name,ranges,original:ranges?index.array.slice():null});
    }
    for(const child of node.children)visit(child,name);
  }
  visit(root,"Thân chính");
  return {names:[...names],solo(selected){
    for(const {geo,name,ranges,original} of meshes){
      if(!ranges){
        geo.setDrawRange(0,!selected||selected===name?Infinity:0);
        continue;
      }
      let count=0;
      for(const r of ranges){
        if(selected&&(r.name||name)!==selected)continue;
        geo.index.array.set(original.subarray(r.start,r.end),count);
        count+=r.end-r.start;
      }
      geo.index.needsUpdate=true;
      geo.setDrawRange(0,count);
    }
  }};
}
