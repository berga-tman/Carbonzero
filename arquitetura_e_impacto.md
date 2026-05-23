# Arquitetura do Sistema e Impacto Socioambiental - Carbonzero

Este documento detalha as escolhas arquiteturais do projeto Carbonzero, descreve como ferramentas dessa natureza geram impactos positivos na sociedade e elenca os principais aprendizados decorrentes do desenvolvimento deste software.

## 1. Arquitetura do Sistema

O Carbonzero foi concebido sob a filosofia de desenvolvimento web puro (Vanilla Stack), priorizando velocidade de carregamento, facilidade de manutencao e maxima independencia de dependencias externas.

### Componentes de Software

- Estrutura (HTML5): Utiliza tags semanticas de acessibilidade (header, main, section, aside, footer) e define controles de formulario nativos (como sliders de alcance e botoes interativos) para capturar as acoes do usuario sem adicionar sobrecarga de renderizacao.
- Estilizacao (CSS3): Define um sistema de design centralizado em variaveis de escopo global. A estetica Dark Neon e alcancada atraves de composicoes de fundo pretas com desfoques suaves (glassmorphism) e efeitos de brilho em neon ativados via sombras de texto e caixa. A responsividade foi desenhada com CSS Grid e Flexbox, garantindo adaptacao a celulares e monitores de alta resolucao.
- Logica e Estado (JavaScript): O aplicativo mantem um unico objeto de estado (state) em memoria que contem o perfil atual de consumo do usuario. Cada interacao dispara uma atualizacao nesse objeto, acionando o ciclo de recalculo e redesenho da interface.

### Fluxo de Dados e Calculo Dinamico

```
[Inputs do Usuario] -> [Atualizacao do Estado] -> [Funcao de Calculo] -> [Uso de Coeficientes] -> [Atualizacao da UI]
                                                                                                        |
                                                                                                        +--> Grafico SVG
                                                                                                        +--> Painel de Dicas
```

1. Captura: Ao mover um slider ou selecionar uma opcao, o evento correspondente atualiza a respectiva propriedade do objeto state.
2. Calculo: A funcao central executa formulas especificas de emissao multiplicando os dados de consumo (km, kWh, botijoes) por coeficientes cientificos de emissao de CO2 equivalente por ano.
3. Renderizacao do Grafico SVG: Para exibir a participacao de cada setor de forma grafica sem bibliotecas pesadas de terceiros (como Chart.js), a aplicacao manipula diretamente as propriedades do elemento circulo do SVG. Atraves das diretrizes stroke-dasharray (comprimento do arco) e stroke-dashoffset (posicionamento de inicio do arco), os arcos das quatro categorias sao desenhados sequencialmente em um anel de 360 graus.
4. Painel de Dicas: Um motor de recomendacoes analisa qual categoria gerou a maior emissao e filtra um banco de dicas personalizadas para priorizar sugestoes que realmente faram diferenca no dia a dia daquele usuario.

---

## 2. Como o Impacto do Site Pode Ser Positivo

Calculadoras de pegada de carbono desempenham um papel crucial no combate as mudancas climaticas atraves de tres pilares de impacto positivo:

### Conscientizacao com Base em Dados
Muitas pessoas desejam reduzir sua pegada ambiental, mas nao sabem por onde comecar ou nao compreendem a escala de suas acoes cotidianas. Ao ver emissoes expressas em numeros exatos (como toneladas de CO2 ao ano), o usuario deixa de ver o impacto ecologico como algo abstrato.

### Equivalencia Visual e Humanizacao do Impacto
A métrica de CO2 pode ser dificil de compreender intuitivamente para o público leigo. O Carbonzero converte a pegada diretamente em arvores necessarias para neutralizacao anual. Dizer a alguem que ela precisa plantar 150 arvores por ano para neutralizar suas acoes cotidianas cria uma conexao imediata com a natureza e com a necessidade de regeneracao ambiental.

### Direcionamento de Acoes Praticas (Nudging)
Ao inves de apresentar apenas dados estaticos, o site sugere acoes recomendadas personalizadas baseadas nos maiores focos de emissao do usuario. Se a alimentacao for o fator mais pesado, o sistema sugere a adocao da Segunda Sem Carne; se for o uso do carro, recomenda o uso de combustiveis alternativos como o etanol. Isso simplifica a tomada de decisao do usuario final.

---

## 3. O Que e Possivel Aprender com Este Projeto

A construcao e analise do Carbonzero proporciona conhecimentos tecnicos e teoricos fundamentais:

### Aprendizado Tecnico (Desenvolvimento Web)
- Manipulacao Direta do DOM: Entendimento profundo do ciclo de eventos do navegador, permitindo a sincronizacao de valores inseridos com o que e exibido na tela sem usar frameworks como React ou Vue.
- Engenharia de Graficos com SVG: Demonstracao de que e possivel criar graficos circulares dinamicos, responsivos e extremamente leves usando apenas equacoes geometricas basicas (como circunferencia C = 2 * PI * R) e propriedades CSS de contorno.
- UI/UX Avançada com CSS Vanila: Pratica com tecnicas de design modernas, tais como glassmorphism (efeito de vidro jateado via backdrop-filter), sombras projetadas com efeito de glow neon e transicoes de abas suaves via animacoes de opacidade.

### Aprendizado Teorico (Sustentabilidade e Ciencia do Clima)
- Fatores de Emissao de Gases do Efeito Estufa: Compreensao de que diferentes combustiveis e habitos possuem pesos drasticamente distintos nas emissoes globais (por exemplo, a diferenca de emissao entre gasolina e eletricidade).
- Matrizes Energeticas: Entendimento de como o tipo de matriz eletrica de um pais altera o impacto do uso de eletricidade e de carros eletricos (no Brasil, a geracao e predominantemente renovavel, o que reduz o coeficiente de carbono em relacao a matrizes baseadas em carvao).
- Protocolos de Relato de Carbono: Familiaridade basica com as logicas utilizadas por corporacoes no GHG Protocol para mensurar emissoes diretas e indiretas de escopo.
