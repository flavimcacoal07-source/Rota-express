create or replace function public.submit_trip(p_trip_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_trip public.trips%rowtype;
  v_driver_id uuid;
  v_is_manager boolean;
  v_previous_status public.trip_status;
  v_vehicle record;
begin
  if auth.uid() is null then
    raise exception 'Autenticação necessária.' using errcode = '42501';
  end if;

  v_is_manager := private.is_gestor();
  v_driver_id := private.current_driver_id();

  select t.* into v_trip from public.trips t where t.id = p_trip_id for update;
  if not found then raise exception 'Viagem não encontrada.' using errcode = 'P0002'; end if;
  if not v_is_manager and (v_driver_id is null or v_trip.driver_id <> v_driver_id) then
    raise exception 'Acesso restrito à própria viagem.' using errcode = '42501';
  end if;
  if v_trip.created_by <> auth.uid() then
    raise exception 'Somente o autor da viagem pode enviá-la.' using errcode = '42501';
  end if;
  if v_trip.status not in ('rascunho'::public.trip_status, 'devolvida'::public.trip_status) then
    raise exception 'Somente viagens em rascunho ou devolvidas podem ser enviadas.' using errcode = '22023';
  end if;
  if nullif(btrim(v_trip.origin_city), '') is null
     or nullif(btrim(v_trip.destination_city), '') is null
     or v_trip.origin_state !~ '^[A-Z]{2}$'
     or v_trip.destination_state !~ '^[A-Z]{2}$'
     or v_trip.trip_date is null or v_trip.freight_gross < 0
     or v_trip.toll_mode is null
     or (v_trip.toll_mode = 'a_parte'::public.toll_payment and v_trip.toll_amount is not null)
     or (v_trip.toll_mode = 'por_conta_da_empresa'::public.toll_payment and (v_trip.toll_amount is null or v_trip.toll_amount < 0)) then
    raise exception 'Complete os dados obrigatórios da viagem antes de enviar.' using errcode = '22023';
  end if;

  select tv.truck_id, tv.trailer_id into v_vehicle
    from public.trip_vehicles tv where tv.trip_id = p_trip_id
   order by tv.created_at desc limit 1;
  if not found or v_vehicle.truck_id is null then
    raise exception 'Vincule um caminhão à viagem antes de enviar.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.drivers d where d.id = v_trip.driver_id and d.active) then
    raise exception 'O motorista da viagem está inativo ou não existe.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.trucks tr where tr.id = v_vehicle.truck_id and tr.active) then
    raise exception 'O caminhão da viagem está inativo ou não existe.' using errcode = '22023';
  end if;
  if v_vehicle.trailer_id is not null and not exists (
    select 1 from public.trailers tr where tr.id = v_vehicle.trailer_id and tr.active
  ) then
    raise exception 'A carreta da viagem está inativa ou não existe.' using errcode = '22023';
  end if;

  v_previous_status := v_trip.status;
  update public.trips
     set status = 'pendente'::public.trip_status,
         submitted_at = now(), returned_reason = null, updated_at = now()
   where id = p_trip_id;
  insert into public.trip_reviews (trip_id, reviewer_id, previous_status, new_status, reason)
  values (p_trip_id, auth.uid(), v_previous_status, 'pendente'::public.trip_status, null);
  return p_trip_id;
end;
$function$;

drop policy if exists trip_reviews_driver_submit_own on public.trip_reviews;
create policy trip_reviews_driver_submit_own
on public.trip_reviews for insert to authenticated
with check (
  reviewer_id = (select auth.uid())
  and new_status = 'pendente'::public.trip_status
  and previous_status in ('rascunho'::public.trip_status, 'devolvida'::public.trip_status)
  and exists (
    select 1 from public.trips t
     where t.id = trip_reviews.trip_id
       and t.driver_id = (select private.current_driver_id())
       and t.created_by = (select auth.uid())
       and t.status = 'pendente'::public.trip_status
  )
);
