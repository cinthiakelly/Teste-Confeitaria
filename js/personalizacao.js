"use strict";

const maxCakeFillings = 2;
const cakeFlavors = [...fillings, ...specialFillings];
const shapeName = shape => shape === "redondo" ? "Redondo" : "Quadrado";

function normalizeCake(details, { allowLegacy = false } = {}) {
  if (!details || !cakeFlavors.includes(details.filling) ||
      !Number.isInteger(details.decoration) || !decorations[details.decoration]) return null;
  const extras = details.extras ?? [];
  if (!Array.isArray(extras) || extras.some(name => !cakeFlavors.includes(name) || name === details.filling)) return null;
  if (!allowLegacy && 1 + extras.length > maxCakeFillings) return null;
  // Mantém os sabores registrados em pedidos anteriores até o cliente editar o bolo.
  const legacyFruit = typeof details.fruit === "string" && details.fruit !== "Nenhuma fruta" ? details.fruit : "";
  const legacyJelly = typeof details.jelly === "string" ? details.jelly.trim() : "";
  const additions = details.fruitAdditions ?? (allowLegacy
    ? [legacyFruit, legacyJelly && "Geleia: " + legacyJelly].filter(Boolean)
    : []);
  if (!Array.isArray(additions) || additions.some(name => typeof name !== "string" ||
      (!allowLegacy && !fruitAdditions.includes(name)))) return null;
  const gourmet = typeof details.gourmet === "string" ? details.gourmet.trim() : "";
  if ((details.filling === "Gourmet" || extras.includes("Gourmet")) && !gourmet) return null;
  return {
    filling: details.filling,
    extras: cakeFlavors.filter(name => extras.includes(name)),
    gourmet: details.filling === "Gourmet" || extras.includes("Gourmet") ? gourmet : "",
    fruitAdditions: [...new Set(additions)],
    decoration: details.decoration,
    notes: typeof details.notes === "string" ? details.notes.trim() : ""
  };
}

function describeCake(shape, size, details) {
  const { filling, extras, gourmet, fruitAdditions: additions, decoration, notes } = details;
  const [decorationName, extraPrice] = decorations[decoration];
  const formatFlavor = name => name === "Gourmet" && gourmet ? name + " (" + gourmet + ")" : name;
  const pending = [
    ...(specialFillings.includes(filling) || extras.some(name => specialFillings.includes(name)) ? ["Recheios especiais"] : []),
    ...(extras.length ? ["Recheios adicionais"] : []),
    ...(additions.length ? ["Frutas e geleias"] : []),
    ...(extraPrice === null ? ["Decoração"] : [])
  ];
  const rows = [
    ["Formato", shapeName(shape)], ["Tamanho", size?.label ?? "A escolher"], ["Fatias", size?.slices ?? "A definir"],
    ["Recheio principal", formatFlavor(filling) || "A escolher"],
    ["Recheios adicionais", extras.map(formatFlavor).join(", ") || "Nenhum"],
    ["Frutas e geleias", additions.join(", ") || "Nenhuma fruta ou geleia"],
    ["Decoração", decorationName], ...(notes ? [["Observações do bolo", notes]] : [])
  ];
  return { rows, pending, extraPrice, known: size ? size.price + (extraPrice ?? 0) : null };
}

function localDate() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(value => String(value).padStart(2, "0")).join("-");
}

const displayDate = value => value.split("-").reverse().join("/");

