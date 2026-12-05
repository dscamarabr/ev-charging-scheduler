-- Rode DEPOIS das migrations (0001-0018) no banco do Supabase self-hosted.
-- A migration 0002 agenda os jobs de notificação com URL/chave de
-- placeholder; aqui eles são reagendados apontando para o Kong interno do
-- stack (rede do Coolify), sem passar pela internet.
--
-- Substitua <SERVICE_ROLE_KEY> pela chave service_role do SEU Supabase
-- (Coolify > serviço Supabase > variável SERVICE_SUPABASESERVICE_KEY).
-- Não commite este arquivo preenchido.

select cron.unschedule('notificar-inicio-proximo');
select cron.unschedule('notificar-fim-proximo');

select cron.schedule(
  'notificar-inicio-proximo',
  '* * * * *',
  $$
    select net.http_post(
      url := 'http://supabase-kong:8000/functions/v1/send-push',
      headers := jsonb_build_object('Content-Type', 'application/json',
                                     'Authorization', 'Bearer <SERVICE_ROLE_KEY>'),
      body := jsonb_build_object('tipo', 'inicio')
    )
    where exists (
      select 1 from reserva
       where status = 'confirmada'
         and inicio_previsto between now() and now() + interval '10 minutes'
         and not exists (
           select 1 from notificacao
            where notificacao.reserva_id = reserva.id and notificacao.tipo = 'inicio'
         )
    );
  $$
);

select cron.schedule(
  'notificar-fim-proximo',
  '* * * * *',
  $$
    select net.http_post(
      url := 'http://supabase-kong:8000/functions/v1/send-push',
      headers := jsonb_build_object('Content-Type', 'application/json',
                                     'Authorization', 'Bearer <SERVICE_ROLE_KEY>'),
      body := jsonb_build_object('tipo', 'fim')
    )
    where exists (
      select 1 from reserva
       where status = 'em_andamento'
         and fim_previsto between now() and now() + interval '10 minutes'
         and not exists (
           select 1 from notificacao
            where notificacao.reserva_id = reserva.id and notificacao.tipo = 'fim'
         )
    );
  $$
);

-- Conferir: select jobname, schedule, active from cron.job;
