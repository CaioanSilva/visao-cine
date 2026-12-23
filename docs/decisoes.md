# Decisões

Escolhas feitas onde a especificação não definia um caminho. A regra foi ficar com a
opção mais simples.

## Arquitetura

- **Camadas:** regras puras em `src/lib` (geometria, nota, seleção), estado em
  `src/store`, telas em `src/pages`. As regras não dependem de React.
- **Uma geometria só:** a nota e a vista 3D usam as mesmas medidas em metros.
- **Sala modelada em código:** poltronas, painéis, forro e carpete são geometrias e
  texturas geradas em `src/components/cinema`. Fotos de cinemas serviram só de
  referência visual; nenhuma foi incluída no projeto e a sala não reproduz um cinema
  real. As cores da sala são próprias dela e não seguem a paleta da interface.
- **3D leve:** peças repetidas são desenhadas em lote, as sombras são calculadas uma vez
  e a cena só é redesenhada quando a pessoa olha ao redor.
- **3D sob demanda:** a página da vista é carregada com `React.lazy`, então o Three.js
  só é baixado quando alguém abre a vista.
- **Sem backend e sem chamadas externas:** dados em JSON e fonte Roboto empacotada
  (`@fontsource/roboto`). Não há variáveis de ambiente, por isso não há `.env.example`.

## Produto

- **Selecionar é pôr no carrinho.** Tocar em um assento livre o adiciona; tocar de novo
  o remove. O limite de 6 vale para a compra inteira, somando sessões.
- **"Minha cadeira"** é a última cadeira selecionada na sessão.
- **Nota no próprio assento:** o número grande é o da cadeira e o pequeno é a nota.
  Cadeiras acessíveis mostram o ícone no lugar do número.
- **Orientação da sala:** tela embaixo, fileira A junto à tela e L ao fundo. Por isso o
  lado esquerdo do mapa fica à direita de quem está sentado, e a vista 3D respeita isso.
- **Mapa em telas estreitas:** as 18 colunas rolam na horizontal, para os assentos
  continuarem tocáveis. As letras das fileiras ficam fixas nas bordas.
- **Estado em memória:** recarregar a página esvazia o carrinho. Os assentos comprados
  na simulação não passam a aparecer como ocupados.
- **Pagamento:** só a escolha entre Pix e cartão simulados. Não há campo para dados de
  cartão.

## Imagens e layout

- Os cartazes em `public/posters` foram gerados por IA no Canva (600 × 900, JPG). Não
  retratam pessoas, filmes ou marcas reais.
- O layout tem três faixas: celular (uma coluna), tablet a partir de 640 px (duas
  colunas no catálogo) e computador a partir de 1000 px (quatro colunas no catálogo,
  mapa e carrinho com painel lateral).

## Publicação e segurança

- O site é publicado na Vercel a partir do branch `main`. O `vercel.json` faz os
  endereços internos do app abrirem o `index.html`, para links diretos funcionarem.
- O mesmo arquivo envia cabeçalhos de segurança: a política de conteúdo (CSP) só aceita
  arquivos do próprio site, e a página não pode ser exibida dentro de outra.
- Não há variáveis de ambiente, chaves, cookies nem coleta de dados.

## Ferramentas e licença

- O modelo atual do Vite vem com Oxlint; foi trocado por ESLint, como pede o projeto.
- TypeScript fixado em 6.0, porque o `typescript-eslint` ainda não aceita o 7.
- Licença CC BY-NC 4.0: permite ler e adaptar com atribuição, sem uso comercial. A
  Creative Commons não recomenda suas licenças para software; a escolha foi mantida por
  ser um projeto de portfólio e conceito.
