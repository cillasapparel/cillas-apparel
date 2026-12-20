(function(){
 const root=document.getElementById("existingEditor");
 const products=window.CILLAS_EXISTING||[];
 const changes={...(window.CILLAS_IMAGE_OVERRIDES||{})};
 const select=document.getElementById("existingSelect"),preview=document.getElementById("existingPreview"),status=document.getElementById("existingStatus");
 products.forEach((p,i)=>select.add(new Option(p.name||p.key,String(i))));
 const current=()=>products[Number(select.value)];
 const grid=document.createElement("div");
 grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:8px;margin:12px 0";
 select.before(grid);
 const tiles=products.map((p,i)=>{
  const button=document.createElement("button");button.type="button";button.className="secondary";
  button.style.cssText="margin:0;padding:6px;text-align:left;font-size:13px;overflow-wrap:anywhere";
  const img=document.createElement("img");img.loading="lazy";img.alt="";img.style.cssText="width:100%;height:90px;object-fit:cover";
  const label=document.createElement("span");label.textContent=p.name||p.key;
  button.append(img,label);button.onclick=()=>{select.value=String(i);show()};
  grid.append(button);return {button,img};
 });
 function show(){
  const p=current();if(!p)return;
  const image=Object.prototype.hasOwnProperty.call(changes,p.key)?changes[p.key]:p.image;
  preview.hidden=!image;if(image)preview.src=image;
  status.textContent=image?"Photo shown in shop preview.":"Product marked for removal from the shop.";
  tiles.forEach(({button,img},i)=>{
   const item=products[i];
   const source=Object.prototype.hasOwnProperty.call(changes,item.key)?changes[item.key]:item.image;
   img.hidden=!source;if(source)img.src=source;
   button.setAttribute("aria-pressed",String(item===p));
   button.style.outline=item===p?"2px solid #222":"";
  });
 }
 select.onchange=show;
 document.getElementById("removeExisting").onclick=()=>{
  const p=current();if(p && confirm("Remove this product card from the shop preview?")){changes[p.key]=null;show()}
 };
 document.getElementById("restoreExisting").onclick=()=>{const p=current();if(p){delete changes[p.key];show()}};
 document.getElementById("replaceExisting").onchange=async function(){
  const p=current(),file=this.files[0];if(!p||!file)return;
  try{
   const bitmap=await createImageBitmap(file),scale=Math.min(1,1000/Math.max(bitmap.width,bitmap.height));
   const canvas=document.createElement("canvas");canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
   canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
   changes[p.key]=canvas.toDataURL("image/jpeg",0.82);show();
  }catch(e){status.textContent="Could not read that photo. Try another."}
  this.value="";
 };
 document.getElementById("exportImages").onclick=()=>{
  const blob=new Blob(["window.CILLAS_IMAGE_OVERRIDES = "+JSON.stringify(changes)+";\n"],{type:"text/javascript"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="image-overrides.js";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 show();
})();
