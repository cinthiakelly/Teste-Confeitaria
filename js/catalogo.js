"use strict";

// O catálogo é a fonte dos preços do carrinho e do formulário de bolo.
const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const unitSnackQuote = "Valor a consultar";
const maxOrderQuantity = product => product?.category === "salgados" ? Number.MAX_SAFE_INTEGER : 999;
const snackSubtotal = (pricePerHundred, units) => units % 100 === 0 ? (units / 100) * pricePerHundred : null;
const readSnackQuantity = value => /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : NaN;
const brl = value => value === null ? "Consultar valor" : money.format(value);
const whatsapp = message => "https://wa.me/5500000000000?text=" + encodeURIComponent(message);

const categories = {
  todos: "Todos", bolos: "Bolos", tortas: "Tortas", rocamboles: "Rocamboles",
  salgados: "Salgados", cento90: "R$ 90,00 o cento", cento100: "R$ 100,00 o cento", empadoes: "Empadões", paes: "Pães recheados"
};
const fillings = ["Beijinho com leite em pó", "Brigadeiro", "Ganache", "Amendoim", "Doce de leite", "Leite em pó", "Morango", "Maracujá"];
const specialFillings = ["Nutella", "Oreo", "Gourmet"];
const specialFillingWarning = "Este recheio possui valor diferenciado. O preço final será informado pela Confeitaria da Márcia durante o atendimento pelo WhatsApp.";
const fruitAdditions = ["Morango natural", "Geleia de morango", "Abacaxi em calda", "Pêssego"];
const decorations = [
  ["Decoração tradicional", 0], ["Papel de arroz pequeno", 5], ["Papel de arroz grande", 9],
  ["Topo personalizado", null], ["Decoração especial", null]
];
const cakeSizes = entries => entries.map(([label, slices, price]) => ({ label, slices, price }));
const sizes = entries => entries.map(([label, price]) => ({ label, price }));
const cakes = {
  quadrado: cakeSizes([["PP", 15, 125], ["P", 25, 180], ["M", 35, 240], ["G1", 50, 280], ["G2", 80, 350], ["G3", 100, 560], ["G4", 200, 700]]),
  redondo: cakeSizes([["Bento Cake", 5, 50], ["Mini Bolo", 8, 90], ["PP", 10, 115], ["P", 20, 170], ["M", 35, 230], ["G", 50, 280], ["GG", 100, 455]])
};
const slug = value => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const snack = (name, price) => ({
  id: slug(name).replaceAll(" ", "-"), category: "salgados", name, unit: "cento",
  variants: sizes([["100 salgados", price]])
});

const products = [
  { id: "bolo-quadrado", category: "bolos", name: "Bolo quadrado", shape: "quadrado", variants: cakes.quadrado },
  { id: "bolo-redondo", category: "bolos", name: "Bolo redondo", shape: "redondo", variants: cakes.redondo },
  { id: "torta", category: "tortas", name: "Torta", variants: sizes([["P", 75], ["M", 150], ["G", 180]]) },
  { id: "rocambole-chantilly", category: "rocamboles", name: "Rocambole com cobertura de chantilly", variants: sizes([["P", 70], ["M", 95]]) },
  { id: "rocambole-chocolate", category: "rocamboles", name: "Rocambole com cobertura de raspas de chocolate", variants: sizes([["P", 80], ["M", 105]]) },
  ...["Pastel de carne", "Pastel de Catupiry", "Pastel de frango com Catupiry", "Coxinha", "Bolinha de presunto e queijo", "Enroladinho de calabresa", "Provolone", "Kibe", "Enroladinho verde"].map(name => snack(name, 90)),
  ...["Empada de frango", "Empada de queijo", "Empada de queijo com frango e azeitona", "Pastel comum de carne", "Pastel comum de queijo", "Pastel comum de pizza", "Esfiha de carne", "Esfiha de frango", "Espetinhos"].map(name => snack(name, 100)),
  { id: "empadao", category: "empadoes", name: "Empadão artesanal", variants: sizes([["P", 60], ["M", 110], ["G", 135]]) },
  { id: "pao-recheado", category: "paes", name: "Pão recheado", unit: "unidade", variants: sizes([["Frango", 15], ["Presunto e queijo", 15]]) },
];

// Adicione fotos reais pelo identificador do produto. Ex.: "torta": { src: "assets/img/torta.webp", alt: "Descrição da foto real" }
const productPhotos = {
  "bolo-redondo": {
    src: "assets/img/produtos/bolo%20redondo%20(2).jpeg",
    alt: "Bolo redondo com decoração verde de safári e topo de zebra"
  },
  "bolo-quadrado": {
    src: "assets/img/produtos/bolo%20quadrado%20(2).jpeg",
    alt: "Bolo quadrado com cobertura branca, detalhes rosa e topos de celebração"
  }
};
const productImagePath = "assets/img/produtos/";
const illustrativePhotos = {
  "bolo-quadrado": ["ilustracao-bolo-quadrado.jpg", "Bolo quadrado com cobertura clara"],
  "bolo-redondo": ["../banner-ilustrativo.jpg", "Bolo redondo rosa com morangos"],
  torta: ["ilustracao-torta.jpg", "Torta decorada com morangos"],
  "rocambole-chantilly": ["ilustracao-chantilly.jpg", "Rocambole com cobertura de chantilly"],
  "rocambole-chocolate": ["ilustracao-rocamboles.jpg", "Rocambole de chocolate em fatias"],
  cento100: ["ilustracao-especiais.jpg", "Travessa de empadas e esfihas"],
  cento90: ["ilustracao-salgados.jpg", "Travessa de salgados variados"],
  empadao: ["ilustracao-empadoes.jpg", "Empadão com massa dourada"],
  "pao-recheado": ["ilustracao-paes.jpg", "Pães recheados dourados"]
};
const variantLabel = ({ label, slices }) => slices ? label + " · " + slices + " fatias" : label;
const productById = new Map(products.map(product => [product.id, product]));
// Mantém pedidos antigos que ainda podem estar salvos no carrinho.
productById.set("bolo-especial", { id: "bolo-especial", category: "bolos", name: "Bolo especial", variants: sizes([["Recheio com Nutella", null], ["Recheio com Oreo", null], ["Decoração elaborada", null], ["Dois ou mais andares", null]]) });
