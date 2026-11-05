# ESQ Finance — Frontend (Next.js + React + TypeScript)

Interface do **ESQ**, um controle financeiro pessoal: contas, gastos (inclusive parcelados e fixos), metas com simulador, relatórios, investimentos e preferências.

Este repositório é o **frontend**. Ele consome a API REST do backend (Spring Boot + Oracle da FIAP), que fica em outro repositório: <https://github.com/stefanipetersen/ESQ>. O README do backend explica também como criar o banco de dados Oracle.

**Tecnologias:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Node.js, Vite (usado pelo Vitest nos testes) e ícones Phosphor.

## Sumário
1. [Início rápido](#1-início-rápido)
2. [Configuração](#2-configuração)
3. [Scripts](#3-scripts)
4. [Telas](#4-telas)
5. [Funcionalidades](#5-funcionalidades)
6. [Estrutura do projeto](#6-estrutura-do-projeto)
7. [Como o código está organizado](#7-como-o-código-está-organizado)
8. [Testes](#8-testes)
9. [Problemas comuns](#9-problemas-comuns)
10. [Requisitos da disciplina](#10-requisitos-da-disciplina)
11. [Limitações](#11-limitações)

---

## 1. Início rápido

1. Instale o [Node.js LTS](https://nodejs.org) (versão 18.17 ou mais nova).
2. **Suba o backend** na porta `8080` (`EsqApplication` no IntelliJ), já com as tabelas criadas no Oracle. Os passos estão no README do backend.
3. Neste projeto, instale as dependências e rode:

```bash
npm install
```

```bash
npm run dev
```

4. Abra **<http://localhost:3000>**, clique em **Criar conta** e depois entre com o e-mail e a senha.
5. Para começar a usar, siga o quadro **Primeiros passos** do Início:
   1. cadastre uma conta em **Contas**;
   2. em **Gastos > Categorias**, clique em **Criar categorias padrão**;
   3. registre o primeiro gasto ou receita.

> **Windows/PowerShell:** se aparecer "a execução de scripts foi desabilitada", rode `npm.cmd run dev` ou use o Prompt de Comando.

## 2. Configuração

O endereço da API fica no arquivo `.env`:

```
NEXT_PUBLIC_API_URL=http://localhost:8080
```

O backend só aceita requisições vindas de `http://localhost:3000`. Se mudar a porta do front, ajuste o `CorsConfig` do backend.

## 3. Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento (porta 3000) |
| `npm run build` | gera a versão de produção e confere os tipos |
| `npm start` | roda a versão gerada pelo `build` |
| `npm test` | roda os testes (Vitest, que usa o Vite) |
| `npm run test:watch` | testes em modo contínuo |

## 4. Telas

| Rota | Tela | Acesso |
|---|---|---|
| `/login` e `/cadastro` | autenticação | público |
| `/` | **Início**: patrimônio, saldo, receitas, despesas, economia, alertas de limite, gastos por categoria, evolução das metas, fluxo de caixa e transações recentes | logado |
| `/transacoes` | receitas e despesas (filtro Todas / Receitas / Despesas e seletor de mês) | logado |
| `/gastos` | despesas do mês, com a aba **Categorias** (limite mensal e cor) | logado |
| `/metas` | visão geral, todas as metas, contribuições e **simulador** | logado |
| `/relatorios` | resumo do mês, gráficos e exportação em CSV | logado |
| `/contas` | contas e, na aba **Transferências**, movimentação entre contas | logado |
| `/investimentos` | investimentos (rendimento em %) | logado |
| `/configuracoes` | perfil, senha, moeda, formato de data, tema claro/escuro, exportar e excluir conta | logado |
| qualquer outra | página 404 personalizada (`not-found.tsx`); falhas inesperadas mostram `error.tsx` | público |

## 5. Funcionalidades

**Lançamentos**
- **Gasto parcelado:** o valor informado é o total; é dividido em uma parcela por mês.
- **Gasto ou receita fixa** (Netflix, salário): o mesmo valor se repete todo mês; o sistema mantém os próximos 12 meses lançados. Ao editar um mês, dá para aplicar a mudança só a ele ou também aos próximos.
- **Filtro por mês:** as listas mostram só o que já aconteceu no mês escolhido; meses futuros aparecem como **Prevista**.
- **Encerrar parcelas ou gasto fixo:** ao excluir, marque "Excluir também os próximos meses".

**Metas**
- Crie metas e contribua; o status (concluída, em andamento, em atraso) é calculado pelo valor e pelo prazo.
- **Simulador:** informe quanto consegue guardar por mês e veja em que mês a meta é atingida, com uma sugestão do valor mensal para chegar no prazo.
- **Meta ligada a uma conta:** as contribuições saem do saldo dela.

**Organização**
- **Categorias** com limite mensal opcional (o Início avisa ao chegar a 80%) e cor para os gráficos.
- **Transferências** entre contas, que não contam como receita nem despesa.

**Facilidades de uso**
- **Tabelas:** busca por texto (ignora acentos), ordenação pelo título da coluna e paginação.
- **Desfazer:** excluir pode ser desfeito por 6 segundos.
- **Início:** comparação com o mês anterior e quadro de primeiros passos.
- **Preferências:** moeda, formato de data e tema escuro valem para todo o app.

## 6. Estrutura do projeto

```
public/                 imagem da tela de login
src/
  app/                  rotas do Next (login, cadastro, (app)/ = área logada, 404 e erro)
  components/           componentes reutilizáveis (menu, tabelas, formulários, gráficos...)
  context/              AuthContext, PreferenciasContext e ToastContext
  services/             api.ts (fetch + erros) e recursos.ts (chamadas de cada controller)
  types/                tipos TypeScript das entidades do backend
  utils/                formatação, categorias, metas, simulação, resumo e tabelas
```

## 7. Como o código está organizado

- **Componentização:** `CrudPage` (consultar, inserir, atualizar e remover) é usado por quase todas as telas; `TransacoesCrud` e `CategoriasCrud` o especializam. `FormModal`, `DataTable`, `ConfirmDialog`, `Modal`, `Tabs`, `SeletorMes` e os gráficos (`DonutChart`, `BarChart`, `AreaChart`) são reutilizados.
- **Props e hooks:** estado local com `useState` e `useEffect`; estado global com `useAuth`, `usePreferencias` e `useToast`.
- **Rotas (SPA):** navegação entre páginas sem recarregar, pelo roteador do Next. Tudo dentro de `app/(app)/` exige login.
- **API:** `services/api.ts` faz as chamadas e transforma os erros do backend em mensagens; `services/recursos.ts` tem um objeto por controller (`contasApi`, `transacoesApi`, `metasApi`...).
- **Login:** o usuário fica em `localStorage` (`esq.usuario`); páginas da área logada redirecionam para `/login` sem ele.
- **Cálculos no front:** simulador de metas, patrimônio, comparação com o mês anterior, alertas de limite e filtro por mês ficam em `utils/` e têm testes.

## 8. Testes

```bash
npm test
```

Cobrem os cálculos e utilitários (formatação, status e simulação de metas, patrimônio, alertas de limite, filtro por mês, busca, ordenação e paginação, preparação dos dados de gasto parcelado e fixo) e o componente de alerta.

## 9. Problemas comuns

| Sintoma | O que fazer |
|---|---|
| "Não foi possível conectar ao servidor" | suba o backend e confira <http://localhost:8080/usuarios> |
| Telas dão erro 500 ou listas vazias | o backend em execução pode ser uma versão antiga; pare e rode de novo a `EsqApplication` |
| `EINVAL ... readlink ... .next` ao rodar `npm run dev` (pasta no OneDrive) | apague a pasta `.next` e rode de novo |
| Porta 3000 ocupada | feche o outro `npm run dev` |
| O seletor de categoria do gasto está vazio | crie categorias em **Gastos > Categorias** (há o botão "Criar categorias padrão") |

## 10. Requisitos da disciplina

| # | Requisito | Onde está |
|---|---|---|
| 1 | Componentização | `src/components/` |
| 2 | Rotas de navegação (SPA) | `src/app/` e o menu lateral (`Sidebar`) |
| 3 | Props e estado (hooks) | componentes e `src/context/` |
| 4 | Página de login | `/login` (e `/cadastro`) |
| 5 | Página inicial e página de erro personalizada | `/` e `not-found.tsx` / `error.tsx` |
| 6 | Páginas para cada controller do backend | Contas, Investimentos, Transações, Gastos, Categorias, Metas, Contribuições, Transferências e Configurações |
| 7 | Consumo da API REST | `src/services/` |

## 11. Limitações

Projeto acadêmico: o login não usa token e a senha é gravada em texto simples no backend. Não use senhas reais.
