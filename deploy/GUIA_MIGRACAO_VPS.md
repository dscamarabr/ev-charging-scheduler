# Migração do Grand Soleil para a VPS (Coolify)

Destino: frontend estático (nginx) + Supabase self-hosted, ambos no Coolify,
no mesmo servidor do milhasApp. Domínios sugeridos:

| Serviço | Domínio | DNS (hPanel, registro A → 189.24.36.150) |
|---|---|---|
| Frontend | https://reservas.slothcode.io | `reservas` |
| Supabase (API/Auth/Functions via Kong) | https://api-reservas.slothcode.io | `api-reservas` |

> O Supabase tem **Postgres próprio** dentro do stack (imagem `supabase/postgres`,
> com roles, schema `auth`, `pg_cron` e `pg_net`). Não use o `postgres-principal`
> compartilhado. Consumo esperado: ~2,5–3 GB de RAM. Antes de começar, confira
> `free -h` na VPS (8 GB, com milhasApp, Adega, portfólio e Coolify rodando).

## 0. Antes de começar (nuvem ainda no ar)

- Anote os valores atuais no Supabase Cloud: SMTP (host, porta, usuário, remetente),
  VAPID (pública/privada/subject), SITE_URL.
- Rode a limpeza de dados de teste que combinamos (reserva, alerta, push_subscription)
  **antes** do dump, para não migrar lixo.
- Faça um dump de segurança: `supabase db dump` ou `pg_dump` completo.

## 1. DNS

hPanel → DNS do slothcode.io: criar `reservas` e `api-reservas` (A → 189.24.36.150).
Sem AAAA, como no resto do domínio. Atualizar a tabela do `infraestrutura.md`.

## 2. Supabase no Coolify

1. Projeto novo no Coolify: **Grand Soleil**.
2. New Resource → Services → **Supabase**.
3. Domínios do serviço: Kong → `https://api-reservas.slothcode.io`.
   O Studio fica atrás do Kong com basic auth (usuário/senha das variáveis do
   serviço). Guarde essas credenciais no gerenciador de senhas.
4. Variáveis do serviço (Environment Variables):

| Variável | Valor |
|---|---|
| `GOTRUE_SITE_URL` | `https://reservas.slothcode.io` |
| `ADDITIONAL_REDIRECT_URLS` | `https://reservas.slothcode.io/**` |
| `DISABLE_SIGNUP` | `true` (o app não tem "criar conta"; contas só pela function `unidades`) |
| `ENABLE_EMAIL_AUTOCONFIRM` | `false` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_ADMIN_EMAIL`, `SMTP_SENDER_NAME` | os mesmos da nuvem |
| `MAILER_TEMPLATES_INVITE` | `https://reservas.slothcode.io/email/invite.html` (depois do passo 5) |
| `MAILER_SUBJECTS_INVITE` | o assunto atual do convite |

5. **Validade do convite (24 h):** o template do Coolify não expõe `GOTRUE_MAILER_OTP_EXP`.
   Edite o compose do serviço (Edit Compose File) e acrescente no serviço
   `supabase-auth`, em `environment`:
   ```
   - GOTRUE_MAILER_OTP_EXP=86400
   ```
6. **Edge Functions:** no serviço `supabase-edge-functions`, em `environment`, acrescente
   (valores do gerenciador de senhas / nuvem):
   ```
   - VAPID_PUBLIC_KEY=...
   - VAPID_PRIVATE_KEY=...
   - VAPID_SUBJECT=mailto:...
   - SITE_URL=https://reservas.slothcode.io
   ```
   `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` o template já injeta.
7. Deploy. Aguarde todos os containers ficarem healthy.

> Atenção ao `SUPABASE_URL` dentro das functions: é `http://supabase-kong:8000` (interno).
> A function `unidades` monta link de convite com `SITE_URL` (já cobre) e usa
> `auth.admin` pelo URL interno, o que funciona.

## 3. Schema (migrations 0001–0018)

Pegue a string de conexão do banco do novo Supabase (Coolify → serviço → `supabase-db`;
a porta 5432 não é pública — rode na VPS via `docker exec`). Na VPS:

```bash
# copie as migrations para a VPS (do seu PC, PowerShell):
scp -r supabase/migrations daniel@srv2223673.hstgr.cloud:~/gs-migrations

# na VPS:
DB=$(docker ps --format '{{.Names}}' | grep supabase-db)
for f in ~/gs-migrations/*.sql; do
  echo "== $f"
  docker exec -i "$DB" psql -U postgres -d postgres -v ON_ERROR_STOP=1 < "$f" || break
done
```

Depois agende as notificações apontando para o Kong interno (edite a chave antes):

```bash
docker exec -i "$DB" psql -U postgres -d postgres < cron-notificacoes-vps.sql
```

Se a 0002 falhar por `pg_cron`: confira com `docker exec -it "$DB" psql -U postgres -c "select name from pg_available_extensions where name in ('pg_cron','pg_net')"`.

## 4. Dados (mantendo logins dos moradores)

A ordem importa: `auth` primeiro (há FK de `membro_unidade.auth_user_id`), depois o `public`.

```bash
# a partir de uma máquina com acesso ao banco da NUVEM (string do pooler/direct):
CLOUD="postgresql://postgres:<SENHA>@<host-cloud>:5432/postgres"

pg_dump "$CLOUD" --data-only --inserts --on-conflict-do-nothing \
  -t auth.users -t auth.identities > auth.sql

pg_dump "$CLOUD" --data-only --inserts --on-conflict-do-nothing \
  -t public.unidade -t public.membro_unidade -t public.ponto_carregamento \
  -t public.configuracao_global > public.sql
```

