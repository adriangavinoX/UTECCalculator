-- =====================================================================
-- Créditos de cada curso
--
-- Se usan para el promedio ponderado de "Mi ciclo": un curso de 4 créditos
-- pesa el doble que uno de 2. Es opcional (vacío = sin dato).
--
-- Cómo instalarlo: Supabase → SQL Editor → pegar este archivo → Run.
-- Se puede volver a correr sin problema.
-- =====================================================================

alter table public.cursos
  add column if not exists creditos smallint;

alter table public.cursos
  drop constraint if exists cursos_creditos_rango;

alter table public.cursos
  add constraint cursos_creditos_rango check (creditos is null or creditos between 1 and 30);
