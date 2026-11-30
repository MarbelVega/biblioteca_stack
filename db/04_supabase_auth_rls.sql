-- =====================================================================
--  04 · Integración con Supabase Auth + RLS + funciones transaccionales
--  Ejecutar DESPUÉS de 01, 02 y 03. Es idempotente.
--  IMPORTANTE: si vuelve a correr el seed (01), ejecute de nuevo 03 y 04
--  (el seed recrea las tablas y pierde RLS y las FK de app_user).
-- =====================================================================

-- 1. app_user pasa a ser el "perfil" de auth.users (Supabase Auth)
alter table app_user add column if not exists auth_user_id  uuid unique;
alter table app_user add column if not exists id_estudiante integer
  references estudiante(id_estudiante) on delete set null;
create index if not exists idx_app_user_estudiante on app_user (id_estudiante);

-- refresh_token (02) ya no se usa: Supabase Auth gestiona las sesiones.
-- Se conserva para no romper el script 02; puede eliminarla si lo desea:
--   drop table if exists refresh_token;

-- 2. RLS: todas las tablas bloqueadas para anon/authenticated.
--    La app accede solo desde el servidor con la service_role key
--    (que ignora RLS) tras validar la sesión y el rol.
alter table carrera            enable row level security;
alter table tipo_usuario       enable row level security;
alter table estudiante         enable row level security;
alter table editorial          enable row level security;
alter table autor              enable row level security;
alter table categoria          enable row level security;
alter table libro              enable row level security;
alter table libro_autor        enable row level security;
alter table prestamo           enable row level security;
alter table app_user           enable row level security;
alter table refresh_token      enable row level security;
alter table solicitud_prestamo enable row level security;
-- (sin políticas = denegado por defecto para las claves públicas)

-- 3. Funciones transaccionales (bloqueo de fila para evitar carreras)

create or replace function crear_prestamo(p_estudiante int, p_libro int)
returns int language plpgsql security definer set search_path = public as $$
declare v_id int;
begin
  perform 1 from libro where id_libro = p_libro and disponible for update;
  if not found then
    raise exception 'El libro no está disponible' using errcode = 'P0001';
  end if;
  insert into prestamo(id_estudiante, id_libro) values (p_estudiante, p_libro)
    returning id_prestamo into v_id;
  update libro set disponible = false where id_libro = p_libro;
  return v_id;
end $$;

create or replace function devolver_prestamo(p_prestamo int)
returns void language plpgsql security definer set search_path = public as $$
declare v_libro int;
begin
  update prestamo set estado = 'devuelto', fecha_devolucion = current_date
   where id_prestamo = p_prestamo and estado in ('prestado','vencido')
   returning id_libro into v_libro;
  if v_libro is null then
    raise exception 'El préstamo no existe o ya fue cerrado' using errcode = 'P0001';
  end if;
  update libro set disponible = true where id_libro = v_libro;
end $$;

create or replace function aprobar_solicitud(p_solicitud int, p_user uuid, p_nota text default null)
returns int language plpgsql security definer set search_path = public as $$
declare s solicitud_prestamo%rowtype; v_prestamo int;
begin
  select * into s from solicitud_prestamo where id_solicitud = p_solicitud for update;
  if not found then
    raise exception 'La solicitud no existe' using errcode = 'P0002';
  end if;
  if s.estado <> 'pendiente' then
    raise exception 'La solicitud ya fue resuelta' using errcode = 'P0001';
  end if;
  v_prestamo := crear_prestamo(s.id_estudiante, s.id_libro);
  update solicitud_prestamo
     set estado = 'aprobada', fecha_resolucion = now(), id_prestamo = v_prestamo,
         resuelto_por = p_user, nota = coalesce(p_nota, nota)
   where id_solicitud = p_solicitud;
  return v_prestamo;
end $$;

-- Solo la service_role puede ejecutarlas
revoke all on function crear_prestamo(int,int)            from public, anon, authenticated;
revoke all on function devolver_prestamo(int)             from public, anon, authenticated;
revoke all on function aprobar_solicitud(int,uuid,text)   from public, anon, authenticated;
grant execute on function crear_prestamo(int,int)          to service_role;
grant execute on function devolver_prestamo(int)           to service_role;
grant execute on function aprobar_solicitud(int,uuid,text) to service_role;
