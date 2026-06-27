-- =====================================================================
-- Row Level Security
-- =====================================================================
-- Plataforma interna: qualquer usuário autenticado pode ler e escrever.
-- Usuários anônimos não têm acesso.
-- =====================================================================

do $$
declare
  tbl text;
  tables text[] := array[
    'fazendas', 'destinos', 'caminhoes', 'motoristas',
    'tecnicos_logistica', 'rotas', 'viagens', 'checkpoints', 'ocorrencias'
  ];
begin
  foreach tbl in array tables loop
    execute format('alter table public.%I enable row level security;', tbl);

    -- Remove políticas antigas (idempotente)
    execute format('drop policy if exists "authenticated_all_%s" on public.%I;', tbl, tbl);

    -- Acesso total para usuários autenticados
    execute format($f$
      create policy "authenticated_all_%s" on public.%I
        for all
        to authenticated
        using (true)
        with check (true);
    $f$, tbl, tbl);
  end loop;
end $$;
