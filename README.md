# PokéVault

Aplicação web React/Vite com backend Supabase em um único repositório.

## Estrutura

- `frontend/`: página, componentes, estilos e recursos estáticos do site.
- `backend/supabase/`: migrations, Edge Functions, configuração e instruções do Supabase.
- `package.json` e `vite.config.js`: dependências e comandos de desenvolvimento/build na raiz.

## Desenvolvimento

Na raiz do repositório:

```powershell
npm install
npm run dev
```

Para validar ou gerar a versão de produção:

```powershell
npm run build
npm run preview
```

O build é gerado na pasta `dist/`. Para publicar no Vercel, mantenha o Root Directory na raiz do repositório, use `npm run build` e configure `dist` como diretório de saída.

## Backend Supabase

Os comandos do Supabase CLI devem apontar para `backend`, que contém a pasta `supabase/`. Consulte [`backend/supabase/SETUP.md`](backend/supabase/SETUP.md) para instruções de configuração e publicação.
