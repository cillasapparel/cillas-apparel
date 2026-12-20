(function(){
const $=id=>document.getElementById(id);
let products=Array.isArray(window.CILLAS_CATALOG)?structuredClone(window.CILLAS_CATALOG):[];
let editing=-1;
let videoData="";
let videoPending=false;
function clearVideo(){
 videoData="";videoPending=false;$("video").value="";
 $("videoStatus").textContent="Choose an MP4 or WebM up to 5 MB.";
}
$("clearVideo").onclick=clearVideo;
$("video").onchange=async()=>{
 const file=$("video").files[0];if(!file)return;
 if(file.size>5*1024*1024){clearVideo();$("videoStatus").textContent="Video must be 5 MB or smaller.";return}
 videoPending=true;
 try{
  const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});
  videoData=data;$("videoStatus").textContent="Video selected: "+file.name;
 }catch(e){clearVideo();$("videoStatus").textContent="Could not read this video."}finally{videoPending=false}
};
const message=t=>$("message").textContent=t;
["S","M","L","XL","2XL","3XL","One size"].forEach(s=>{
 const label=document.createElement("label"), box=document.createElement("input");
 box.type="checkbox";box.value=s;label.append(box," "+s);$("sizes").append(label);
});
function variant(data={}){
 const row=document.createElement("div");row.className="variant";
 const label=document.createElement("label");label.textContent="Colour name";
 const name=document.createElement("input");name.required=true;name.value=data.color||"";label.append(name);
 const photoLabel=document.createElement("label");photoLabel.textContent="Choose photo from gallery";
 const file=document.createElement("input");file.type="file";file.accept="image/*";photoLabel.append(file);
 const preview=document.createElement("img");preview.hidden=!data.image;if(data.image)preview.src=data.image;
 row.dataset.image=data.image||"";
 const remove=document.createElement("button");remove.type="button";remove.className="secondary";remove.textContent="Remove colour";remove.onclick=()=>{if($("variants").children.length>1)row.remove()};
 const camera=document.createElement("input");camera.type="file";camera.accept="image/*";camera.setAttribute("capture","environment");camera.hidden=true;
 const takePhoto=document.createElement("button");takePhoto.type="button";takePhoto.className="secondary";takePhoto.textContent="Take photo";takePhoto.onclick=()=>camera.click();
 async function preparePhoto(input){if(!input.files[0])return;row.dataset.pending="1";try{
 const bitmap=await createImageBitmap(input.files[0]);
 const scale=Math.min(1,1000/Math.max(bitmap.width,bitmap.height));
 const canvas=document.createElement("canvas");canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
 canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
 row.dataset.image=canvas.toDataURL("image/jpeg",0.82);preview.src=row.dataset.image;preview.hidden=false;
 }catch(e){message("Could not read this photo. Choose another image.");input.value="";}finally{delete row.dataset.pending}}
 file.onchange=()=>preparePhoto(file);camera.onchange=()=>preparePhoto(camera);
 row.append(label,photoLabel,camera,takePhoto,preview,remove);$("variants").append(row);
}
function reset(){
 editing=-1;$("editor").reset();clearVideo();$("variants").replaceChildren();variant();$("formTitle").textContent="Add product";
}
function render(){
 const list=$("list");list.replaceChildren();
 if(!products.length){list.textContent="No prepared products yet.";return}
 products.forEach((p,i)=>{
 const item=document.createElement("article"),img=document.createElement("img"),title=document.createElement("h3"),detail=document.createElement("p");
 img.src=p.variants[0].image;title.textContent=p.name;detail.textContent="UGX "+Number(p.price).toLocaleString()+" · "+p.variants.map(v=>v.color).join(", ");
 const edit=document.createElement("button");edit.textContent="Edit";edit.onclick=()=>{
 reset();editing=i;$("formTitle").textContent="Edit product";$("name").value=p.name;$("price").value=p.price;$("description").value=p.description||"";$("category").value=p.category||"other";
 videoData=p.video||"";if(videoData)$("videoStatus").textContent="Existing video retained.";
 document.querySelectorAll("#sizes input").forEach(b=>b.checked=p.sizes.includes(b.value));
 $("variants").replaceChildren();p.variants.forEach(variant);$("formTitle").scrollIntoView();
 };
 const del=document.createElement("button");del.className="secondary";del.textContent="Remove";del.onclick=()=>{if(confirm("Remove this prepared product?")){products.splice(i,1);reset();render()}};
 item.append(img,title,detail,edit,del);list.append(item);
 });
}
$("addVariant").onclick=()=>variant();$("cancel").onclick=reset;
$("editor").onsubmit=e=>{
 e.preventDefault();
 if(videoPending){$("videoStatus").textContent="Please wait for the video to finish loading.";return}
 const rows=[...$("variants").children];
 if(rows.some(r=>r.dataset.pending)){message("Please wait for photo preparation.");return}
 const variants=rows.map(r=>({color:r.querySelector("input").value.trim(),image:r.dataset.image}));
 if(variants.some(v=>!v.color||!v.image)){message("Each colour needs a name and photo.");$("message").scrollIntoView();return}
 if(new Set(variants.map(v=>v.color.toLowerCase())).size!==variants.length){message("Use a different name for each colour.");return}
 const p={name:$("name").value.trim(),price:Number($("price").value),description:$("description").value,category:$("category").value,sizes:[...document.querySelectorAll("#sizes input:checked")].map(b=>b.value),variants,video:videoData};
 if(!p.name)return;
 if(editing<0)products.push(p);else products[editing]=p;
 reset();render();message("Product prepared. Download the catalog when ready.");
};
$("export").onclick=()=>{
 const blob=new Blob(["window.CILLAS_CATALOG = "+JSON.stringify(products)+";\n"],{type:"text/javascript"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="catalog.js";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$("importButton").onclick=()=>$("importFile").click();
$("importFile").onchange=async()=>{
 try{const raw=await $("importFile").files[0].text();const match=raw.trim().replace(/^\uFEFF/,"").match(/^window\.CILLAS_CATALOG\s*=\s*([\s\S]*);\s*$/);
 const data=JSON.parse(match[1]);
 if(!Array.isArray(data)||!data.every(p=>typeof p.name==="string"&&Number.isFinite(p.price)&&Array.isArray(p.sizes)&&Array.isArray(p.variants)&&p.variants.length&&p.variants.every(v=>typeof v.color==="string"&&typeof v.image==="string")))throw Error();
 if(products.length&&!confirm("Replace prepared products with this catalog?"))return;
 products=data;reset();render();message("Catalog loaded.");
 }catch(e){message("Could not load that catalog file.");}finally{$("importFile").value=""}
};
reset();render();
})();

