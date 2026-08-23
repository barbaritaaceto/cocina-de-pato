const ADMIN_PASSWORD = "pato2026";
const PRODUCTS_KEY = "cocinaDePato.products";
const PRODUCTS_TERMS_MIGRATION_KEY = "cocinaDePato.products.pricePreorderMigration.v1";
const CONFIG_KEY = "cocinaDePato.config";
const LEGACY_WHATSAPP_NUMBER = "5491112345678";
const LEGACY_WHATSAPP_NUMBER_WITHOUT_PLUS = "5491169098905";
const LEGACY_DELIVERY_TEXT = "Retiro y envíos a coordinar";

const DEFAULT_CONFIG = {
  whatsappNumber: "+5491169098905",
  instagramUrl: "https://instagram.com/cocina.de.pato",
  hours: "Pedidos con 48 h de anticipación",
  delivery: "Solo envíos",
  payments: "Efectivo y transferencia",
};

const IMAGE_UPGRADES = {
  "assets/pan-molde.jpeg": "assets/store-pan-molde.jpeg",
  "assets/budin-marmolado.jpeg": "assets/store-budin-marmolado.jpeg",
  "assets/alfajores.jpeg": "assets/store-alfajores.jpeg",
  "assets/budines.jpeg": "assets/store-budines.jpeg",
  "assets/chipacitos.jpeg": "assets/store-chipacitos.jpeg",
  "assets/combo.jpeg": "assets/store-combo.jpeg",
  "assets/palmeritas.jpeg": "assets/store-palmeritas.jpeg",
  "assets/lemon-pie.jpeg": "assets/store-lemon-pie.jpeg",
};

const STATUS_LABELS = {
  available: "A pedido",
  preorder: "A pedido",
  unavailable: "Sin stock",
};

const starterProducts = [
  {
    id: createId(),
    title: "Pan de molde artesanal",
    price: 0,
    category: "Panificados",
    description: "Pan casero dorado, esponjoso y con semillas.",
    image: "assets/store-pan-molde.jpeg",
    availability: "preorder",
    published: true,
    featured: false,
    sortOrder: 1,
    showLogo: true,
    showFrame: true,
  },
  {
    id: createId(),
    title: "Budín marmolado",
    price: 0,
    category: "Pastelería",
    description: "Budín de vainilla y chocolate, ideal para la merienda.",
    image: "assets/store-budin-marmolado.jpeg",
    availability: "preorder",
    published: true,
    featured: false,
    sortOrder: 2,
    showLogo: true,
    showFrame: true,
  },
  {
    id: createId(),
    title: "Alfajorcitos de chocolate",
    price: 0,
    category: "Pastelería",
    description: "Bocados bañados en chocolate, rellenos y bien caseros.",
    image: "assets/store-alfajores.jpeg",
    availability: "preorder",
    published: true,
    featured: false,
    sortOrder: 3,
    showLogo: true,
    showFrame: true,
  },
  {
    id: createId(),
    title: "Budines surtidos",
    price: 0,
    category: "Pastelería",
    description: "Variedades dulces para compartir o regalar.",
    image: "assets/store-budines.jpeg",
    availability: "preorder",
    published: true,
    featured: false,
    sortOrder: 4,
    showLogo: true,
    showFrame: true,
  },
  {
    id: createId(),
    title: "Budines glaseados",
    price: 0,
    category: "Pastelería",
    description: "Budines caseros con glaseado y sabores surtidos.",
    image: "assets/store-chipacitos.jpeg",
    availability: "preorder",
    published: true,
    featured: false,
    sortOrder: 5,
    showLogo: true,
    showFrame: true,
  },
  {
    id: createId(),
    title: "Chipacitos",
    price: 0,
    category: "Panificados",
    description: "Pequeños, tiernos y con mucho sabor a queso.",
    image: "assets/store-combo.jpeg",
    availability: "preorder",
    published: true,
    featured: false,
    sortOrder: 6,
    showLogo: true,
    showFrame: true,
  },
  {
    id: createId(),
    title: "Pan de leche",
    price: 0,
    category: "Panificados",
    description: "Pancitos suaves y dorados, ideales para compartir.",
    image: "assets/store-palmeritas.jpeg",
    availability: "preorder",
    published: true,
    featured: false,
    sortOrder: 7,
    showLogo: true,
    showFrame: true,
  },
  {
    id: createId(),
    title: "Lemon pie",
    price: 0,
    category: "Pastelería",
    description: "Tarta de limón con merengue tostado.",
    image: "assets/store-lemon-pie.jpeg",
    availability: "preorder",
    published: true,
    featured: true,
    sortOrder: 8,
    showLogo: true,
    showFrame: true,
  },
];

