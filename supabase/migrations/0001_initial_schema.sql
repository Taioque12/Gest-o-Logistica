-- =====================================================================
-- Plataforma de Logística de Madeira — schema inicial
-- =====================================================================
-- Convenções:
--   * id uuid primary key default gen_random_uuid()
--   * created_at timestamptz default now()
--   * índices em todas as foreign keys e em viagens.status
-- =====================================================================

-- Necessário para gen_random_uuid()
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Fazendas (origem da carga)
-- ---------------------------------------------------------------------
create table if not exists public.fazendas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  cidade text,
  estado text,
  endereco text,
  latitude numeric(10, 6),
  longitude numeric(10, 6),
  responsavel_nome text,
  responsavel_telefone text,
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Destinos (destino da carga — inclui a Bracell)
-- ---------------------------------------------------------------------
create table if not exists public.destinos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  tipo text not null default 'cliente'
    check (tipo in ('serraria', 'deposito', 'porto', 'cliente', 'outro')),
  cidade text,
  endereco text,
  latitude numeric(10, 6),
  longitude numeric(10, 6),
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Caminhões
-- ---------------------------------------------------------------------
create table if not exists public.caminhoes (
  id uuid primary key default gen_random_uuid(),
  placa text not null unique,
  modelo text,
  ano integer,
  capacidade_kg numeric(12, 2),
  capacidade_m3 numeric(12, 2),
  status text not null default 'disponivel'
    check (status in ('disponivel', 'em_rota', 'manutencao', 'inativo')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Motoristas
-- ---------------------------------------------------------------------
create table if not exists public.motoristas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  cpf text not null unique,
  cnh text,
  categoria_cnh text,
  telefone text,
  caminhao_id uuid references public.caminhoes(id) on delete set null,
  status text not null default 'ativo'
    check (status in ('ativo', 'inativo', 'ferias', 'afastado')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Técnicos de logística
-- ---------------------------------------------------------------------
create table if not exists public.tecnicos_logistica (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  telefone text,
  email text,
  area_atuacao text,
  status text not null default 'ativo'
    check (status in ('ativo', 'inativo')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Rotas (fazenda -> destino)
-- ---------------------------------------------------------------------
create table if not exists public.rotas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  fazenda_origem_id uuid references public.fazendas(id) on delete restrict,
  destino_id uuid references public.destinos(id) on delete restrict,
  distancia_km numeric(10, 2),
  tempo_estimado_min integer,
  tecnico_responsavel_id uuid references public.tecnicos_logistica(id) on delete set null,
  ativa boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Viagens
-- ---------------------------------------------------------------------
create table if not exists public.viagens (
  id uuid primary key default gen_random_uuid(),
  rota_id uuid references public.rotas(id) on delete restrict,
  caminhao_id uuid references public.caminhoes(id) on delete set null,
  motorista_id uuid references public.motoristas(id) on delete set null,
  tecnico_id uuid references public.tecnicos_logistica(id) on delete set null,
  tipo_madeira text,
  volume_m3 numeric(12, 2),
  peso_kg numeric(12, 2),
  data_saida_prevista timestamptz,
  data_saida_real timestamptz,
  data_chegada_prevista timestamptz,
  data_chegada_real timestamptz,
  status text not null default 'agendada'
    check (status in ('agendada', 'carregando', 'em_transito', 'entregue', 'cancelada')),
  observacoes text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Checkpoints (rastreamento da viagem)
-- ---------------------------------------------------------------------
create table if not exists public.checkpoints (
  id uuid primary key default gen_random_uuid(),
  viagem_id uuid not null references public.viagens(id) on delete cascade,
  latitude numeric(10, 6),
  longitude numeric(10, 6),
  status text,
  observacao text,
  registrado_em timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Ocorrências
-- ---------------------------------------------------------------------
create table if not exists public.ocorrencias (
  id uuid primary key default gen_random_uuid(),
  viagem_id uuid not null references public.viagens(id) on delete cascade,
  tipo text not null default 'outro'
    check (tipo in ('atraso', 'quebra_mecanica', 'acidente', 'clima', 'outro')),
  descricao text,
  resolvida boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Índices nas foreign keys e em viagens.status
-- ---------------------------------------------------------------------
create index if not exists idx_motoristas_caminhao_id on public.motoristas(caminhao_id);
create index if not exists idx_rotas_fazenda_origem_id on public.rotas(fazenda_origem_id);
create index if not exists idx_rotas_destino_id on public.rotas(destino_id);
create index if not exists idx_rotas_tecnico_responsavel_id on public.rotas(tecnico_responsavel_id);
create index if not exists idx_viagens_rota_id on public.viagens(rota_id);
create index if not exists idx_viagens_caminhao_id on public.viagens(caminhao_id);
create index if not exists idx_viagens_motorista_id on public.viagens(motorista_id);
create index if not exists idx_viagens_tecnico_id on public.viagens(tecnico_id);
create index if not exists idx_viagens_status on public.viagens(status);
create index if not exists idx_checkpoints_viagem_id on public.checkpoints(viagem_id);
create index if not exists idx_ocorrencias_viagem_id on public.ocorrencias(viagem_id);
