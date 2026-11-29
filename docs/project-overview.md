# Project Overview — `gestao-milhas`

Sistema de gestão de milhas aéreas: cadastro de titulares/programas/contas, compra de lotes, transferências bonificadas, controle de estoque por custo médio, vendas, simuladores e controle de CPFs.

## Stack
- **Backend:** Node.js, TypeScript (`tsx`), Express 5, Prisma ORM (`mysql2`), Zod.
- **Banco de Dados:** MySQL (`prisma/schema.prisma`).
- **Frontend:** Next.js 16 (App Router), React 19, TailwindCSS v4, Axios (`frontend/`).

## Estrutura
- `src/server.ts` — entrada da API Express
- `src/routes/index.ts` — definição de rotas
- `src/controllers/` — `Cadastro`, `Clube`, `Dashboard`, `Estoque`, `Lote`, `Relatorio`, `Simulador`, `Transferencia`, `Venda`
- `src/services/` & `src/middlewares/errorHandler.ts`
- `prisma/` — `schema.prisma` e `migrations/`
- `frontend/src/app/` — páginas (`cadastros`, `cpfs`, `estoque`, `simuladores`, `vendas`)
- `frontend/src/lib/api.ts` — cliente HTTP Axios

## Como rodar e testar
- **Backend dev:** `npm run dev` (raiz)
- **Prisma:** `npx prisma generate` / `npx prisma migrate deploy`
- **Frontend dev:** `cd frontend && npm run dev`
- **Build & lint frontend:** `cd frontend && npm run build && npm run lint`