let config = loadConfig();
let products = loadProducts();
let cart = [];
let activeCategory = "Todos";
let searchTerm = "";
let previewImage = "";

const productGrid = document.querySelector("#productGrid");
const featuredProduct = document.querySelector("#featuredProduct");
const productTemplate = document.querySelector("#productTemplate");
const cartCount = document.querySelector("#cartCount");
const cartDrawer = document.querySelector("#cartDrawer");
const adminDrawer = document.querySelector("#adminDrawer");
const cartItems = document.querySelector("#cartItems");
const cartTotal = document.querySelector("#cartTotal");
const adminWorkspace = document.querySelector("#adminWorkspace");
const adminList = document.querySelector("#adminList");
const loginForm = document.querySelector("#loginForm");
const productForm = document.querySelector("#productForm");
const settingsForm = document.querySelector("#settingsForm");
const adminPreview = document.querySelector("#adminPreview");
const deliveryModeInput = document.querySelector("#deliveryMode");
const customerAddressRow = document.querySelector("#customerAddress").closest(".field-row");

function createId() {
  return typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
}

function normalizeWhatsappNumber(number) {
  return String(number || "").replace(/\D/g, "");
}

function loadConfig() {
  const savedConfig = localStorage.getItem(CONFIG_KEY);
  if (!savedConfig) {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(DEFAULT_CONFIG));
    return { ...DEFAULT_CONFIG };
  }

  try {
    const parsedConfig = { ...DEFAULT_CONFIG, ...JSON.parse(savedConfig) };
    if (
      parsedConfig.whatsappNumber === LEGACY_WHATSAPP_NUMBER ||
      parsedConfig.whatsappNumber === LEGACY_WHATSAPP_NUMBER_WITHOUT_PLUS
    ) {
      parsedConfig.whatsappNumber = DEFAULT_CONFIG.whatsappNumber;
    }
    if (parsedConfig.delivery === LEGACY_DELIVERY_TEXT) {
      parsedConfig.delivery = DEFAULT_CONFIG.delivery;
    }
    localStorage.setItem(CONFIG_KEY, JSON.stringify(parsedConfig));
    return parsedConfig;
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

function saveConfig() {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

function loadProducts() {
  const savedProducts = localStorage.getItem(PRODUCTS_KEY);
  if (!savedProducts) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(starterProducts));
    localStorage.setItem(PRODUCTS_TERMS_MIGRATION_KEY, "true");
    return starterProducts;
  }

  try {
    let migratedProducts = JSON.parse(savedProducts).map((product, index) => migrateProduct(product, index));
    if (!localStorage.getItem(PRODUCTS_TERMS_MIGRATION_KEY)) {
      migratedProducts = migratedProducts.map((product) => ({
        ...product,
        price: 0,
        availability: "preorder",
      }));
      localStorage.setItem(PRODUCTS_TERMS_MIGRATION_KEY, "true");
    }
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(migratedProducts));
    return migratedProducts;
  } catch {
    return starterProducts;
  }
}

