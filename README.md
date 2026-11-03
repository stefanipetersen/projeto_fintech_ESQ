# ESQ Finance - Frontend (Next.js + React + TypeScript)

Frontend do projeto Fintech, conectado à API REST do backend **ESQ** (Spring Boot + Oracle FIAP).

**Tecnologias:** React, Node.js, TypeScript, Next.js (App Router), Vite (via Vitest, nos testes) e Tailwind CSS.

## Como rodar
1. Instale o [Node.js LTS](https://nodejs.org).
2. Suba o backend ESQ (porta 8080), na versão com `POST /auth/login` e CORS liberado para `http://localhost:3000`.
3. Neste projeto, rode:
```bash
npm install
```
```bash
npm run dev
```
4. Abra `http://localhost:3000`.

O endereço do backend fica em `.env` (`NEXT_PUBLIC_API_URL`, padrão `http://localhost:8080`).

### Testes (Vitest, roda sobre o Vite)
```bash
npm test
```

## Páginas
| Rota | Página | Acesso |
|---|---|---|
| `/login` | Login | público |
| `/cadastro` | Cadastro de usuário | público |
| `/` | Início (resumo financeiro) | logado |
| `/usuarios` | CRUD de usuários (`/usuarios` da API) | logado |
| `/contas` | CRUD de contas do usuário (`/contas`) | logado |
| `/investimentos` | CRUD de investimentos do usuário (`/investimentos`) | logado |
| qualquer outra | Página 404 personalizada (`not-found.tsx`) | público |

Falhas inesperadas mostram a página `error.tsx`. Cada página de CRUD permite consultar (lista e busca por ID), inserir, atualizar e remover.

## Estrutura
```
src/
  app/          rotas do Next (login, cadastro, (app)/ = área logada, not-found, error)
  components/   componentes reutilizáveis (Sidebar, AppShell, CrudPage, DataTable, FormModal...)
  context/      AuthContext (estado e hook useAuth do usuário logado)
  services/     api.ts (fetch) e recursos.ts (chamadas por controller)
  types/        tipos TypeScript das entidades
  utils/        formatação de moeda e data
```
