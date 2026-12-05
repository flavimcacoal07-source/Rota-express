create or replace function public.update_advance_settlement(
  p_settlement_id uuid,
  p_advance_id uuid,
  p_amount_applied numeric,
  p_settled_at date default current_date,
  p_trip_id uuid default null
)
returns uuid
language plpgsql
set search_path = ''
as $function$
declare
  v_current_advance_id uuid;
  v_target_driver_id uuid;
  v_advance_amount numeric;
  v_already_applied numeric;
begin
  if auth.uid() is null then
    raise exception 'Autenticação necessária.' using errcode = '42501';
  end if;

  if not private.is_gestor() then
    raise exception 'Acesso restrito ao gestor.' using errcode = '42501';
  end if;

  if p_settlement_id is null or p_advance_id is null then
    raise exception 'Informe o acerto e o adiantamento.' using errcode = '22023';
  end if;

  if p_amount_applied is null or p_amount_applied <= 0 then
    raise exception 'O valor do abatimento deve ser maior que zero.';
  end if;

  select s.advance_id
    into v_current_advance_id
    from public.advance_settlements s
   where s.id = p_settlement_id
   for update;

  if not found then
    raise exception 'Acerto não encontrado.';
  end if;

  perform 1
    from public.driver_advances a
   where a.id in (v_current_advance_id, p_advance_id)
   order by a.id
   for update;

  select a.driver_id, a.amount
    into v_target_driver_id, v_advance_amount
    from public.driver_advances a
   where a.id = p_advance_id;

  if not found then
    raise exception 'Adiantamento não encontrado.';
  end if;

  if p_trip_id is not null and not exists (
    select 1
      from public.trips t
     where t.id = p_trip_id
       and t.driver_id = v_target_driver_id
  ) then
    raise exception 'A viagem selecionada não pertence ao motorista do adiantamento.';
  end if;

  select coalesce(sum(s.amount_applied), 0)
    into v_already_applied
    from public.advance_settlements s
   where s.advance_id = p_advance_id
     and s.id <> p_settlement_id;

  if v_already_applied + p_amount_applied > v_advance_amount then
    raise exception 'O abatimento ultrapassa o saldo disponível deste adiantamento.';
  end if;

  update public.advance_settlements
     set advance_id = p_advance_id,
         trip_id = p_trip_id,
         driver_id = v_target_driver_id,
         amount_applied = p_amount_applied,
         settled_at = coalesce(p_settled_at, current_date)
   where id = p_settlement_id;

  return p_settlement_id;
end;
$function$;

revoke all on function public.update_advance_settlement(uuid, uuid, numeric, date, uuid) from public;
revoke all on function public.update_advance_settlement(uuid, uuid, numeric, date, uuid) from anon;
grant execute on function public.update_advance_settlement(uuid, uuid, numeric, date, uuid) to authenticated;
