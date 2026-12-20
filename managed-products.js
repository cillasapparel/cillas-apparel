(function () {
  const products = window.CILLAS_CATALOG || [];
  if (!products.length) return;
  const section = document.createElement("section");
  section.id = "managed-products";
  section.innerHTML = '<h2>New arrivals</h2><div class="product-slider"></div>';
  const slider = section.querySelector(".product-slider");
  for (const p of products) {
    const card = document.createElement("div");
    card.className = "product-card";
    card.dataset.category = p.category || "other";
    card.dataset.name = p.name.toLowerCase();
    const img = document.createElement("img");
    img.src = p.variants[0].image;
    img.alt = p.name;
    card.append(img);
    const info = document.createElement("div");
    info.className = "product-info";
    const title = document.createElement("h3");
    title.textContent = p.name;
    const description = document.createElement("p");
    description.textContent = p.description || "";
    const price = document.createElement("div");
    price.className = "price";
    price.textContent = "UGX " + Number(p.price).toLocaleString("en-UG");
    info.append(title, description, price);
    const colours = document.createElement("select");
    colours.className = "color-select";
    colours.setAttribute("aria-label", "Select colour");
    colours.add(new Option("Choose Colour", ""));
    p.variants.forEach(v => colours.add(new Option(v.color, v.color)));
    colours.addEventListener("change", () => {
      const v = p.variants.find(x => x.color === colours.value);
      img.src = (v || p.variants[0]).image;
    });
    const sizes = document.createElement("select");
    sizes.className = "size-select";
    sizes.setAttribute("aria-label", "Select size");
    sizes.add(new Option("Choose Size", ""));
    p.sizes.forEach(s => sizes.add(new Option(s, s)));
    const button = document.createElement("button");
    button.className = "order-button";
    button.textContent = "ADD TO BAG";
    button.addEventListener("click", () => addToBag(button, p.name, p.price, p.sizes.length > 0, colours.value));
    info.append(colours);
    if (p.sizes.length) info.append(sizes);
    info.append(button);
    if (p.video) {
      const video = document.createElement("video");
      video.controls = true;
      video.preload = "none";
      video.src = p.video;
      video.style.width = "100%";
      info.append(video);
    }
    card.append(info);
    slider.append(card);
  }
  const anchor = document.querySelector(".slider-container");
  if (anchor) anchor.before(section);
  else document.body.append(section);
})();