Envie `auth.sql` e `public.sql` para a VPS (scp) e restaure:

```bash
docker exec -i "$DB" psql -U postgres -d postgres < ~/auth.sql
docker exec -i "$DB" psql -U postgres -d postgres < ~/public.sql
```

- `configuracao_global` já tem 1 linha criada pela 0001: o `on-conflict-do-nothing` a preserva.
  Depois confira horários/limite semanal na tela Configurações.
- Moradores mantêm a senha (o hash vai junto no `auth.users`).
- Reservas/alertas **não** migram (zerados de propósito).
- `push_subscription` não migra: cada aparelho se reinscreve ao abrir o app.
- Os JWTs emitidos pela nuvem deixam de valer (outro `JWT_SECRET`): todos precisarão
  fazer login de novo uma vez.

## 5. Functions

Copie as functions e a pasta compartilhada para o volume do serviço:

```bash
# do seu PC:
scp -r supabase/functions/unidades supabase/functions/alertas \
       supabase/functions/send-push supabase/functions/_shared \
       daniel@srv2223673.hstgr.cloud:~/gs-functions

# na VPS (ajuste o caminho do volume; ver Coolify → serviço → Storages
# ou /data/coolify/services/<uuid>/volumes/functions):
sudo cp -r ~/gs-functions/* /data/coolify/services/<uuid>/volumes/functions/
```

Os caminhos finais precisam ficar como `volumes/functions/unidades/index.ts`,
`.../alertas/index.ts`, `.../send-push/index.ts`, `.../_shared/push.ts` (os imports
`../_shared/push.ts` continuam válidos). Reinicie o `supabase-edge-functions`.

Teste (substitua a chave `anon`):

```bash
curl -i https://api-reservas.slothcode.io/functions/v1/send-push \
  -H "Authorization: Bearer <SERVICE_ROLE_KEY>" -H "Content-Type: application/json" \
  -d '{"tipo":"inicio"}'
```
Esperado: `200` com `{"processadas":0,"enviadas":0}`.

## 6. Frontend no Coolify

1. Projeto **Grand Soleil** → New Resource → Public/Private Repository (GitHub App
   `coolify-slothcode`; libere o repositório do app em *Configure* do GitHub App).
2. Branch `main`, build pack **Dockerfile** (o `Dockerfile` está na raiz do app),
   porta **80**, domínio `https://reservas.slothcode.io`, limite de **128 MB**.
3. Environment Variables, marcadas como **Build Variable**:

| Variável | Valor |
|---|---|
| `VITE_SUPABASE_URL` | `https://api-reservas.slothcode.io` |
| `VITE_SUPABASE_ANON_KEY` | `SERVICE_SUPABASEANON_KEY` do serviço Supabase |
| `VITE_VAPID_PUBLIC_KEY` | a mesma chave pública VAPID de antes |

4. Deploy. (O `vercel.json` vira irrelevante; o fallback de SPA está em `deploy/nginx.conf`.)

> Importante: as chaves VAPID **devem ser as mesmas** da nuvem. Se mudar o par,
> todas as inscrições de push existentes deixam de funcionar (e como `push_subscription`
> não migra, isso só afeta quem já se inscreveu; ainda assim, reaproveite o par).

## 7. Backups (padrão do `infraestrutura.md`)

Coolify → serviço Supabase → `supabase-db` → Backups: diário 03:00 UTC, destino S3
`r2-backups`, retenção 7 locais / 30 no R2. Teste de restore mensal em `restore_teste`.

## 8. Validação (checklist)

- [ ] `https://reservas.slothcode.io` abre com HTTPS e instala como PWA.
- [ ] Login do síndico funciona (senha antiga).
- [ ] Admin → Unidades lista as unidades e moradores.
- [ ] Cadastrar unidade de teste: e-mail de convite chega, link abre `/convite`, define senha.
- [ ] Criar reserva e ver na lista; cancelar.
- [ ] Reserva "agora": passa para *Em andamento* em ≤1 min (pg_cron) e conclui no fim.
- [ ] Push: ativar notificações em Perfil; reserva a ~5 min do início gera aviso.
- [ ] Alerta anônimo dispara push.
- [ ] Excluir a unidade de teste.
- [ ] `select jobname, active from cron.job;` mostra os 4 jobs ativos (transicao-em-andamento, liberacao-automatica, notificar-inicio-proximo, notificar-fim-proximo).

## 9. Virada e desligamento

1. Teste tudo com a nuvem ainda ligada.
2. Avise os moradores do novo endereço (o app antigo da Vercel/Supabase deixa de valer);
   o manual não cita URL, só "fornecida pelo síndico".
3. Passados alguns dias sem problemas: dump final do Supabase Cloud, pausar o projeto
   e remover o projeto da Vercel (mesmo plano de volta usado no milhasApp).
4. Atualize o `infraestrutura.md` (DNS, Coolify, tabela de Apps) e remova do README
   o texto "Deploy real — ainda não há…".

## Riscos conhecidos

- **Versão do Postgres:** o stack self-hosted usa PG 15; a nuvem pode estar em 15 ou 17.
  Nenhuma migration usa recurso exclusivo do 17, mas confirme que todas rodam (passo 3).
- **Memória:** se o `free -h` ficar apertado, o serviço `supabase-analytics` (Logflare) é o
  mais pesado e pode ser desligado no compose (remova também as dependências dele).
- **Edge runtime:** `VERIFY_JWT` vem `false` no template; as functions já validam o
  usuário pelo header `Authorization` (client com a anon key + token do usuário).
