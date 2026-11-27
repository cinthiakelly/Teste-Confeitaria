"use strict";

const search = document.querySelector("#search");
const filters = document.querySelector("#filters");
const grid = document.querySelector("#products-grid");
const dessertsPage = grid.closest("[data-catalog]").dataset.catalog === "doces";
const cakeCatalog = document.querySelector("#cake-catalog");
const cakeCards = document.querySelector("#cake-price-grid");
const descriptors = {
  "bolo-redondo": ["Bolo redondo", "Do Bento Cake aos bolos para grandes comemorações."],
  "bolo-quadrado": ["Bolo quadrado", "Sete tamanhos para compartilhar na sua comemoração."],
  torta: ["Torta artesanal", "Escolha entre três tamanhos para servir na sua comemoração."],
  "rocambole-chantilly": ["Rocambole de chantilly", "Rocambole com cobertura de chantilly, disponível em dois tamanhos."],
  "rocambole-chocolate": ["Rocambole de chocolate", "Rocambole com cobertura de raspas de chocolate, em dois tamanhos."],
  cento90: ["Salgados tradicionais", "Coxinha, kibe, pastéis e outros sabores. Escolha a quantidade em unidades."],
  cento100: ["Salgados especiais", "Empadas, esfihas e outras opções. Escolha a quantidade em unidades."],
  empadao: ["Empadão artesanal", "Escolha o tamanho para servir na sua mesa."],
  "pao-recheado": ["Pão recheado", "Disponível nos sabores frango ou presunto e queijo, por unidade."]
};
const pageFilters = dessertsPage
  ? { todos: "Todos", "bolo-redondo": "Redondos", "bolo-quadrado": "Quadrados", torta: "Tortas", rocamboles: "Rocamboles" }
  : { todos: "Todos", cento90: "Tradicionais", cento100: "Especiais", empadao: "Empadões", "pao-recheado": "Pães recheados" };

const showcases = (dessertsPage
  ? ["bolo-redondo", "bolo-quadrado", "torta", "rocambole-chantilly", "rocambole-chocolate"]
  : ["cento90", "cento100", "empadao", "pao-recheado"]
).map(id => ({
  id,
  items: id.startsWith("cento")
    ? products.filter(product => product.unit === "cento" && "cento" + product.variants[0].price === id)
    : [productById.get(id)]
}));
let category = "todos";

const optionDialog = document.createElement("dialog");
optionDialog.className = "options-dialog";
optionDialog.setAttribute("aria-labelledby", "options-title");
optionDialog.innerHTML = `
  <form method="dialog" class="dialog-head"><div><p class="muted option-category" data-option-category hidden></p><h2 id="options-title"></h2></div><button class="quiet" autofocus>Fechar</button></form>
  <form class="options-form">
    <fieldset><legend>Escolha uma opção</legend><div class="option-grid"></div></fieldset>
    <label for="option-quantity">Quantidade <span data-unit></span></label>
    <div class="quantity-stepper">
      <button type="button" class="quiet" data-step-quantity="-1" aria-label="Diminuir quantidade">−</button>
      <input id="option-quantity" type="number" name="quantity" min="1" step="1" value="1" required>
      <button type="button" class="quiet" data-step-quantity="1" aria-label="Aumentar quantidade">+</button>
    </div>
    <p data-option-total class="estimate option-total" role="status" aria-atomic="true"></p>
    <button type="submit" class="button primary" disabled>Adicionar ao carrinho</button>
  </form>`;
