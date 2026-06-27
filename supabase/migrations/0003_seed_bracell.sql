-- =====================================================================
-- Seed: destino padrão Bracell
-- =====================================================================
-- A operação entrega madeira na Bracell (cliente de papel/celulose).
-- Este destino é pré-selecionado por padrão no formulário de rotas.
-- =====================================================================

insert into public.destinos (nome, tipo, cidade, ativo)
select 'Bracell', 'cliente', 'Lençóis Paulista', true
where not exists (
  select 1 from public.destinos where nome = 'Bracell'
);
