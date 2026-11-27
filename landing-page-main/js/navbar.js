"use strict";

const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector("#nav-menu");

function toggleMenu(open) {
  hamburger.setAttribute("aria-expanded", String(open));
  navMenu.classList.toggle("active", open);
}
hamburger.addEventListener("click", () => toggleMenu(hamburger.getAttribute("aria-expanded") === "false"));
navMenu.addEventListener("click", event => {
  if (event.target.closest("a")) toggleMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && hamburger.getAttribute("aria-expanded") === "true") {
    toggleMenu(false);
    hamburger.focus();
  }
});

// Ao receber a marca original, informe aqui seu caminho para aplicá-la nos espaços de marca das páginas.
const originalLogo = "";
if (originalLogo) {
  for (const brand of document.querySelectorAll(".brand")) {
    const image = new Image();
    image.className = "actual-logo";
    image.alt = "Márcia Santos — Doceria Artesanal";
    image.onload = () => brand.replaceChildren(image);
    image.src = originalLogo;
  }
}