document.body.append(optionDialog);
const optionsForm = optionDialog.querySelector(".options-form");
const optionGrid = optionsForm.querySelector(".option-grid");
const optionTotal = optionsForm.querySelector("[data-option-total]");
const qtyField = optionsForm.elements.quantity;
const optionSubmit = optionsForm.querySelector('[type="submit"]');
let choices = [];
let optionTitle = "";
let snackOptions = false;
const quantityButtons = [...optionsForm.querySelectorAll("[data-step-quantity]")];
for (const button of quantityButtons) {
  button.addEventListener("click", () => {
    const current = snackOptions ? readSnackQuantity(qtyField.value) : qtyField.valueAsNumber;
    const value = Number.isSafeInteger(current) ? current : 1;
    qtyField.value = Math.max(1, Math.min(Number(qtyField.max), value + Number(button.dataset.stepQuantity)));
    updateOptions();
  });
}

function updateOptions() {
  const selection = optionGrid.querySelector("input:checked");
  const chosen = selection && choices[Number(selection.value)];
  const quantity = snackOptions ? readSnackQuantity(qtyField.value) : qtyField.valueAsNumber;
  const validQuantity = qtyField.validity.valid && Number.isSafeInteger(quantity) && quantity >= 1;
  optionDialog.querySelector("h2").textContent = snackOptions && chosen ? chosen.product.name : optionTitle;
  quantityButtons[0].disabled = validQuantity && quantity <= 1;
  quantityButtons[1].disabled = validQuantity && quantity >= Number(qtyField.max);
  optionSubmit.disabled = !chosen || !validQuantity;
  if (!chosen || !validQuantity) {
    optionTotal.textContent = "Selecione uma opção e informe a quantidade.";
    return null;
  }
  const price = chosen.variant.price;
  const subtotal = snackOptions ? snackSubtotal(price, quantity) : price === null ? null : price * quantity;
  optionTotal.textContent = snackOptions
    ? quantity + (quantity === 1 ? " unidade — " : " unidades — ") + (subtotal === null ? unitSnackQuote : brl(subtotal))
    : "Subtotal: " + brl(subtotal);
  return { product: chosen.product, variant: chosen.variant.label, quantity };
}
optionsForm.addEventListener("input", event => {
  if (snackOptions && event.target === qtyField && Number.isNaN(readSnackQuantity(qtyField.value))) qtyField.value = "";
  updateOptions();
});
optionsForm.addEventListener("submit", event => {
  event.preventDefault();
  const choice = updateOptions();
  if (choice && addItems([choice],
    choice.product.name + " • adicionado ao carrinho.")) optionDialog.close();
});

function openOptions(showcase, matches) {
  const grouped = showcase.id.startsWith("cento");
  optionTitle = descriptors[showcase.id][0];
  const categoryLabel = optionDialog.querySelector("[data-option-category]");
  categoryLabel.textContent = grouped ? optionTitle + " · " + brl(matches[0].variants[0].price) + " o cento" : "";
  categoryLabel.hidden = !grouped;
  snackOptions = grouped;
  qtyField.type = grouped ? "text" : "number";
  qtyField.inputMode = "numeric";
  qtyField.max = String(maxOrderQuantity(matches[0]));
  optionsForm.querySelector("[data-unit]").textContent = grouped ? "em unidades" : "";
  choices = matches.flatMap(product => product.variants.map(variant => ({ product, variant })));
  optionGrid.replaceChildren(...choices.map(({ product, variant }, index) => {
    const label = document.createElement("label");
    label.className = "choice-card";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "option";
    input.value = index;
    input.required = true;
    input.checked = grouped && choices.length === 1;
    const name = document.createElement("span");
    name.textContent = grouped ? product.name : variantLabel(variant);
    const price = document.createElement("small");
    price.textContent = brl(variant.price) + (grouped ? " o cento" : "");
    label.append(input, name, price);
    return label;
  }));
  qtyField.value = "1";
  updateOptions();
  optionDialog.showModal();
}

