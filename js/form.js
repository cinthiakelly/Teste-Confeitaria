"use strict";

for (const form of document.querySelectorAll("[data-cake-quote]")) {
  cakeEditor(form, {
    quote: true,
    onSubmit(fields, { size, details, preview }) {
      const message = [
        "Olá, Márcia! Gostaria de solicitar um orçamento.", "",
        "Nome: " + fields.customer.value.trim(),
        "Data desejada: " + displayDate(fields.date.value),
        "Tema ou ocasião: " + (fields.theme.value.trim() || "Não informado"), "",
        ...preview.rows.map(([name, value]) => name + ": " + value),
        "Preço-base: " + brl(size.price),
        "Adicional da decoração: " + brl(preview.extraPrice),
        "Subtotal conhecido: " + brl(preview.known),
        ...(preview.pending.length ? ["Valor a confirmar: " + preview.pending.join(", "), "Preço final: a combinar."] : []),
        ...(details.notes ? [] : ["Observações do bolo: Nenhuma"]),
        "", "Gostaria de confirmar o preço final e a disponibilidade."
      ].join("\n");
      window.open(whatsapp(message), "_blank", "noopener");
    }
  });
}
