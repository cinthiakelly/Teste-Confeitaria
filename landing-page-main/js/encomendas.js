"use strict";

const cartDialog = document.querySelector("#cart-dialog");
const cartItems = document.querySelector("#cart-items");
const cartForm = document.querySelector("#cart-form");
const cartFields = cartForm.elements;
const clearCart = document.querySelector("#cart-clear");
const feedback = document.querySelector("#cart-feedback");
const storageKey = "marcia-encomendas-v1";
let feedbackTimer;
let orderSnapshot = { products: [], total: "", partial: false };
let checkoutStep = "products";

function restoreCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(saved)) return [];
    return saved.flatMap(item => {
      const product = productById.get(item?.id);
      if (!product?.variants.some(variant => variant.label === item.variant) ||
          !Number.isSafeInteger(item.quantity) || item.quantity < 1) return [];
      if (product.category !== "salgados") return item.quantity <= maxOrderQuantity(product) ? [item] : [];
      const { purchaseMode, ...savedItem } = item;
      // Só o formato antigo armazenava a quantidade em centos.
      const quantity = item.quantityUnit === "salgado" || purchaseMode === "unidade" ? item.quantity : item.quantity * 100;
      return Number.isSafeInteger(quantity) ? [{ ...savedItem, quantity, quantityUnit: "salgado" }] : [];
    });
  } catch {
    return [];
  }
}

let cart = restoreCart();

function announce(message) {
  clearTimeout(feedbackTimer);
  feedback.textContent = message;
  feedbackTimer = setTimeout(() => { feedback.textContent = ""; }, 2500);
}

function saveCart(keepRows = false) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch {
    announce("O carrinho está disponível nesta página.");
  }
  renderCart(keepRows);
}

function addItem(product, variant, customization) {
  return addItems([{ product, variant, quantity: 1, customization }], product.name + " • adicionado ao carrinho.");
}

// A lista temporária permite incluir vários salgados sem salvar um pedido pela metade.
function addItems(entries, message) {
  const next = cart.map(item => ({ ...item }));
  for (const { product, variant, quantity, customization } of entries) {
    const details = product.shape ? normalizeCake(customization) : undefined;
    if (!product.variants.some(option => option.label === variant) || (product.shape && !details) ||
        !Number.isSafeInteger(quantity) || quantity < 1) return false;
    const existing = next.find(item => item.id === product.id && item.variant === variant &&
      (!product.shape || JSON.stringify(normalizeCake(item.customization, { allowLegacy: true })) === JSON.stringify(details)));
    if ((existing?.quantity ?? 0) + quantity > maxOrderQuantity(product)) {
      announce("Limite de quantidade atingido para " + product.name + ".");
      return false;
    }
    if (existing) existing.quantity += quantity;
    else next.push({ id: product.id, variant, quantity, customization: details, quantityUnit: product.category === "salgados" ? "salgado" : undefined });
  }
  cart = next;
  announce(message);
  saveCart();
  return true;
}

function editCake(item, product, variant, customization) {
  const details = normalizeCake(customization);
  if (!product.shape || !details || !product.variants.some(option => option.label === variant)) return false;
  if (!cart.includes(item)) {
    announce("Este item foi alterado em outra página. Abra o carrinho novamente.");
    return false;
  }
  Object.assign(item, { id: product.id, variant, customization: details });
  saveCart();
  return true;
}

