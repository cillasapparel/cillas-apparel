(function(){
 const overrides=window.CILLAS_IMAGE_OVERRIDES||{};
 document.querySelectorAll(".product-card[data-name]").forEach(card=>{
  const key=card.dataset.name;
  if(!Object.prototype.hasOwnProperty.call(overrides,key))return;
  const image=overrides[key];
  if(image===null){card.remove();return}
  const img=card.querySelector("img");
  if(img && typeof image==="string"){img.removeAttribute("srcset");img.src=image}
 });
})();