function saveProducts() {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

function normalizeProduct(product, index = 0) {
  return {
    ...product,
    category: product.category === "Pasteleria" ? "Pastelería" : product.category,
    image: IMAGE_UPGRADES[product.image] || product.image || "assets/logo.jpeg",
    availability: product.availability || "preorder",
    published: product.published !== false,
    featured: product.featured === true,
    sortOrder: Number(product.sortOrder || index + 1),
    showLogo: product.showLogo !== false,
    showFrame: product.showFrame !== false,
  };
}

function migrateProduct(product, index) {
  const migratedProduct = normalizeProduct(product, index);

  if (product.title === "Combo degustacion") {
    return {
      ...migratedProduct,
      title: "Chipacitos",
      category: "Panificados",
      description: "Pequeños, tiernos y con mucho sabor a queso.",
    };
  }

  if (product.title === "Palmeritas saladas") {
    return {
      ...migratedProduct,
      title: "Pan de leche",
      category: "Panificados",
      description: "Pancitos suaves y dorados, ideales para compartir.",
    };
  }

  if (product.title === "Chipacitos" && product.image.includes("chipacitos")) {
    return {
      ...migratedProduct,
      title: "Budines glaseados",
      category: "Pastelería",
      description: "Budines caseros con glaseado y sabores surtidos.",
    };
  }

  return migratedProduct;
}

function publicProducts() {
  return products.map(normalizeProduct).filter((product) => product.published);
}

function sortedProducts(productList) {
  return [...productList].sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
}

function visibleProducts() {
  return sortedProducts(publicProducts()).filter((product) => {
    const matchesCategory = activeCategory === "Todos" || product.category === activeCategory;
    const text = `${product.title} ${product.description} ${product.category}`.toLowerCase();
    return matchesCategory && text.includes(searchTerm.toLowerCase());
  });
}

function formatMoney(value) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function statusLabel(product) {
  return STATUS_LABELS[normalizeProduct(product).availability] || STATUS_LABELS.available;
}

function cartQuantity(productId) {
  const item = cart.find((entry) => entry.id === productId);
  return item ? item.quantity : 0;
}

function buttonLabelForProduct(product) {
  const quantity = cartQuantity(product.id);
  if (quantity > 0) return `En pedido: ${quantity}`;
  return product.availability === "preorder" ? "Pedir" : "Agregar";
}

function updateAddButtonState(button, product) {
  const quantity = cartQuantity(product.id);
  button.textContent = buttonLabelForProduct(product);
  button.classList.toggle("in-cart", quantity > 0);
  button.setAttribute("aria-label", `${button.textContent} ${product.title}`);
}

function updateProductButtons() {
  document.querySelectorAll(".add-button[data-product-id]").forEach((button) => {
    const product = products.map(normalizeProduct).find((entry) => entry.id === button.dataset.productId);
    if (!product || product.availability === "unavailable") return;
    updateAddButtonState(button, product);
  });
}

function renderProductCard(product, options = {}) {
  const normalizedProduct = normalizeProduct(product);
  const card = productTemplate.content.firstElementChild.cloneNode(true);
  const image = card.querySelector(".product-image");
  const addButton = card.querySelector(".add-button");
  const body = card.querySelector(".product-body");

  if (normalizedProduct.showLogo) card.classList.add("has-logo");
  if (normalizedProduct.showFrame) card.classList.add("has-frame");
  if (normalizedProduct.availability === "unavailable") card.classList.add("is-unavailable");

  image.src = normalizedProduct.image;
  image.alt = normalizedProduct.title;
  card.querySelector(".category-tag").textContent = normalizedProduct.category;
  card.querySelector(".price").textContent = formatMoney(normalizedProduct.price);
  card.querySelector("h3").textContent = normalizedProduct.title;
  card.querySelector("p").textContent = normalizedProduct.description || "Producto artesanal hecho a pedido.";

  const status = document.createElement("span");
  status.className = `status-tag ${normalizedProduct.availability}`;
  status.textContent = statusLabel(normalizedProduct);
  body.insertBefore(status, body.querySelector(".product-meta"));

  if (options.preview) {
    addButton.disabled = true;
    addButton.textContent = "Vista previa";
  } else if (normalizedProduct.availability === "unavailable") {
    addButton.disabled = true;
    addButton.textContent = "Sin stock";
  } else {
    addButton.dataset.productId = normalizedProduct.id;
    updateAddButtonState(addButton, normalizedProduct);
    addButton.addEventListener("click", () => {
      const wasEmpty = cartQuantity(normalizedProduct.id) === 0;
      addToCart(normalizedProduct.id);
      if (wasEmpty) openDrawer(cartDrawer);
    });
  }

  if (options.featured) {
    card.classList.add("featured-card");
    const copy = document.createElement("div");
    copy.className = "featured-copy";
    copy.append(...Array.from(body.childNodes));
    card.append(copy);
    body.remove();
  }

  return card;
}

function renderProducts() {
  productGrid.innerHTML = "";
  const filtered = visibleProducts();

  if (filtered.length === 0) {
    productGrid.innerHTML = '<div class="empty-state">No hay productos para esta búsqueda.</div>';
    return;
  }

  filtered.forEach((product) => {
    productGrid.append(renderProductCard(product));
  });
}

function renderFeatured() {
  featuredProduct.innerHTML = "";
  const candidates = sortedProducts(publicProducts());
  const product = candidates.find((item) => item.featured) || candidates[0];

  if (!product) {
    featuredProduct.innerHTML = '<div class="empty-state">Todavía no hay producto destacado.</div>';
    return;
  }

  featuredProduct.append(renderProductCard(product, { featured: true }));
}

function addToCart(productId) {
  const product = products.map(normalizeProduct).find((entry) => entry.id === productId);
  if (!product || product.availability === "unavailable") return;

  const item = cart.find((entry) => entry.id === productId);
  if (item) {
    item.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }
  renderCart();
  updateProductButtons();
}

function updateCartItem(productId, amount) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) {
    cart = cart.filter((entry) => entry.id !== productId);
  }
  renderCart();
  updateProductButtons();
}