function cakeEditor(form, { quote = false, onSubmit }) {
  form.innerHTML = `
    <ol class="cake-progress" aria-label="Etapas da personalização"></ol>
    <div class="cake-layout">
      <div class="cake-fields">
        <section data-step><fieldset><legend>Escolha seu bolo</legend><div class="form-grid">
          <label hidden>Formato<select name="shape"><option value="redondo">Redondo</option><option value="quadrado">Quadrado</option></select></label>
          <div data-shapes class="option-grid wide" role="group" aria-label="Formato do bolo"></div>
          <label class="wide">Tamanho e fatias<select name="size" required></select></label>
        </div></fieldset></section>
        <section data-step hidden><fieldset><legend>Escolha seus recheios</legend>
          <p>Escolha até 2 sabores de recheio para o seu bolo.</p>
          <p data-filling-count role="status">Recheios selecionados: 0 de 2</p>
          <p data-filling-error class="price-confirmation" role="alert" hidden></p>
          <p>Recheios comuns</p>
          <div data-fillings class="checks" role="group" aria-label="Recheios comuns"></div>
          <div class="special-fillings">
            <h3>Recheios Especiais</h3>
            <p>Recheios especiais possuem valor diferenciado. Preço a combinar.</p>

            <div data-special class="checks" role="group" aria-label="Recheios especiais"></div>
            <p data-warning class="muted" hidden>${specialFillingWarning}</p>
            <label data-gourmet hidden>Sabor gourmet desejado<input name="gourmet" maxlength="120"></label>
          </div>
        </fieldset>
        </section><section data-step hidden><fieldset><legend>Deseja adicionar frutas ou geleia?</legend>
          <p>Opcional. Escolha uma ou mais opções.</p>
          <div data-fruit-additions class="checks" role="group" aria-label="Frutas e geleias"></div>
          <p data-fruit-legacy class="muted" hidden>Algumas escolhas anteriores ficaram indisponíveis nesta edição. Confira as opções antes de salvar.</p>
          <p data-fruit-price class="muted" hidden>Valor a confirmar com a confeitaria.</p>
        </fieldset>
        </section><section data-step hidden><fieldset><legend>Decoração e observações</legend>
          <label>Decoração<select name="decoration"></select></label>
          <label>Observações especiais<textarea name="notes" rows="3" maxlength="600"></textarea></label>
        </fieldset>
        </section><section data-step hidden><h3>Revise seu pedido</h3>
        ${quote ? '<fieldset><legend>Informações da encomenda</legend><div class="form-grid"><label>Nome do cliente<input name="customer" autocomplete="name" required maxlength="100"></label><label>Data desejada<input name="date" type="date" required></label><label class="wide">Tema ou ocasião<input name="theme" maxlength="150"></label></div></fieldset>' : ""}
        </section>
        <div class="wizard-actions"><button class="quiet" data-back type="button">Voltar</button><button class="button primary" data-next type="button">Continuar</button></div>
      </div>
      <aside class="summary">
        <h3>Seu bolo personalizado</h3>
        <dl data-summary></dl>
        <p data-estimate class="estimate" role="status"></p>
        <p data-pending class="muted"></p>
        <p data-final class="price-confirmation" hidden>Preço final: a combinar.</p>
        <p data-required class="muted">Escolha o tamanho e o recheio principal para continuar.</p>
        <button class="button primary" type="submit" hidden disabled>${quote ? "Solicitar orçamento pelo WhatsApp" : "Adicionar ao carrinho"}</button>
        ${quote ? '<button class="button quiet cake-add-to-cart" type="submit" data-add-cake formnovalidate hidden disabled>Adicionar bolo ao carrinho</button>' : ""}
      </aside>
    </div>`;
  const fields = form.elements;
  const summary = form.querySelector("[data-summary]");
  const estimate = form.querySelector("[data-estimate]");
  const pending = form.querySelector("[data-pending]");
  const finalPrice = form.querySelector("[data-final]");
  const required = form.querySelector("[data-required]");
  const submit = form.querySelector('button[type="submit"]');
  const addToCart = form.querySelector("[data-add-cake]");
  const warning = form.querySelector("[data-warning]");
  const fillingOptions = [];
  const fillingCount = form.querySelector("[data-filling-count]");
  const fillingError = form.querySelector("[data-filling-error]");
  let selectedFlavors = [];
  const steps = [...form.querySelectorAll("[data-step]")];
  const progress = form.querySelector(".cake-progress");
  const back = form.querySelector("[data-back]");
  const next = form.querySelector("[data-next]");
  let step = 0;
  const shapeButtons = [];
  for (const shape of Object.keys(cakes).reverse()) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-card";
    button.textContent = shapeName(shape);
    button.addEventListener("click", () => {
      if (fields.shape.value !== shape) {
        fields.shape.value = shape;
        setSizes();
        update();
      }
    });
    form.querySelector("[data-shapes]").append(button);
    shapeButtons.push([shape, button]);
  }
  ["Bolo", "Recheios", "Frutas e geleias", "Decoração", "Revisão"].forEach((label, index) => {
    const item = document.createElement("li");
    const number = document.createElement("span");
    number.className = "step-number";
    number.textContent = index + 1;
    item.append(number, label);
    progress.append(item);
  });

  function showStep(index, focus = false) {
    step = index;
    steps.forEach((panel, position) => {
      panel.hidden = position !== index;
      const indicator = progress.children[position];
      indicator.toggleAttribute("data-completed", position < index);
      if (position === index) indicator.setAttribute("aria-current", "step");
      else indicator.removeAttribute("aria-current");
    });
    form.classList.toggle("is-review", index === steps.length - 1);
    submit.hidden = !form.classList.contains("is-review");
    next.hidden = !submit.hidden;
    if (addToCart) addToCart.hidden = submit.hidden;
    back.hidden = index === 0;
    if (focus) {
      const heading = steps[index].querySelector("legend, h3");
      heading.tabIndex = -1;
      heading.focus();
    }
  }

  next.addEventListener("click", () => {
    update();
    if (steps[step].contains(fillingCount) && !validateFillings()) return;
    for (const field of steps[step].querySelectorAll("input, select, textarea")) {
      if (field.willValidate && !field.reportValidity()) return;
    }
    showStep(step + 1, true);
  });
  back.addEventListener("click", () => showStep(step - 1, true));
  for (const [flavors, target] of [[fillings, "[data-fillings]"], [specialFillings, "[data-special]"]]) {
    for (const flavor of flavors) {
      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = flavor;
      label.append(checkbox, flavor === "Gourmet" ? "Gourmet — especificar o sabor" : flavor);
      form.querySelector(target).append(label);
      fillingOptions.push(checkbox);
    }
  }
  const fruitGroup = form.querySelector("[data-fruit-additions]");
  const fruitInputs = fruitAdditions.concat("Nenhuma fruta ou geleia").map(name => {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = name;
    label.append(checkbox, name);
    fruitGroup.append(label);
    return checkbox;
  });
  const noFruit = fruitInputs.pop();
  fruitGroup.addEventListener("input", event => {
    if (event.target === noFruit && noFruit.checked) {
      fruitInputs.forEach(option => { option.checked = false; });
    } else if (fruitInputs.includes(event.target) && event.target.checked) {
      noFruit.checked = false;
    }
  });
  decorations.forEach(([name, price], index) => {
    const suffix = price === null ? " (preço a combinar)" : price ? " (+" + brl(price) + ")" : "";
    fields.decoration.add(new Option(name + suffix, index));
  });
  if (quote) fields.date.min = localDate();

  function setSizes() {
    fields.size.replaceChildren(new Option("Selecione o tamanho", ""));
    for (const size of cakes[fields.shape.value]) {
      fields.size.add(new Option(variantLabel(size) + " — " + brl(size.price), size.label));
    }
  }

  function toggleField(name, shown) {
    fields[name].disabled = !shown;
    fields[name].required = shown;
    form.querySelector("[data-" + name + "]").hidden = !shown;
  }

  function validateFillings() {
    const message = selectedFlavors.length === 0 ? "Selecione pelo menos um recheio para continuar."
      : selectedFlavors.length > maxCakeFillings ? "Escolha até 2 sabores de recheio para o seu bolo." : "";
    if (fillingError.textContent !== message) fillingError.textContent = message;
    fillingError.hidden = !message;
    return !message;
  }

  function update() {
    for (const [shape, button] of shapeButtons) button.setAttribute("aria-pressed", String(shape === fields.shape.value));
    const checked = fillingOptions.filter(option => option.checked).map(option => option.value);
    selectedFlavors = [
      ...selectedFlavors.filter(name => checked.includes(name)),
      ...checked.filter(name => !selectedFlavors.includes(name))
    ];
    const flavors = selectedFlavors;
    const limitReached = flavors.length >= maxCakeFillings;
    for (const option of fillingOptions) option.disabled = limitReached && !option.checked;
    const countText = "Recheios selecionados: " + flavors.length + " de " + maxCakeFillings;
    if (fillingCount.textContent !== countText) fillingCount.textContent = countText;
    if (!fillingError.hidden) validateFillings();
    warning.hidden = !flavors.some(name => specialFillings.includes(name));
    toggleField("gourmet", flavors.includes("Gourmet"));
    const additions = fruitInputs.filter(option => option.checked).map(option => option.value);
    form.querySelector("[data-fruit-price]").hidden = !additions.length;
    for (const name of ["gourmet", ...(quote ? ["customer"] : [])]) {
      const field = fields[name];
      field.setCustomValidity(!field.disabled && field.value && !field.value.trim() ? "Preencha este campo." : "");
    }
    const size = cakes[fields.shape.value].find(option => option.label === fields.size.value);
    const draft = {
      filling: flavors[0] ?? "", extras: flavors.slice(1),
      gourmet: fields.gourmet.disabled ? "" : fields.gourmet.value.trim(),
      fruitAdditions: additions,
      decoration: Number(fields.decoration.value), notes: fields.notes.value.trim()
    };
    const preview = describeCake(fields.shape.value, size, draft);
    const missing = !size || !normalizeCake(draft);
    const extrasPending = [...preview.pending];
    const rows = [...preview.rows, ["Preço-base", size ? brl(size.price) : "A definir"],
      ["Adicional da decoração", brl(preview.extraPrice)]];
    summary.replaceChildren(...rows.flatMap(([label, value]) => {
      const dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = label;
      dd.textContent = value;
      return [dt, dd];
    }));
    const value = size ? "Subtotal conhecido: " + brl(preview.known) : "Escolha um tamanho para ver o subtotal.";
    if (estimate.textContent !== value) estimate.textContent = value;
    pending.textContent = extrasPending.length ? extrasPending.join(", ") + ". Valor a confirmar com a confeitaria." : "";
    finalPrice.hidden = !extrasPending.length;
    required.hidden = !missing;
    required.textContent = "Preencha o tamanho, escolha de um a dois recheios e informe os detalhes das opções selecionadas.";
    submit.disabled = missing;
    if (addToCart) addToCart.disabled = missing;
    return { size, details: normalizeCake(draft), preview, ready: !missing };
  }

  fields.shape.addEventListener("input", setSizes);
  form.addEventListener("input", update);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const state = update();
    if (step !== steps.length - 1 || !state.ready) return;
    if (addToCart && event.submitter === addToCart) {
      const product = productById.get("bolo-" + fields.shape.value);
      if (addItem(product, state.size.label, state.details)) openOrderCart();
    } else if (form.reportValidity()) {
      onSubmit(fields, state);
    }
  });

  function reset(shape = "redondo", size = "", details = null, editing = false) {
    form.reset();
    fields.shape.value = shape;
    setSizes();
    fields.size.value = size;
    selectedFlavors = details ? [details.filling, ...details.extras] : [];
    fillingOptions.forEach(option => { option.checked = selectedFlavors.includes(option.value); });
    fillingError.hidden = true;
    fields.gourmet.value = details?.gourmet ?? "";
    const savedAdditions = details?.fruitAdditions ?? [];
    fruitInputs.forEach(option => { option.checked = savedAdditions.includes(option.value); });
    noFruit.checked = !fruitInputs.some(option => option.checked);
    form.querySelector("[data-fruit-legacy]").hidden = savedAdditions.every(name => fruitAdditions.includes(name));
    fields.decoration.value = String(details?.decoration ?? 0);
    fields.notes.value = details?.notes ?? "";
    if (!quote) submit.textContent = editing ? "Salvar alterações" : "Adicionar ao carrinho";
    update();
    showStep(0);
  }
  reset();
  return { reset };
}

