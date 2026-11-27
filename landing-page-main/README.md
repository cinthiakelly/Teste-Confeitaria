# Confeitaria da Márcia

Site estático da Márcia Santos — Doceria Artesanal, em Barão de Cocais, MG. Reúne cardápio, carrinho de encomendas, orçamento de bolos personalizados, galeria e contato. O cliente revisa a mensagem e conclui o atendimento pelo WhatsApp da confeitaria.

Nesta versão de demonstração, o WhatsApp usa o número fictício (00) 00000-0000. O site pode preparar a mensagem, mas esse número não recebe encomendas.

## Projeto original e licença

Adaptação escolar de **Padaria Pão Quentinho — Landing Page**, de **Isadora Meneghetti**. A versão original já tinha navegação responsiva, cartões estáticos de produtos, rolagem suave, animações e formulário de contato com validação e retorno local. [Repositório original](https://github.com/isadorameneghetti/landing-page) · [Site original](https://isadorameneghetti.github.io/landing-page/) · [Licença MIT original](LICENSE).

## Tecnologias

HTML5 semântico, CSS3 com Grid e Flexbox e JavaScript nativo. Os preços usam a formatação brasileira do navegador. O carrinho guarda os itens no `localStorage` do navegador. A tipografia usa Google Fonts com fontes locais de fallback. O projeto funciona sem instalação de dependências ou etapa de compilação.

## Cinco modificações e seus benefícios

| Alteração | O que foi implementado e qual é o benefício |
| --- | --- |
| Funcional 1 · Pesquisa e filtros | Busca por nome e variação, com ou sem acentos, combinada com filtros por categoria e aviso de resultado vazio. Ajuda o cliente a encontrar rapidamente a opção desejada. |
| Funcional 2 · Carrinho e WhatsApp | Permite escolher variantes, editar quantidades, remover e esvaziar itens. Calcula os subtotais por unidade ou cento, informa quando há valores sob consulta e reúne tudo em uma mensagem. O carrinho sobrevive ao recarregamento. |
| Visual 1 · Identidade da confeitaria | Paleta rosa nude, creme e marrom, tipografia serifada nos títulos, assinatura tipográfica e banner fotográfico. O projeto ganhou aparência alinhada à doceria e prevê a aplicação da marca original. |
| Visual 2 · Cardápio responsivo | Cartões com fotografia, descrição e preço inicial. Tamanhos, fatias e preços por opção aparecem na personalização ou na janela do produto. As informações continuam legíveis e acionáveis em telas pequenas. |
| Nova funcionalidade · Monte seu Bolo | Formulário com opções dependentes do formato e resumo em tempo real. A estimativa soma o valor-base aos adicionais conhecidos, sinaliza valores a confirmar e prepara uma mensagem com as escolhas. |

## Executar com Live Server

1. Abra esta pasta, a que contém `index.html`, no VS Code.
2. Instale a extensão **Live Server**, se necessário.
3. Clique com o botão direito em `index.html`, selecione **Open with Live Server** e use a aba aberta no navegador.
4. Para testar a versão móvel, abra as ferramentas do navegador e escolha o modo de dispositivos.

Quem já tem Python pode executar `python -m http.server 8000` nesta pasta e acessar `http://localhost:8000/`.

## Personalização, carrinho e pedidos

- **Bolos e Doces** tem catálogo, janela para personalizar cada bolo e a seção **Monte seu Bolo**, também disponível na página inicial para pedir orçamento direto.
- A personalização tem cinco etapas, com indicador de progresso e resumo. Escolha o formato, o tamanho e um recheio principal. É possível combinar recheios adicionais, escolher fruta e solicitar um sabor de geleia. Gourmet também exige a indicação do sabor.
- O **subtotal conhecido** soma o preço-base e os adicionais com preço publicado. Recheios especiais ou adicionais, fruta, geleia e decorações sem preço definido aparecem como valores a confirmar.
- O carrinho é compartilhado entre as páginas no mesmo endereço e navegador. O carrinho abre em um painel lateral. Use **Editar bolo** para alterar as escolhas e o campo **Qtd.** para mudar a quantidade. Os itens e suas personalizações ficam salvos no navegador.
- Em **Salgados**, o formulário **Monte seu Pedido de Salgados** inclui vários tipos de salgadinhos de uma vez. As quantidades são em centos por tipo. A vitrine agrupa Tradicionais e Especiais e permite escolher um sabor por cento.
- Na finalização, informe nome, data e observações. O site prepara um rascunho no WhatsApp, onde a confeitaria confirma o preço e a disponibilidade.

## Roteiro de demonstração

1. Abra **Bolos e Doces**, selecione um bolo redondo M e confira que **Adicionar ao carrinho** só é liberado com um recheio principal.
2. Escolha Brigadeiro, adicione Leite em pó, selecione fruta e geleia e escreva o sabor desejado. Selecione papel de arroz pequeno. O subtotal deve ser **R$ 235,00**, com os adicionais marcados para confirmação.
3. Abra **Salgados** e edite o bolo pelo carrinho. Troque o formato para Quadrado, escolha um tamanho e teste Gourmet. O sabor é obrigatório. Salve, altere a quantidade e recarregue a página para conferir a persistência.
4. Use **Monte seu Pedido de Salgados** para adicionar 2 centos de coxinha e 1 cento de empada de frango. A seleção deve somar **R$ 280,00**. Confira a soma com os bolos e teste a remoção de um item.
5. Preencha nome, data e observações no carrinho. Clique em **Finalizar pelo WhatsApp** e revise o rascunho. Confira também **Monte seu Bolo** e o fluxo de orçamento direto.
6. Em tela pequena, confira os campos e o resumo dentro da janela. Teste também a navegação por teclado e o fechamento com Escape.


## Fotos e logomarca

O banner, os cartões dos bolos redondos e quadrados e a galeria usam fotos reais da confeitaria. As demais fotos de catálogo que são ilustrativas aparecem identificadas na interface. Os arquivos da vitrine e da galeria ficam em `assets/img/produtos/`.

- Copie as imagens reais para `assets/img/`, de preferência em WebP ou JPEG.
- Informe o caminho da marca original na constante `originalLogo` de `js/navbar.js` para aplicá-la no cabeçalho, no rodapé e no banner.
- Em `js/galeria.js`, preencha cada categoria com pares no formato `["arquivo.jpeg", "Descrição da foto"]`. Use o nome exato do arquivo, incluindo espaços e extensão. A galeria codifica os caminhos e permite ampliar cada foto.
- Em `js/catalogo.js`, associe cada foto real ao identificador do cartão (por exemplo, `"bolo-redondo"`, `"torta"`, `"cento90"` e `"cento100"`) em `productPhotos` usando os mesmos campos `src` e `alt`.
- Para trocar a foto do banner, atualize o caminho, o texto alternativo e as dimensões em `index.html`.

## Publicar a versão escolar no GitHub Pages

1. Crie um repositório público no GitHub e envie o conteúdo desta pasta para a raiz da branch `main`, incluindo o `LICENSE`, o `README.md` e as pastas `css/`, `js/` e `assets/`.
2. Em **Settings → Pages**, escolha **Deploy from a branch**, selecione `main` e `/(root)` e salve.
3. Depois da publicação, abra o endereço exibido em **Settings → Pages** e siga o roteiro acima para verificar o site na URL pública. [Documentação do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

