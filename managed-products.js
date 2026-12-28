(async function () {
  const SUPABASE_URL = "https://vsktpzpahxnxjhfglktj.supabase.co";
  const SUPABASE_KEY = "sb_publishable_5J66PSmWrUC-dBxhyUS2AA_VlD7KTaT";

  try {
    const { createClient } = await import(
      "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm"
    );

    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

    const { data: products, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error) throw error;
    if (!products || !products.length) return;

    const oldSection = document.getElementById("managed-products");
    if (oldSection) oldSection.remove();

    const section = document.createElement("section");
    section.id = "managed-products";
    section.innerHTML =
      '<h2>New arrivals</h2><div class="product-slider"></div>';

    const slider = section.querySelector(".product-slider");

    products.forEach(p => {
      const card = document.createElement("div");
      card.className = "product-card";
      card.dataset.category = p.category || "other";
      card.dataset.name = p.name.toLowerCase();

      const img = document.createElement("img");
      img.src = p.image_url;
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
      price.textContent =
        "UGX " + Number(p.price).toLocaleString("en-UG");

      info.append(title, description, price);

      const colours = document.createElement("select");
      colours.className = "color-select";
      colours.add(new Option("Choose Colour", ""));

      (p.colours || []).forEach(c => {
        const colour = typeof c === "string" ? c : c.name;
        if (colour) colours.add(new Option(colour, colour));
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
        if (sizes.options.length > 1 && !sizes.value) {
          alert("Please choose a size.");
          return;
        }

        addToBag(
          button,
          p.name,
          p.price,
          sizes.options.length > 1,
          colours.value
        );
      });

      if (colours.options.length > 1) info.append(colours);
      if (sizes.options.length > 1) info.append(sizes);

      info.append(button);
      card.append(info);
      slider.append(card);
    });

    const anchor = document.querySelector(".slider-container");

    if (anchor) anchor.before(section);
    else document.body.append(section);

  } catch (error) {
    console.error("Cillas products error:", error);
  }
})();
