?variant="standard" title="Cillas managed-products.js" id="62841"
```javascript
/* CILLAS APPAREL — Supabase products routed into the site's existing collections.
   DB category values: women, men, lounge, sneakers, accessories, other.
   No new section is created; the live site's existing containers are used.
*/
(async function () {
  const SUPABASE_URL = "https://vsktpzpahxnxjhfglktj.supabase.co";
  const SUPABASE_KEY = "sb_publishable_5J66PSmWrUC-dBxhyUS2AA_VlD7KTaT";

  const categoryAliases = {
    women: "women",
    "women's gym wear": "women",
    "womens gym wear": "women",
    men: "men",
    "men's gym wear": "men",
    "mens gym wear": "men",
    lounge: "lounge",
    "lounge wear": "lounge",
    sneakers: "sneakers",
    shoes: "sneakers",
    accessories: "accessories",
    "gym accessories": "accessories",
    other: "other"
  };

  function normalizeCategory(value) {
    const key = String(value || "").trim().toLowerCase();
    // Legacy generic "Gym Wear" is intentionally not guessed as men's or women's.
    return categoryAliases[key] || "other";
  }

  function addProductCard(product, category) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.managedId = product.id;
    card.dataset.category = category;
    card.dataset.name = String(product.name || "").toLowerCase();

    const image = document.createElement("img");
    image.src = product.image_url;
    image.alt = product.name || "Cillas product";
    image.loading = "lazy";
    card.appendChild(image);

    const info = document.createElement("div");
    info.className = "product-info";

    const title = document.createElement("h3");
    title.textContent = product.name || "";
    const description = document.createElement("p");
    description.textContent = product.description || "";
    const price = document.createElement("div");
    price.className = "price";
    price.dataset.price = String(Number(product.price || 0));
    price.textContent = "UGX " + Number(product.price || 0).toLocaleString("en-UG");
    info.append(title, description, price);

    const sizes = Array.isArray(product.sizes) ? product.sizes : [];
    const colours = Array.isArray(product.colours) ? product.colours : [];

    if (sizes.length) {
      const sizeLabel = document.createElement("label");
      sizeLabel.className = "size-label";
      sizeLabel.textContent = "Select Size";
      const sizeSelect = document.createElement("select");
      sizeSelect.className = "size-select";
      sizeSelect.add(new Option("Choose Size", ""));
      sizes.forEach(size => sizeSelect.add(new Option(String(size), String(size))));
      info.append(sizeLabel, sizeSelect);
    }

    if (colours.length) {
      const colourLabel = document.createElement("label");
      colourLabel.className = "size-label";
      colourLabel.textContent = "Select Colour";
      const colourSelect = document.createElement("select");
      colourSelect.className = "color-select";
      colourSelect.add(new Option("Choose Colour", ""));
      colours.forEach(item => {
        const colour = typeof item === "string" ? item : (item.name || item.color || item.label || "");
        if (colour) colourSelect.add(new Option(colour, colour));
      });
      info.append(colourLabel, colourSelect);
    }

    const button = document.createElement("button");
    button.className = "order-button";
    button.type = "button";
    button.textContent = Number(product.stock) <= 0 ? "OUT OF STOCK" : "ADD TO BAG";
    button.disabled = Number(product.stock) <= 0;
    button.addEventListener("click", () => {
      const sizeSelect = info.querySelector(".size-select");
      const colourSelect = info.querySelector(".color-select");
      if (sizeSelect && !sizeSelect.value) {
        alert("Please choose a size.");
        return;
      }
      if (typeof window.addToBag !== "function") {
        alert("The shopping bag is temporarily unavailable. Please refresh the page.");
        return;
      }
      window.addToBag(button, product.name, Number(product.price || 0), sizes.length > 0,
        colourSelect ? colourSelect.value : "");
    });
    info.appendChild(button);
    card.appendChild(info);
    return card;
  }

  function destinationFor(category) {
    if (category === "women") return document.querySelector("#gym-sets .set-products");
    if (category === "sneakers") return document.querySelector("#shoes .shoe-products");
    return document.getElementById("productSlider");
  }

  try {
    const { createClient } = await import(
      "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm"
    );
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

    const { data: products, error } = await supabase
      .from("products")
      .select("id,name,description,price,image_url,category,colours,sizes,stock,is_published,created_at")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    (products || []).forEach(product => {
      if (!product.name || !product.image_url) return;
      const category = normalizeCategory(product.category);
      const destination = destinationFor(category);
      if (!destination) {
        console.warn("Cillas product destination not found:", category, product.name);
        return;
      }
      if (destination.querySelector(`[data-managed-id="${CSS.escape(String(product.id))}"]`)) return;
      const card = addProductCard(product, category);
      destination.appendChild(card);
    });
  } catch (error) {
    console.error("Cillas Supabase products could not be loaded:", error);
  }
})();
```