function productCard(showcase, matches) {
  const { id, items } = showcase;
  const product = items[0];
  const [title, description] = descriptors[id];
  const fallback = illustrativePhotos[id];
  const realPhoto = productPhotos[id];
  const image = document.createElement("img");
  const figure = document.createElement("figure");
  const caption = document.createElement("figcaption");
  figure.className = "product-photo";
  image.loading = "lazy";
  image.className = "product-image";
  function useIllustration() {
    image.alt = fallback[1];
    caption.hidden = false;
    image.src = productImagePath + fallback[0];
  }
  caption.textContent = "Imagem ilustrativa";
  caption.hidden = Boolean(realPhoto);
  figure.append(image, caption);
  if (realPhoto) {
    image.addEventListener("error", useIllustration, { once: true });
    image.alt = realPhoto.alt;
    image.src = realPhoto.src;
  } else useIllustration();
  const card = document.createElement("article");
  card.className = "product-card";
  if (product.shape) {
    card.classList.add("cake-price-card");
    const table = document.createElement("table");
    table.className = "cake-price-table";
    table.innerHTML = '<caption class="sr-only"></caption><thead><tr><th scope="col">Tamanho</th><th scope="col">Fatias</th><th scope="col">Preço</th></tr></thead>';
    table.querySelector("caption").textContent = "Tamanhos, fatias e preços — " + title;
    const body = document.createElement("tbody");
    for (const variant of product.variants) {
      const row = document.createElement("tr");
      for (const [index, value] of [variant.label, variant.slices, brl(variant.price)].entries()) {
        const cell = document.createElement(index === 0 ? "th" : "td");
        if (index === 0) cell.scope = "row";
        cell.textContent = value;
        row.append(cell);
      }
      body.append(row);
    }
    table.append(body);
    const content = document.createElement("div");
    content.className = "product-copy";
    const heading = document.createElement("h3");
    heading.textContent = title;
    const intro = document.createElement("p");
    intro.textContent = description;
    content.append(heading, intro, table);
    card.append(figure, content);
    return card;
  }
  card.innerHTML = '<div class="product-copy"><h3></h3><p></p><strong class="product-price"></strong><button class="button primary" type="button"></button></div>';
  card.prepend(figure);
  card.querySelector("h3").textContent = title;
  card.querySelector("p").textContent = description;
  const prices = items.flatMap(item => item.variants.map(variant => variant.price)).filter(price => price !== null);
  const minimum = Math.min(...prices);
  const varies = prices.some(price => price !== minimum);
  card.querySelector(".product-price").textContent = !prices.length ? brl(null)
    : (varies ? "A partir de " : "") + brl(minimum) + (product.unit === "cento" ? " o cento" : product.unit ? " por unidade" : "");
  const button = card.querySelector("button");
  button.textContent = "Escolher opções";
  button.setAttribute("aria-label", button.textContent + ": " + title);
  button.addEventListener("click", () => openOptions(showcase, matches));
  return card;
}

function renderProducts() {
  const terms = slug(search.value.trim()).split(/\s+/);
  const cards = [];
  const cakesToShow = [];
  for (const showcase of showcases) {
    if (category !== "todos" && category !== showcase.id && category !== showcase.items[0].category) continue;
    const matches = showcase.items.filter(product => {
      const names = [descriptors[showcase.id][0], product.name, ...product.variants.map(variant => variant.label)];
      const text = slug(names.join(" "));
      return terms.every(term => text.includes(term));
    });
    if (matches.length) {
      const destination = showcase.items[0].shape ? cakesToShow : cards;
      destination.push(productCard(showcase, matches));
    }
  }
  grid.replaceChildren(...cards);
  if (cakeCatalog) {
    cakeCards.replaceChildren(...cakesToShow);
    cakeCatalog.hidden = cakesToShow.length === 0;
  }
  document.querySelector("#results").textContent = cards.length || cakesToShow.length ? "" : "Nenhum produto encontrado.";
}

for (const [id, label] of Object.entries(pageFilters)) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet";
  button.textContent = label;
  button.setAttribute("aria-pressed", String(id === category));
  button.addEventListener("click", () => {
    filters.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    category = id;
    renderProducts();
  });
  filters.append(button);
}
search.addEventListener("input", renderProducts);
renderProducts();
