"use strict";

const gallery = [
  {
    id: "bolos-de-andares",
    title: "Bolos de dois e três andares",
    photos: [
      ["bolo casmento 3 andares.jpeg", "Bolo de casamento de três andares com flores brancas"],
      ["bolo dois andares.jpeg", "Bolo de dois andares com flores em tons claros e um arco no topo"]
    ]
  },
  {
    id: "bolos-personalizados",
    title: "Bolos personalizados",
    photos: [
      ["bolo redondo.jpeg", "Bolo redondo de aniversário com decoração vermelha, amarela e verde"],
      ["bolo redondo (2).jpeg", "Bolo redondo com decoração verde de safári e topo de zebra"],
      ["bolo redondo (3).jpeg", "Bolo redondo com personagens coloridos, fotografado no jardim"],
      ["bolo quadrado.jpeg", "Bolo quadrado azul com flores cor-de-rosa e personagens"],
      ["bolo quadrado (2).jpeg", "Bolo quadrado com cobertura branca, detalhes rosa e topos de celebração"]
    ]
  },
  {
    id: "galeria-doces",
    title: "Doces",
    photos: [
      ["doce.jpeg", "Doces variados organizados em fileiras sobre forminhas coloridas"],
      ["doce (2).jpeg", "Doces com granulado em forminhas azuis ao lado de um arranjo floral"],
      ["doce .jpeg", "Doces de chocolate em forminhas claras sobre uma bandeja"]
    ]
  }
];

const photoDialog = document.querySelector("#photo-dialog");
const photoLarge = document.querySelector("#photo-large");
for (const { id, title, photos } of gallery) {
  const group = document.createElement("section");
  group.className = "gallery-group";
  group.id = id;
  const heading = document.createElement("h3");
  heading.textContent = title;
  group.append(heading);
  const status = document.createElement("p");
  status.className = "muted";
  status.textContent = photos.length ? "Carregando fotos…" : "Fotos em breve.";
  group.append(status);
  const thumbnails = document.createElement("div");
  thumbnails.className = "gallery-thumbnails";
  group.append(thumbnails);
  let remaining = photos.length;
  let loaded = 0;
  for (const [file, alt] of photos) {
    const src = "assets/img/produtos/" + encodeURIComponent(file);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "gallery-photo";
    button.hidden = true;
    button.setAttribute("aria-label", "Ampliar foto: " + alt);
    const image = new Image();
    image.alt = alt;
    image.decoding = "async";
    image.onload = () => {
      loaded += 1;
      remaining -= 1;
      button.hidden = false;
      status.hidden = true;
    };
    image.onerror = () => {
      remaining -= 1;
      if (!remaining && !loaded) status.textContent = "Fotos indisponíveis.";
    };
    button.append(image);
    button.addEventListener("click", () => {
      photoLarge.src = src;
      photoLarge.alt = alt;
      document.querySelector("#photo-title").textContent = alt;
      photoDialog.showModal();
    });
    thumbnails.append(button);
    image.src = src;
  }
  document.querySelector("#gallery-grid").append(group);
}
