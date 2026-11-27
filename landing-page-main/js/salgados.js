"use strict";

const snackForm = document.querySelector("#snack-form");
const snackList = snackForm.querySelector("[data-snacks]");
const snackTotal = snackForm.querySelector("[data-snack-total]");
const snackSubmit = snackForm.querySelector('button[type="submit"]');
const snackInputs = [];

function snackQuantityCard(product) {
  const card = document.createElement("div");
  card.className = "snack-quantity-card";
  const label = document.createElement("label");
  label.htmlFor = "quantity-" + product.id;
  label.textContent = product.name;
  const input = document.createElement("input");
  input.type = "text";
  input.inputMode = "numeric";
  input.id = label.htmlFor;
  input.defaultValue = "0";

  const stepper = document.createElement("div");
  stepper.className = "quantity-stepper";
  const shortcuts = document.createElement("div");
  shortcuts.className = "snack-shortcuts";
  const cost = document.createElement("p");
  cost.className = "muted snack-line-total";
  function button(text, delta) {
    const control = document.createElement("button");
    control.type = "button";
    control.className = "quiet";
    control.textContent = text;
    control.setAttribute("aria-label", (delta < 0 ? "Retirar 1 unidade de " : "Adicionar " + delta + (delta === 1 ? " unidade de " : " unidades de ")) + product.name);
    control.addEventListener("click", () => {
      const value = readSnackQuantity(input.value) || 0;
      input.value = String(Math.max(0, Math.min(maxOrderQuantity(product), value + delta)));
      updateSnackTotal();
    });
    return control;
  }
  const minus = button("−", -1);
  stepper.append(minus, input, button("+", 1));
  for (const delta of [10, 50, 100]) shortcuts.append(button("+" + delta + " unidades", delta));
  input.addEventListener("input", () => {
    if (input.value && Number.isNaN(readSnackQuantity(input.value))) input.value = "";
  });
  input.addEventListener("blur", () => {
    if (!input.value) input.value = "0";
  });
  card.append(label, stepper, shortcuts, cost);
  snackInputs.push({ product, input, minus, cost });
  return card;
}

for (const [price, name] of [[90, "Tradicionais"], [100, "Especiais"]]) {
  const group = document.createElement("fieldset");
  const legend = document.createElement("legend");
  legend.textContent = name + " · " + brl(price) + " por 100 unidades";
  group.append(legend);
  for (const product of products.filter(item => item.category === "salgados" && item.variants[0].price === price)) {
    group.append(snackQuantityCard(product));
  }
  snackList.append(group);
}

function snackSelection() {
  return snackInputs.map(({ product, input }) => ({
    product, variant: product.variants[0].label, quantity: readSnackQuantity(input.value)
  })).filter(item => item.quantity > 0);
}

function updateSnackTotal() {
  for (const { product, input, minus, cost } of snackInputs) {
    const quantity = readSnackQuantity(input.value) || 0;
    const subtotal = snackSubtotal(product.variants[0].price, quantity);
    minus.disabled = quantity === 0;
    cost.textContent = quantity === 0 ? "" : subtotal === null ? unitSnackQuote : brl(subtotal);
  }
  const chosen = snackSelection();
  const subtotals = chosen.map(({ product, quantity }) => snackSubtotal(product.variants[0].price, quantity));
  const known = subtotals.reduce((total, amount) => total + (amount ?? 0), 0);
  const count = chosen.reduce((total, entry) => total + BigInt(entry.quantity), 0n);
  snackTotal.textContent = count + (count === 1n ? " salgado" : " salgados") +
    " · Subtotal conhecido: " + brl(known) +
    (subtotals.includes(null) ? " · Há itens com valor a consultar." : "");
  snackSubmit.disabled = !chosen.length;
}
snackForm.addEventListener("input", updateSnackTotal);
snackForm.addEventListener("submit", event => {
  event.preventDefault();
  const chosen = snackSelection();
  if (chosen.length && addItems(chosen, "Salgadinhos adicionados ao carrinho.")) {
    snackForm.reset();
    updateSnackTotal();
  }
});
updateSnackTotal();