function removeCartItem(productId) {
  cart = cart.filter((entry) => entry.id !== productId);
  renderCart();
  updateProductButtons();
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = count;
  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.innerHTML = '<div class="empty-state">Todavía no agregaste productos.</div>';
    cartTotal.textContent = formatMoney(0);
    return;
  }

  let total = 0;
  cart.forEach((entry) => {
    const product = products.map(normalizeProduct).find((item) => item.id === entry.id);
    if (!product) return;
    total += product.price * entry.quantity;

    const item = document.createElement("article");
    item.className = "cart-item";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.title;

    const copy = document.createElement("div");
    copy.className = "cart-copy";
    const title = document.createElement("h3");
    title.textContent = product.title;
    const details = document.createElement("p");
    details.textContent = `${formatMoney(product.price)} c/u`;
    const subtotal = document.createElement("strong");
    subtotal.className = "cart-subtotal";
    subtotal.textContent = formatMoney(product.price * entry.quantity);
    copy.append(title, details);

    const controls = document.createElement("div");
    controls.className = "cart-controls";
    const quantityRow = document.createElement("div");
    quantityRow.className = "quantity-row";
    const minus = document.createElement("button");
    minus.className = "mini-button";
    minus.type = "button";
    minus.setAttribute("aria-label", `Restar ${product.title}`);
    minus.textContent = "-";
    const quantity = document.createElement("strong");
    quantity.className = "cart-quantity";
    quantity.textContent = entry.quantity;
    const plus = document.createElement("button");
    plus.className = "mini-button";
    plus.type = "button";
    plus.setAttribute("aria-label", `Sumar ${product.title}`);
    plus.textContent = "+";
    const remove = document.createElement("button");
    remove.className = "remove-cart-button";
    remove.type = "button";
    remove.textContent = "Quitar";
    minus.addEventListener("click", () => updateCartItem(product.id, -1));
    plus.addEventListener("click", () => updateCartItem(product.id, 1));
    remove.addEventListener("click", () => removeCartItem(product.id));
    quantityRow.append(minus, quantity, plus);
    controls.append(quantityRow, remove);

    copy.append(subtotal);
    item.append(image, copy, controls);
    cartItems.append(item);
  });

  cartTotal.textContent = formatMoney(total);
}