function renderCart(keepRows = false) {
  if (!keepRows) cartItems.replaceChildren();
  let total = 0;
  let partial = false;
  let count = 0n;
  const productsSummary = [];

  for (const [index, item] of cart.entries()) {
    const product = productById.get(item.id);
    const variant = product.variants.find(option => option.label === item.variant);
    const details = product.shape ? normalizeCake(item.customization, { allowLegacy: true }) : null;
    const cake = details ? describeCake(product.shape, variant, details) : null;
    const pending = cake?.pending ?? (product.shape ? ["Personalização do bolo"] : []);
    const snack = product.unit === "cento";
    const price = cake?.known ?? variant.price;
    const subtotal = snack ? snackSubtotal(price, item.quantity) : price === null ? null : price * item.quantity;
    const itemPartial = subtotal === null || pending.length > 0;
    const description = snack ? product.name : product.name + " · " + variantLabel(variant);
    const units = item.quantity + (item.quantity === 1 ? " unidade" : " unidades");
    const rowPrice = snack ? units + " · " : "";
    const amount = subtotal === null ? (snack ? unitSnackQuote : brl(null)) : (itemPartial ? "Subtotal conhecido: " : "") + brl(subtotal);
    const notes = cake?.rows.map(([label, value]) => label + ": " + value) ?? [];
    if (details && details.extras.length >= maxCakeFillings) notes.push("Edite este bolo para manter até dois recheios antes de enviar.");
    if (pending.length) notes.push("Valor a confirmar: " + pending.join(", ") + ".");
    if (itemPartial) notes.push("Preço final: a combinar.");

    partial ||= itemPartial;
    total += subtotal ?? 0;
    count += BigInt(item.quantity);
    if (snack) {
      const name = product.name.toLocaleLowerCase("pt-BR");
      productsSummary.push(units + " de " + name + " — " + amount + ".");
    } else {
      productsSummary.push([item.quantity + " × " + description + " — " + amount, ...notes].join("\n"));
    }
    if (keepRows) {
      cartItems.children[index].querySelector("p").textContent = rowPrice + amount;
      continue;
    }
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = '<div><strong></strong><p class="muted"></p></div><label>Qtd.<input type="number" min="1" max="999" step="1" required></label><div class="cart-row-actions"><button data-edit class="quiet" type="button">Editar bolo</button><button data-remove class="quiet" type="button">Remover</button></div>';
    row.querySelector("strong").textContent = description;
    row.querySelector("p").textContent = rowPrice + amount;
    for (const detail of notes) {
      const paragraph = document.createElement("p");
      paragraph.className = "muted";
      paragraph.textContent = detail;
      row.firstElementChild.append(paragraph);
    }
    const edit = row.querySelector("[data-edit]");
    edit.hidden = !product.shape;
    edit.setAttribute("aria-label", "Editar " + description);
    edit.addEventListener("click", () => openCake(product, item));
    const quantity = row.querySelector("input");
    quantity.value = item.quantity;
    quantity.max = String(maxOrderQuantity(product));
    if (snack) {
      quantity.type = "text";
      quantity.inputMode = "numeric";
    }
    quantity.setAttribute("aria-label", "Quantidade de " + description + (snack ? " em unidades" : ""));
    quantity.addEventListener("change", () => {
      const nextQuantity = snack ? readSnackQuantity(quantity.value) : quantity.valueAsNumber;
      if (!quantity.validity.valid || !Number.isSafeInteger(nextQuantity) || nextQuantity < 1) {
        quantity.value = item.quantity;
        return;
      }
      item.quantity = nextQuantity;
      saveCart(true);
    });
    const remove = row.querySelector("[data-remove]");
    remove.setAttribute("aria-label", "Remover " + description);
    remove.addEventListener("click", () => {
      const index = cart.indexOf(item);
      cart.splice(index, 1);
      saveCart();
      const next = cartItems.children[index] ?? cartItems.lastElementChild;
      (next?.querySelector("[data-remove]") ?? cartDialog.querySelector("[autofocus]")).focus();
    });
    cartItems.append(row);
  }
  document.querySelector("#cart-count").textContent = count;
  const totalText = (partial ? "Subtotal conhecido: " : "Total estimado: ") + brl(total);
  document.querySelector("#cart-total").textContent = count ? totalText : "";
  document.querySelector("#cart-pending").hidden = !partial;
  orderSnapshot = { products: productsSummary, total: "Subtotal conhecido: " + brl(total), partial };
  checkoutProductActions.hidden = count === 0n;
  if (!count) {
    cartItems.textContent = "Seu carrinho está vazio.";
    resetCheckout();
  }
  if (checkoutStep === "review") renderCheckoutReview();
}

const checkoutProducts = document.querySelector("#cart-products");
const checkoutProductActions = document.querySelector("#cart-product-actions");
const checkoutReview = document.querySelector("#checkout-review");
const pickupNameLabel = document.querySelector("#checkout-pickup-name");
const checkoutContinue = document.querySelector("#cart-continue");

function showCheckoutStep(step, focus) {
  checkoutStep = step;
  checkoutProducts.hidden = step !== "products";
  cartForm.hidden = step !== "details";
  checkoutReview.hidden = step !== "review";
  if (focus) {
    cartDialog.scrollTop = 0;
    focus.focus();
  }
}

function syncPickup() {
  const other = cartFields.pickup.value === "other";
  pickupNameLabel.hidden = !other;
  cartFields.pickupName.disabled = !other;
  cartFields.pickupName.required = other;
  if (!other) cartFields.pickupName.value = "";
}