const cakeDialog = document.createElement("dialog");
cakeDialog.id = "cake-dialog";
cakeDialog.setAttribute("aria-labelledby", "cake-dialog-title");
cakeDialog.innerHTML = '<form method="dialog" class="dialog-head"><h2 id="cake-dialog-title">Personalize seu bolo</h2><button class="quiet" autofocus>Fechar</button></form><form></form>';
document.body.append(cakeDialog);
let editingCake = null;
const dialogEditor = cakeEditor(cakeDialog.lastElementChild, {
  onSubmit(fields, { size, details }) {
    const product = productById.get("bolo-" + fields.shape.value);
    const saved = editingCake ? editCake(editingCake, product, size.label, details) : addItem(product, size.label, details);
    if (saved) cakeDialog.close();
  }
});

function openCake(product, item = null) {
  editingCake = item;
  cakeDialog.querySelector("h2").textContent = item ? "Editar bolo" : "Personalize seu bolo";
  dialogEditor.reset(product.shape, item?.variant ?? "", normalizeCake(item?.customization, { allowLegacy: true }), Boolean(item));
  cakeDialog.scrollTop = 0;
  cakeDialog.showModal();
}
cakeDialog.addEventListener("close", () => {
  if (editingCake && cartDialog.open) {
    const index = cart.indexOf(editingCake);
    (cartItems.children[index]?.querySelector("[data-edit]") ?? cartDialog.querySelector("[autofocus]")).focus();
  }
  editingCake = null;
});