function orderDetails() {
  return {
    name: document.querySelector("#customerName").value.trim(),
    deliveryMode: document.querySelector("#deliveryMode").value,
    date: document.querySelector("#orderDate").value,
    address: document.querySelector("#customerAddress").value.trim(),
    notes: document.querySelector("#orderNotes").value.trim(),
  };
}

function buildWhatsappText() {
  const details = orderDetails();
  const lines = cart.map((entry) => {
    const product = products.map(normalizeProduct).find((item) => item.id === entry.id);
    return `- ${entry.quantity} x ${product.title} (${formatMoney(product.price)})`;
  });
  const total = cart.reduce((sum, entry) => {
    const product = products.map(normalizeProduct).find((item) => item.id === entry.id);
    return sum + product.price * entry.quantity;
  }, 0);

  const message = [
    "Hola, quiero hacer un pedido:",
    ...lines,
    "",
    `Total estimado: ${formatMoney(total)}`,
    "El envío va a cargo del cliente y será calculado una vez enviado el pedido por WhatsApp.",
    "",
    `Nombre: ${details.name}`,
    `Entrega: ${details.deliveryMode}`,
    details.date ? `Fecha: ${details.date}` : "",
    details.address ? `Dirección/zona: ${details.address}` : "",
    details.notes ? `Comentarios: ${details.notes}` : "",
  ].filter(Boolean);

  return encodeURIComponent(message.join("\n"));
}

function openDrawer(drawer) {
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
}

function closeDrawer(drawer) {
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
}

function lockAdminPanel() {
  loginForm.hidden = false;
  adminWorkspace.hidden = true;
  document.querySelector("#passwordInput").value = "";
  resetProductForm();
}

function closeAdminDrawer() {
  closeDrawer(adminDrawer);
  lockAdminPanel();
}

