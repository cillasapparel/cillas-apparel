(async function () {
  const URL = "https://vsktpzpahxnxjhfglktj.supabase.co";
  const KEY = "sb_publishable_5J66PSmWrUC-dBxhyUS2AA_VlD7KTaT";

  try {
    const { createClient } = await import(
      "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm"
    );

    const db = createClient(URL, KEY);

    const { data, error } = await db
      .from("products")
      .select("*")
      .eq("is_published", true);

    if (error) throw error;

    const slider = document.getElementById("productSlider");
    if (!slider) return;

    data.forEach(p => {
      if (slider.querySelector(`[data-managed-id="${p.id}"]`)) return;

      const card = document.createElement("div");
      card.className = "product-card";
      card.dataset.managedId = p.id;
      card.dataset.category = String(p.category || "other").toLowerCase();
      card.dataset.name = String(p.name || "").toLowerCase();

      const img = document.createElement("img");
      img.src = p.image_url;
      img.alt = p.name;
      card.appendChild(img);

      const info = document.createElement("div");
      info.className = "product-info";

      const title = document.createElement("h3");
      title.textContent = p.name;

      const price = document.createElement("div");
      price.className = "price";
      price.dataset.price = p.price;
      price.textContent =
        "UGX " + Number(p.price).toLocaleString("en-UG");

      info.append(title, price);

      const colours = document.createElement("select");
      colours.className = "color-select";
      colours.add(new Option("Choose Colour", ""));

      (p.colours || []).forEach(c => {
        const name = typeof c === "string" ? c : c.name;
        if (name) colours.add(new Option(name, name));
      });

      const sizes = document.createElement("select");
      sizes.className = "size-select";
      sizes.add(new Option("Choose Size", ""));

      (p.sizes || []).forEach(s => {
        sizes.add(new Option(s, s));
      });

      const button = document.createElement("button");
      button.className = "order-button";
      button.textContent = "ADD TO BAG";

      button.addEventListener("click", () => {
        addToBag(
          button,
          p.name,
          Number(p.price),
          (p.sizes || []).length > 0,
          colours.value
        );
      });

      if (colours.options.length > 1) info.append(colours);
      if (sizes.options.length > 1) info.append(sizes);

      info.append(button);
      card.append(info);
      slider.append(card);
    });

  } catch (error) {
    console.error("Cillas Supabase error:", error);
  }
})();
