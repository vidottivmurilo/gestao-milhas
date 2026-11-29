# Regras e Guardrails — `gestao-milhas`

## O que NUNCA fazer / mexer
- **Nunca** faça commit, push ou abra PR para a branch `main` — trabalhe exclusivamente a partir de `develop`.
- **Nunca** commite `.env`, senhas, chaves de API ou altere configurações de banco de produção.
- **Nunca** recrie ou commite pastas locais de skills (`.agents/`, `.claude/`, `.cursor/`, `.devin/`) neste repositório — todas as skills ficam no repositório global.
- **Nunca** altere ou apague migrations já aplicadas em `prisma/migrations/` sem criar uma nova migration.

## Cuidados obrigatórios
- **Cálculo de custo médio:** Vendas reduzem a quantidade em estoque, mas **nunca** devem recalcular/alterar o preço médio unitário restante.
- **Validação de entrada:** Toda rota deve validar payload com `zod` e retornar `400 Bad Request` para entradas inválidas.
- **Economia de tokens:** Leia `docs/project-overview.md` antes de explorar arquivos; use `rg` antes de abrir código.

## O que SEMPRE deve existir no projeto
- `AGENTS.md` na raiz (apenas guardrails).
- `docs/project-overview.md` atualizado (máximo 50 linhas).
- Build/typecheck do frontend (`frontend/`) e testes do backend passando antes de abrir PR.
