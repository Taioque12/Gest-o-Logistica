# 🌲 Plataforma de Logística de Madeira

Sistema web para **gestão logística de caminhões de madeira** — do cadastro de
fazendas (origem) até a entrega na **Bracell** (destino), passando pela gestão
de frota, equipes, rotas e acompanhamento das viagens.

## 🚀 Produção

- **Frontend (Vercel):** [https://gest-o-logistica-psi.vercel.app](https://gest-o-logistica-psi.vercel.app)
- **Backend (Supabase):** Configurado e com banco de dados no ar.

## Stack

- **Frontend:** [Vite](https://vitejs.dev/) + [React](https://react.dev/) (JavaScript)
- **Estilo:** [Tailwind CSS](https://tailwindcss.com/)
- **Backend / Banco:** [Supabase](https://supabase.com/) (PostgreSQL + Auth)
- **Deploy:** [Vercel](https://vercel.com/)
- **Roteamento:** React Router
- **Datas:** date-fns

## Funcionalidades

1. **Dashboard** — viagens em trânsito, viagens do dia, caminhões disponíveis e
   ocorrências abertas, com indicadores semáforo (no prazo / atenção / atrasado).
2. **Fazendas** — CRUD completo, com dados de localização.
3. **Destinos** — CRUD (a **Bracell** já vem cadastrada via seed).
4. **Caminhões** — CRUD com controle de status.
5. **Motoristas** — CRUD, com vínculo a um caminhão.
6. **Técnicos de logística** — CRUD.
7. **Rotas** — ligação fazenda → destino (Bracell pré-selecionada), com técnico responsável.
8. **Viagens** — criação e acompanhamento (carga, equipe, datas, status).
9. **Acompanhamento da viagem** — detalhe com checkpoints e ocorrências.

## Estrutura do projeto

```
src/
├── components/        # Componentes reutilizáveis (Layout, Sidebar, DataTable, CrudPage...)
├── pages/             # Telas (Dashboard, Fazendas, Viagens, ...)
├── hooks/             # useAuth, useSupabaseTable
└── lib/               # Cliente Supabase, constantes e formatadores
supabase/
└── migrations/        # Schema, RLS e seed da Bracell
```

## Pré-requisitos

- Node.js 18+
- Um projeto Supabase (URL + anon key)

## Configuração local

1. **Instale as dependências:**

   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente.** Copie o exemplo e preencha:

   ```bash
   cp .env.example .env
   ```

   ```env
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-anon-key
   ```

   > Os valores ficam em **Supabase Dashboard → Project Settings → API**.

3. **Rode o projeto:**

   ```bash
   npm run dev
   ```

   Acesse http://localhost:5173.

## Banco de dados (migrations)

As migrations estão em [`supabase/migrations`](./supabase/migrations) e devem
ser aplicadas na ordem:

| Arquivo | Descrição |
| --- | --- |
| `0001_initial_schema.sql` | Tabelas, foreign keys e índices |
| `0002_rls_policies.sql` | Row Level Security (acesso para usuários autenticados) |
| `0003_seed_bracell.sql` | Insere o destino padrão **Bracell** |

Aplique de uma destas formas:

- **SQL Editor do Supabase:** cole o conteúdo de cada arquivo, na ordem, e execute.
- **Supabase CLI:**

  ```bash
  supabase link --project-ref <seu-ref>
  supabase db push
  ```

### Autenticação

O login usa **Supabase Auth (e-mail/senha)**. Como não há tela de cadastro
público, crie os usuários em **Supabase Dashboard → Authentication → Users →
Add user**. Para testes, é prático desativar a confirmação de e-mail em
**Authentication → Providers → Email**.

## Deploy na Vercel

1. Faça push do repositório para o GitHub.
2. Em [vercel.com](https://vercel.com), importe o repositório.
3. A Vercel detecta o Vite automaticamente (veja `vercel.json`):
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Em **Settings → Environment Variables**, adicione:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Faça o deploy. O `vercel.json` já contém o rewrite de SPA para o
   React Router funcionar em qualquer rota.

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção (`dist/`) |
| `npm run preview` | Pré-visualiza o build local |
| `npm run lint` | Lint do código |

## Modelo de dados

`fazendas`, `destinos`, `caminhoes`, `motoristas`, `tecnicos_logistica`,
`rotas`, `viagens`, `checkpoints`, `ocorrencias`. Todas com
`id uuid` (PK) e `created_at timestamptz`. Detalhes em
[`supabase/migrations/0001_initial_schema.sql`](./supabase/migrations/0001_initial_schema.sql).
