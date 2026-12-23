# Nota de visão

Cada assento recebe uma nota de 0 a 10, calculada em `src/lib/viewScore.ts` a partir
da posição dos olhos de quem está sentado. A vista 3D usa a mesma geometria.

É uma heurística de demonstração. Ela se inspira em recomendações usuais de salas de
cinema, mas não é uma norma técnica nem foi validada com público. Não considera
cabeças na frente, som ou conforto.

## Geometria

Origem no chão, no centro da tela. `x` é a lateral, `y` a altura e `z` a distância da
tela. Valores em metros, definidos em `src/data/rooms.json`.

| Parâmetro                        | Valor    |
| -------------------------------- | -------- |
| Largura × altura da tela         | 11 × 4,6 |
| Altura da borda inferior da tela | 1,5      |
| Distância da fileira A           | 5        |
| Espaço entre fileiras            | 1,05     |
| Degrau entre fileiras            | 0,3      |
| Largura de cada assento          | 0,6      |
| Altura dos olhos sentado         | 1,15     |

```
x = (número − 9,5) × 0,6
y = índiceDaFileira × 0,3 + 1,15      (A = 0, L = 11)
z = 5 + índiceDaFileira × 1,05
centro da tela = (0; 3,8; 0)
```

## Medidas

- **Distância (d):** distância em linha reta dos olhos ao centro da tela.
- **Ângulo vertical (v):** `atan(|3,8 − y| / z)`, o quanto é preciso levantar ou abaixar
  o olhar.
- **Ângulo horizontal (h):** `atan(|x| / z)`, o quanto o assento está fora do eixo
  central.

## Fórmula

Cada medida vira um valor de 0 a 1:

```
linear(valor, ideal, limite) = clamp((limite − valor) / (limite − ideal), 0, 1)

D = linear(|d − 1,1 × larguraDaTela|, 0, 8)
V = linear(v, 5°, 35°)
H = linear(h, 5°, 45°)

nota = 10 × (0,4·D + 0,3·V + 0,3·H), arredondada para uma casa decimal
```

A distância ideal é 12,1 m (1,1 × a largura da tela) e pesa um pouco mais que cada
ângulo.

## Exemplos

| Assento | Onde fica                | Nota |
| ------- | ------------------------ | ---- |
| A1      | primeira fileira, canto  | 2,5  |
| A9      | primeira fileira, centro | 4,5  |
| H1      | meio da sala, lateral    | 8,1  |
| H9      | meio da sala, centro     | 9,9  |
| L9      | última fileira, centro   | 7,8  |
| L1      | última fileira, canto    | 6,5  |

Os testes da fórmula estão em `src/lib/viewScore.test.ts`.