function productImageFromFile(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

function maxSortOrder() {
  return products.reduce((max, product) => Math.max(max, Number(product.sortOrder || 0)), 0);
}

function resetProductForm() {
  productForm.reset();
  previewImage = "";
  document.querySelector("#productId").value = "";
  document.querySelector("#priceInput").value = 0;
  document.querySelector("#availabilityInput").value = "preorder";
  document.querySelector("#orderInput").value = maxSortOrder() + 1;
  document.querySelector("#logoInput").checked = true;
  document.querySelector("#frameInput").checked = true;
  document.querySelector("#publishedInput").checked = true;
  document.querySelector("#featuredInput").checked = false;
  document.querySelector("#productStatus").textContent = "";
  renderAdminPreview();
}

function currentFormProduct() {
  const existing = products.find((product) => product.id === document.querySelector("#productId").value);
  return normalizeProduct({
    id: document.querySelector("#productId").value || "preview",
    title: document.querySelector("#titleInput").value.trim() || "Nuevo producto",
    price: Number(document.querySelector("#priceInput").value) || 0,
    category: document.querySelector("#categoryInput").value,
    description: document.querySelector("#descriptionInput").value.trim() || "Descripción del producto.",
    image: previewImage || existing?.image || "assets/logo.jpeg",
    availability: document.querySelector("#availabilityInput").value,
    sortOrder: Number(document.querySelector("#orderInput").value || maxSortOrder() + 1),
    published: document.querySelector("#publishedInput").checked,
    featured: document.querySelector("#featuredInput").checked,
    showLogo: document.querySelector("#logoInput").checked,
    showFrame: document.querySelector("#frameInput").checked,
  });
}

function renderAdminPreview() {
  if (!adminPreview) return;
  adminPreview.innerHTML = "";
  adminPreview.append(renderProductCard(currentFormProduct(), { preview: true }));
}

function renderAdminList() {
  adminList.innerHTML = "";
  sortedProducts(products.map(normalizeProduct)).forEach((product) => {
    const item = document.createElement("article");
    item.className = "admin-item";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.title;

    const copy = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = product.title;
    const details = document.createElement("p");
    const visibility = product.published ? "Publicado" : "Oculto";
    const featured = product.featured ? " · Destacado" : "";
    details.textContent = `${product.category} · ${formatMoney(product.price)} · ${statusLabel(product)} · ${visibility}${featured}`;
    copy.append(title, details);

    const actions = document.createElement("div");
    actions.className = "admin-actions";
    const edit = document.createElement("button");
    edit.className = "mini-button";
    edit.type = "button";
    edit.textContent = "Editar";
    const remove = document.createElement("button");
    remove.className = "mini-button";
    remove.type = "button";
    remove.textContent = "Borrar";
    edit.addEventListener("click", () => fillProductForm(product.id));
    remove.addEventListener("click", () => deleteProduct(product.id));
    actions.append(edit, remove);

    item.append(image, copy, actions);
    adminList.append(item);
  });
}

function fillProductForm(productId) {
  const foundProduct = products.find((item) => item.id === productId);
  if (!foundProduct) return;
  const product = normalizeProduct(foundProduct);
  previewImage = "";
  document.querySelector("#productId").value = product.id;
  document.querySelector("#titleInput").value = product.title;
  document.querySelector("#priceInput").value = product.price;
  document.querySelector("#categoryInput").value = product.category;
  document.querySelector("#descriptionInput").value = product.description;
  document.querySelector("#availabilityInput").value = product.availability;
  document.querySelector("#orderInput").value = product.sortOrder;
  document.querySelector("#logoInput").checked = product.showLogo;
  document.querySelector("#frameInput").checked = product.showFrame;
  document.querySelector("#publishedInput").checked = product.published;
  document.querySelector("#featuredInput").checked = product.featured;
  document.querySelector("#productStatus").textContent = "Editando";
  renderAdminPreview();
}

function deleteProduct(productId) {
  const confirmed = window.confirm("¿Borrar este producto del catálogo?");
  if (!confirmed) return;
  products = products.filter((product) => product.id !== productId);
  cart = cart.filter((item) => item.id !== productId);
  saveProducts();
  renderProducts();
  renderFeatured();
  renderCart();
  renderAdminList();
}

function fillSettingsForm() {
  document.querySelector("#whatsappInput").value = config.whatsappNumber;
  document.querySelector("#instagramInput").value = config.instagramUrl;
  document.querySelector("#hoursInput").value = config.hours;
  document.querySelector("#deliveryInput").value = config.delivery;
  document.querySelector("#paymentsInput").value = config.payments;
}

function renderConfig() {
  const whatsappLinkNumber = normalizeWhatsappNumber(config.whatsappNumber);
  document.querySelectorAll(".whatsapp-link").forEach((link) => {
    link.href = `https://wa.me/${whatsappLinkNumber}`;
  });
  document.querySelector("#footerHours").textContent = config.hours;
  document.querySelector("#footerDelivery").textContent = config.delivery;
  document.querySelector("#footerPayments").textContent = config.payments;
  document.querySelector("#instagramLink").href = config.instagramUrl;
  fillSettingsForm();
}

function activateAdminTab(tabName) {
  document.querySelectorAll(".admin-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.adminTab === tabName);
  });
  document.querySelectorAll(".admin-tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.adminPanel === tabName);
  });
}

function updateDeliveryFields() {
  customerAddressRow.classList.remove("is-hidden");
}

document.querySelectorAll(".category-pill").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document.querySelectorAll(".category-pill").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderProducts();
  });
});