function phoneDigits(value) {
  const text = value.trim();
  if (!/^(?:\+?\d|\()[\d()\s-]*$/.test(text)) return "";
  const digits = text.replace(/\D/g, "");
  if (text.startsWith("+")) {
    return digits.startsWith("55") && [12, 13].includes(digits.length) ? digits.slice(2) : "";
  }
  return digits;
}

function formatPhone(digits) {
  if (digits.length < 3) return digits.length ? "(" + digits : "";
  const split = digits.length === 11 ? 7 : 6;
  return "(" + digits.slice(0, 2) + ") " + digits.slice(2, split) +
    (digits.length > split ? "-" + digits.slice(split) : "");
}

function validateOrderDetails() {
  syncPickup();
  const now = localDate();
  cartFields.date.min = now;
  cartFields.customer.setCustomValidity(cartFields.customer.value.trim() ? "" : "Informe seu nome completo.");
  const digits = phoneDigits(cartFields.phone.value);
  cartFields.phone.setCustomValidity([10, 11].includes(digits.length) ? "" : "Informe o DDD e um telefone com 10 ou 11 dígitos.");
  cartFields.pickupName.setCustomValidity(cartFields.pickupName.disabled || cartFields.pickupName.value.trim()
    ? "" : "Informe o nome completo de quem vai retirar a encomenda.");
  cartFields.date.setCustomValidity(cartFields.date.value && cartFields.date.value >= now
    ? "" : "Escolha a data de hoje ou uma data futura.");
}

function checkoutDetails() {
  const name = cartFields.customer.value.trim();
  return [
    ["Nome", name],
    ["Telefone", formatPhone(phoneDigits(cartFields.phone.value))],
    ["Responsável pela retirada", cartFields.pickup.value === "other" ? cartFields.pickupName.value.trim() : name],
    ["Data desejada para retirada", displayDate(cartFields.date.value)],
    ["Horário desejado", cartFields.time.value || "Não informado"],
    ["Observações", cartFields.notes.value.trim() || "Nenhuma"]
  ];
}

function renderCheckoutReview() {
  const summary = document.querySelector("#checkout-customer-summary");
  summary.replaceChildren(...checkoutDetails().flatMap(([label, value]) => {
    const title = document.createElement("dt");
    const detail = document.createElement("dd");
    title.textContent = label;
    detail.textContent = value;
    return [title, detail];
  }));
  const products = document.querySelector("#checkout-product-summary");
  products.replaceChildren(...orderSnapshot.products.map(text => {
    const item = document.createElement("li");
    item.textContent = text;
    return item;
  }));
  document.querySelector("#checkout-value-summary").textContent = orderSnapshot.total;
  document.querySelector("#checkout-value-pending").hidden = !orderSnapshot.partial;
}

function resetCheckout() {
  cartForm.reset();
  syncPickup();
  validateOrderDetails();
  document.querySelector("#checkout-customer-summary").replaceChildren();
  showCheckoutStep("products");
}

cartFields.phone.addEventListener("input", () => {
  const field = cartFields.phone;
  const deleting = field.selectionStart !== field.value.length;
  const digits = phoneDigits(field.value);
  if (digits && digits.length <= 11 && !deleting && (!field.value.startsWith("+") || digits.length >= 10)) {
    field.value = formatPhone(digits);
  }
});
cartFields.phone.addEventListener("blur", () => {
  const digits = phoneDigits(cartFields.phone.value);
  if ([10, 11].includes(digits.length)) cartFields.phone.value = formatPhone(digits);
});
cartForm.addEventListener("input", validateOrderDetails);
checkoutContinue.addEventListener("click", () => {
  if (!cart.length) return;
  const overLimit = cart.findIndex(item => productById.get(item.id).shape &&
    item.customization?.extras?.length >= maxCakeFillings);
  if (overLimit !== -1) {
    cartItems.children[overLimit]?.querySelector("[data-edit]")?.click();
    return;
  }
  validateOrderDetails();
  showCheckoutStep("details", document.querySelector("#checkout-details-title"));
});
document.querySelector("#checkout-back-products").addEventListener("click", () => showCheckoutStep("products", checkoutContinue));
document.querySelector("#checkout-edit").addEventListener("click", () => showCheckoutStep("details", document.querySelector("#checkout-details-title")));
cartForm.addEventListener("submit", event => {
  event.preventDefault();
  validateOrderDetails();
  if (!cart.length || !cartForm.reportValidity()) return;
  renderCheckoutReview();
  showCheckoutStep("review", document.querySelector("#checkout-review-title"));
});

document.querySelector("#checkout-send").addEventListener("click", () => {
  if (checkoutStep !== "review" || !cart.length) return;
  validateOrderDetails();
  if (!cartForm.checkValidity()) {
    showCheckoutStep("details", document.querySelector("#checkout-details-title"));
    cartForm.reportValidity();
    return;
  }
  const details = checkoutDetails();
  const [observations] = details.slice(-1);
  const message = [
    "Olá, Márcia! Gostaria de solicitar uma encomenda.", "", "DADOS DO CLIENTE",
    ...details.slice(0, -1).map(([label, value]) => label + ": " + value),
    "", "PRODUTOS", ...orderSnapshot.products, "", "VALORES", orderSnapshot.total,
    ...(orderSnapshot.partial ? ["Há produtos ou adicionais com valor a confirmar."] : []),
    "", "OBSERVAÇÕES", observations[1],
    "", "Gostaria de confirmar o valor final, a data e a disponibilidade da encomenda."
  ].join("\n");
  window.open(whatsapp(message), "_blank", "noopener");
});
cartDialog.addEventListener("close", resetCheckout);


function openOrderCart() {
  showCheckoutStep("products");
  if (!cartDialog.open) cartDialog.showModal();
}

for (const button of document.querySelectorAll("[data-cart]")) {
  button.addEventListener("click", () => openOrderCart());
}
clearCart.addEventListener("click", () => {
  cart = [];
  saveCart();
  cartDialog.querySelector("[autofocus]").focus();
});
renderCart();

window.addEventListener("storage", event => {
  if (event.key === storageKey || event.key === null) {
    cart = restoreCart();
    renderCart();
  }
});
window.addEventListener("pageshow", event => {
  if (event.persisted) {
    cart = restoreCart();
    renderCart();
  }
});
