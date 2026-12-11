#  Automação E2E com Cypress — SauceDemo

Suíte de testes automatizados end-to-end para o e-commerce de demonstração [SauceDemo](https://www.saucedemo.com/), cobrindo os principais fluxos de autenticação, carrinho de compras e checkout.

![Cypress](https://img.shields.io/badge/Cypress-17202C?style=flat&logo=cypress&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![GitHub Actions](https://github.com/breendo08/saucedemo_cypress_portifolio/actions/workflows/cy.yml/badge.svg)
![Status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow)

![Relatório de testes — 58 testes, 100% de aprovação](relatorio-testes-saucedemo.png)

---

##  Sobre o projeto

Este projeto tem como objetivo demonstrar conhecimento prático em automação de testes E2E, aplicando boas práticas de organização de código, tratamento de falhas reais de aplicação (não só o "caminho feliz") e documentação de bugs encontrados durante a automação.
 
A aplicação testada é o **SauceDemo**, um e-commerce fictício criado especificamente para prática de automação, com cenários conhecidos de login, produtos, carrinho e checkout — incluindo usuários propositalmente "quebrados" (`locked_out_user`, `problem_user`, `performance_glitch_user`) usados para simular bugs reais.
 
## Tecnologias utilizadas
 
- [Cypress](https://www.cypress.io/) — framework de automação E2E
- JavaScript
- Node.js
- [GitHub Actions](https://github.com/features/actions) — pipeline de CI/CD
- [Mochawesome](https://github.com/adamgruber/mochawesome) — geração de relatório de evidências

## Cenários cobertos
 
| Área | Cenário | Status |
|---|---|---|
| Login | Login com credenciais válidas | ✔️ |
| Login | Login com usuário bloqueado (`locked_out_user`) | ✔️ |
| Login | Login com senha/usuário inválido | ✔️ |
| Login | Validação de campos obrigatórios (usuário/senha em branco) | ✔️ |
| Login | Fechar mensagem de erro | ✔️ |
| Login | Login com `performance_glitch_user` | ✔️ |
| Login | Logout via menu lateral | ✔️ |
| Login | Bloqueio de acesso direto sem autenticação | ✔️ |
| Inventário | Listagem dos 6 produtos (nome, preço, imagem) | ✔️ |
| Inventário | Ordenação por nome (A-Z / Z-A) | ✔️ |
| Inventário | Ordenação por preço (menor-maior / maior-menor) | ✔️ |
| Inventário | Navegação para detalhes do produto | ✔️ |
| Inventário | Adicionar/remover produto (individual e múltiplo) | ✔️ |
| Inventário | Bug conhecido: imagem quebrada do `problem_user` | ✔️ |
| Carrinho | Exibição correta dos itens (nome, preço, quantidade) | ✔️ |
| Carrinho | Remover item(ns) do carrinho | ✔️ |
| Carrinho | Carrinho vazio | ✔️ |
| Carrinho | Navegação (Continue Shopping / Checkout) | ✔️ |
| Carrinho | Persistência de itens ao navegar | ✔️ |
| Checkout | Preenchimento válido → overview | ✔️ |
| Checkout | Validação de campos obrigatórios (nome, sobrenome, CEP) | ✔️ |
| Checkout | Cálculo de subtotal, taxa e total | ✔️ |
| Checkout | Finalização da compra | ✔️ |
| Checkout | Cancelamento em cada etapa (step one / step two) | ✔️ |
| Checkout | Fluxo com múltiplos produtos | ✔️ |
| Menu Lateral | Abrir/fechar menu | ✔️ |
| Menu Lateral | Navegação (All Items, About, Reset App State, Logout) | ✔️ |
| Menu Lateral | Ordem dos links no menu | ✔️ |
| End-to-End | Fluxo completo: login → compra → logout | ✔️ |
| End-to-End | Fluxo com múltiplos produtos e valores finais | ✔️ |
| End-to-End | Bloqueio de acesso direto a todas as páginas protegidas | ✔️ |
| End-to-End | Reautenticação (logout + login novamente) | ✔️ |

## Tecnologias utilizadas
 
- [Cypress](https://www.cypress.io/) — framework de automação E2E
- JavaScript
- Node.js
- [GitHub Actions](https://github.com/features/actions) — pipeline de CI/CD
- [Mochawesome](https://github.com/adamgruber/mochawesome) — geração de relatório de evidências


##  Estrutura do projeto

```
.github/
└── workflows
    └──cy.yml
cypress/
├── e2e/
│   ├── auth/
│   │   ├── login.cy.js          # Cenários de login (Login, logout, validações e acesso sem autenticação)
|   └── checkout/
│       └── checkout.cy.js # Formulário, overview, finalização, cancelamento
|   └── e2e/
│       └── e2e.cy.js # Fluxos completos ponta a ponta
|   └── menu/
│       └── menu.cy.js # Menu lateral (hambúrguer)
│   ├── produtos
│   │   └── carrinho.cy.js           # Carrinho: adicionar, remover, navegação
        ├── produto.cy.js      # Listagem, ordenação, carrinho a partir do inventário
│   
└── support/
    ├── commands.js              # Comandos customizados reutilizáveis
    └── e2e.js

```

### Por que essa organização
 
- **Separação por funcionalidade** (`login`, `produto`, `carrinho`, `checkout`, `menu`, `e2e`) mantém os arquivos pequenos, fáceis de localizar e alinhados à forma como a aplicação é dividida.
- Cenários **end-to-end** ficam isolados dos testes funcionais isolados, deixando claro o que testa uma tela específica e o que testa um fluxo completo do usuário.

##  Como rodar o projeto localmente

### Pré-requisitos

- [Node.js](https://nodejs.org/) instalado (versão 18 ou superior)

### Instalação

```bash
# Clone o repositório
git clone https://github.com/breendo08/saucedemo_cypress_portifolio

# Acesse a pasta do projeto
cd saucedemo_cypress_portifolio

# Instale as dependências
npm install
```

### Executando os testes
 
```bash
# Abrir o Cypress em modo interativo (com navegador visível)
npx cypress open
 
# Rodar todos os testes em modo headless (terminal)
npx cypress run
 
# Rodar uma suíte específica
npx cypress run --spec "cypress/e2e/login.cy.js"
npx cypress run --spec "cypress/e2e/produto.cy.js"
npx cypress run --spec "cypress/e2e/carrinho.cy.js"
npx cypress run --spec "cypress/e2e/checkout.cy.js"
npx cypress run --spec "cypress/e2e/menu.cy.js"
npx cypress run --spec "cypress/e2e/e2e.cy.js"
```
## CI/CD — Execução automática
 
Este projeto possui um pipeline configurado com **GitHub Actions** que executa toda a suíte de testes automaticamente a cada `push` ou `pull request` para a branch `main`.
 
O workflow está definido em [`.github/workflows/cy.yml`](.github/workflows/cy.yml) e realiza:
 
1. Instalação das dependências
2. Execução de todos os testes Cypress em modo headless
3. Geração do relatório de evidências (Mochawesome)
4. Upload do relatório como artefato da execução
O status da última execução pode ser visto no badge no topo deste README.
 
## Relatório de evidências
 
Os resultados de cada execução são documentados com **Mochawesome**, gerando um relatório em HTML com:
 
- Resultado individual de cada teste (passou/falhou)
- Tempo de execução por cenário
- Screenshots automáticos dos testes que falharam
Para gerar o relatório localmente:
 
```bash
npx cypress run --reporter mochawesome --reporter-options reportDir=cypress/reports,overwrite=false,html=true,json=true
```
 
O relatório é gerado na pasta `cypress/reports` e pode ser aberto diretamente no navegador.
 
> Em execuções via GitHub Actions, o relatório fica disponível como artefato — acesse a aba **Actions** do repositório, selecione a execução desejada e baixe o arquivo gerado.

## Bugs encontrados
 
Durante a automação, foram identificados comportamentos inconsistentes na aplicação (proposital, dado que o SauceDemo é um ambiente de testes). Cada bug identificado gera:
 
1. Um teste de regressão na própria suíte, documentando o comportamento real
2. Uma issue no GitHub, com passos de reprodução e evidência técnica
| Bug | Usuário afetado | Issue |
|---|---|---|
| Imagem de produto quebrada (404) no inventário | `problem_user` | [#1](https://github.com/breendo08/saucedemo_cypress_portifolio/issues/1) |

## Próximos passos
 
- [x] Integração com GitHub Actions para execução automática em cada push
- [x] Geração de relatório de evidências com Mochawesome
- [x] Cobertura completa: login, inventário, carrinho, checkout, menu lateral e fluxos end-to-end
- [x] Documentação de bugs encontrados durante a automação
- [ ] Cobertura de cenários com `cy.intercept()` para testes de contrato de API
- [ ] Page Object Model para reduzir duplicação de seletores

Projeto criado para fins de estudo e portfólio.

---

Desenvolvido por **[Brendo Dias]** — [LinkedIn](https://www.linkedin.com/in/brendo-dias-arag%C3%A3o-85323031/?skipRedirect=true) · [GitHub](https://github.com/breendo08)
