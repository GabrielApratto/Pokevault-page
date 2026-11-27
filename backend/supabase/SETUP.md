# Configuração do pagamento Mercado Pago

O checkout usa uma licença única de R$ 12,99. O navegador não confirma pagamentos: a liberação ocorre somente após o webhook assinado do Mercado Pago consultar o pagamento e validar status, valor e moeda.

## Hospedar o site

Uma opção simples é importar o repositório `GabrielApratto/Pokevault-page` no Vercel. Mantenha o **Root Directory** como `.` (raiz do repositório), use `npm run build` como comando de build e `dist` como diretório de saída. O Vercel fornece um endereço público HTTPS.

Depois de publicar:

1. Copie o endereço HTTPS que o Vercel forneceu e configure-o como `SITE_URL` no secret do Supabase. Não use um endereço de preview temporário.
2. No Supabase, em **Authentication → URL Configuration**, defina o endereço publicado como **Site URL** e adicione-o à lista de **Redirect URLs** (incluindo `/**`).
3. Para testar pagamentos, mantenha o Access Token de teste e use uma conta compradora de teste do Mercado Pago. O segredo do webhook deve ser o configurado na mesma integração do Mercado Pago.

1. Na raiz do repositório, vincule o projeto e aplique as migrations. A pasta `backend` contém a configuração local do Supabase:

   ```powershell
   npx supabase@latest login
   npx supabase@latest --workdir backend link --project-ref aoekzpqlapbrzsyrfhec
   npx supabase@latest --workdir backend db push --remote
   ```

   O primeiro comando pode pedir confirmação para baixar a CLI temporariamente. O login abrirá o navegador. O `--remote` aplica as migrations diretamente no projeto Supabase vinculado, sem depender de um banco local/Docker. As migrations criam a tabela própria `pagamentos_pokevault`, preservando qualquer tabela `pagamentos` já existente, além do catálogo e das tabelas de acesso. Também aplicam políticas de leitura e tornam privado o bucket `game-files`. Se uma migration falhar, corrija a causa e rode `db push --remote` novamente.
2. Publique as Edge Functions:

   ```powershell
   npx supabase@latest --workdir backend functions deploy create-payment
   npx supabase@latest --workdir backend functions deploy create-game-download
   npx supabase@latest --workdir backend functions deploy games-catalog
   npx supabase@latest --workdir backend functions deploy mercado-pago-webhook
   ```

3. Configure os secrets do projeto:

   ```powershell
   npx supabase@latest --workdir backend secrets set MERCADOPAGO_ACCESS_TOKEN="SEU_TOKEN_DE_TESTE" MERCADOPAGO_WEBHOOK_SECRET="SEU_SEGREDO_DO_WEBHOOK" SITE_URL="https://SEU-DOMINIO-PUBLICADO"
   ```

   Obtenha `MERCADOPAGO_ACCESS_TOKEN` em **Suas integrações → Credenciais** no painel de desenvolvedores do Mercado Pago (use credenciais de teste para testar). `MERCADOPAGO_WEBHOOK_SECRET` é o segredo de assinatura configurado na seção **Webhooks**. Para o site publicado, `SITE_URL` deve ser seu endereço público HTTPS. Para desenvolvimento local, use `http://localhost:5173`: nesse modo, o checkout não redireciona automaticamente de volta ao site, mas o webhook ainda confirma o pagamento; volte à página local e clique em **Já paguei**. O Supabase fornece `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` às Edge Functions. Nunca coloque o token privado ou o segredo do webhook no frontend nem os envie pelo chat.
4. No painel do Mercado Pago, configure uma notificação do tipo `payments` para:

   `https://<project-ref>.supabase.co/functions/v1/mercado-pago-webhook`

   Use o segredo de assinatura correspondente como `MERCADOPAGO_WEBHOOK_SECRET`.
5. Cadastre os arquivos do bucket `game-files`, dentro da pasta `games`. O catálogo pode ser preenchido em `jogos_catalogo`; se estiver vazio, o site lista os arquivos do bucket pela função segura `games-catalog`.

O bucket precisa permanecer privado: a migration também bloqueia leituras diretas de objetos para `anon` e `authenticated`. Os downloads são concedidos por URLs assinadas de curta duração e emitidas pela função `create-game-download`, que confere sessão e acesso ativo em cada solicitação. Em produção, use credenciais reais somente nos secrets do Supabase; para testes, use as credenciais de teste do Mercado Pago.
