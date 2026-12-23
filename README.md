# Visão Cine

Protótipo de aplicativo web para compra de ingressos de cinema em que dá para **ver a
tela a partir da cadeira antes de escolher**.

> **Aviso:** é um protótipo de portfólio e de conceito. Filmes, sessões, preços, salas e
> assentos são **fictícios**. Não há backend, não há dados de nenhum cinema real e
> **nenhum pagamento é processado**.

## Objetivo

Mostrar que a compra de ingressos pode ajudar o cliente a decidir melhor onde sentar.
Em vez de só um mapa plano, a pessoa vê a experiência do lugar.

## Telas

![Catálogo no computador](docs/telas/catalogo-computador.png)

| Catálogo                                       | Mapa de assentos                                           | Vista da cadeira                                                    |
| ---------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------- |
| ![Catálogo de filmes](docs/telas/catalogo.png) | ![Mapa de assentos com nota de visão](docs/telas/mapa.png) | ![Vista 3D da tela a partir da cadeira J9](docs/telas/vista-3d.png) |

O layout se ajusta a celular, tablet e computador.

- **Catálogo:** filmes em cartaz com gênero, duração, classificação e horários.
- **Mapa de assentos:** 12 fileiras (A a L) de 18 lugares, com assentos livres, ocupados,
  selecionados e acessíveis, e a nota de visão em cada assento livre.
- **Vista da cadeira:** câmera em 1ª pessoa em uma sala detalhada, com poltronas,
  painéis, luzes e corredores; arraste para olhar ao redor.
- **Carrinho e confirmação:** até 6 assentos por compra, total e pagamento simulado.

As imagens dos cartazes são **fictícias, geradas por IA** no Canva; as pessoas e cenas
retratadas não existem.

A fórmula da nota está em [docs/nota-de-visao.md](docs/nota-de-visao.md).

## Como rodar

É preciso ter Node.js 22.12 ou mais recente.

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (em geral `http://localhost:5173`).

## Testes e verificações

```bash
npm run test    # testes (Vitest e Testing Library)
npm run lint    # ESLint e Prettier
npm run build   # checagem de tipos e build de produção
```

## Tecnologias

Vite, React, TypeScript, React Router, Three.js com React Three Fiber e drei, Zustand,
Vitest e Testing Library.

## Documentação

- [Nota de visão](docs/nota-de-visao.md)
- [Decisões de arquitetura](docs/decisoes.md)
- [Roadmap](docs/roadmap.md)

## Licença

[CC BY-NC 4.0](LICENSE): pode compartilhar e adaptar com atribuição, sem uso comercial.