document.querySelector("#searchInput").addEventListener("input", (event) => {
  searchTerm = event.target.value;
  renderProducts();
});

document.querySelectorAll(".admin-tab").forEach((tab) => {
  tab.addEventListener("click", () => activateAdminTab(tab.dataset.adminTab));
});

deliveryModeInput.addEventListener("change", updateDeliveryFields);

document.querySelector("#cartOpen").addEventListener("click", () => openDrawer(cartDrawer));
document.querySelector("#cartClose").addEventListener("click", () => closeDrawer(cartDrawer));
document.querySelector("#adminOpen").addEventListener("click", () => openDrawer(adminDrawer));
document.querySelector("#adminClose").addEventListener("click", closeAdminDrawer);

document.querySelectorAll(".drawer").forEach((drawer) => {
  drawer.addEventListener("click", (event) => {
    if (event.target !== drawer) return;
    if (drawer === adminDrawer) {
      closeAdminDrawer();
      return;
    }
    closeDrawer(drawer);
  });
});

document.querySelector("#sendOrder").addEventListener("click", () => {
  if (cart.length === 0) {
    window.alert("Agregá al menos un producto.");
    return;
  }

  if (!orderDetails().name) {
    window.alert("Ingresá tu nombre para enviar el pedido.");
    document.querySelector("#customerName").focus();
    return;
  }

  if (!orderDetails().address) {
    window.alert("Ingresá tu dirección o zona de entrega.");
    document.querySelector("#customerAddress").focus();
    return;
  }

  window.open(`https://wa.me/${normalizeWhatsappNumber(config.whatsappNumber)}?text=${buildWhatsappText()}`, "_blank", "noreferrer");
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const password = document.querySelector("#passwordInput").value;
  if (password !== ADMIN_PASSWORD) {
    window.alert("Clave incorrecta");
    return;
  }

  loginForm.hidden = true;
  adminWorkspace.hidden = false;
  activateAdminTab("products");
  fillSettingsForm();
  resetProductForm();
  renderAdminList();
});

settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  config = {
    whatsappNumber: document.querySelector("#whatsappInput").value.trim() || DEFAULT_CONFIG.whatsappNumber,
    instagramUrl: document.querySelector("#instagramInput").value.trim() || DEFAULT_CONFIG.instagramUrl,
    hours: document.querySelector("#hoursInput").value.trim() || DEFAULT_CONFIG.hours,
    delivery: document.querySelector("#deliveryInput").value.trim() || DEFAULT_CONFIG.delivery,
    payments: document.querySelector("#paymentsInput").value.trim() || DEFAULT_CONFIG.payments,
  };
  saveConfig();
  renderConfig();
  document.querySelector("#settingsStatus").textContent = "Guardado";
});

productForm.addEventListener("input", renderAdminPreview);
document.querySelector("#imageInput").addEventListener("change", async (event) => {
  previewImage = await productImageFromFile(event.target.files[0]);
  renderAdminPreview();
});

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = document.querySelector("#productId").value || createId();
  const existing = products.find((product) => product.id === id);
  const uploadedImage = previewImage || (await productImageFromFile(document.querySelector("#imageInput").files[0]));

  const product = {
    ...currentFormProduct(),
    id,
    image: uploadedImage || existing?.image || "assets/logo.jpeg",
  };

  if (product.featured) {
    products = products.map((item) => ({ ...item, featured: item.id === id ? true : false }));
  }

  if (existing) {
    products = products.map((item) => (item.id === id ? product : item));
  } else {
    products = [product, ...products];
  }

  saveProducts();
  resetProductForm();
  renderProducts();
  renderFeatured();
  renderAdminList();
  document.querySelector("#productStatus").textContent = "Guardado";
});

document.querySelector("#resetForm").addEventListener("click", resetProductForm);

renderConfig();
renderProducts();
renderFeatured();
renderCart();
updateDeliveryFields();
