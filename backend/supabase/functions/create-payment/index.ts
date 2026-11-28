import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return Response.json({ error: "Método não permitido." }, { status: 405, headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const accessToken = Deno.env.get("MERCADOPAGO_ACCESS_TOKEN");
  const siteUrlValue = Deno.env.get("SITE_URL");
  if (!supabaseUrl || !anonKey || !serviceRoleKey || !accessToken || !siteUrlValue) {
    console.error("Configuração incompleta para criar preferência de pagamento.");
    return Response.json({ error: "Pagamento ainda não está configurado no servidor." }, { status: 500, headers: corsHeaders });
  }

  const authorization = request.headers.get("Authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return Response.json({ error: "É necessário entrar na conta." }, { status: 401, headers: corsHeaders });
  }

  const userClient = createClient(supabaseUrl, anonKey);
  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userData.user) {
    return Response.json({ error: "Sessão inválida. Entre novamente." }, { status: 401, headers: corsHeaders });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: entitlement, error: entitlementError } = await admin
    .from("acessos_usuarios")
    .select("ativo")
    .eq("usuario_id", userData.user.id)
    .maybeSingle();
  if (entitlementError) {
    console.error("Falha ao consultar acesso:", entitlementError.message);
    return Response.json({ error: "Não foi possível verificar o acesso da conta." }, { status: 500, headers: corsHeaders });
  }
  if (entitlement?.ativo) {
    return Response.json({ error: "Esta conta já tem acesso liberado." }, { status: 409, headers: corsHeaders });
  }

  let siteUrl: URL;
  try {
    siteUrl = new URL(siteUrlValue);
  } catch {
    return Response.json({ error: "A URL do site configurada no servidor é inválida." }, { status: 500, headers: corsHeaders });
  }
  const isLocalDevelopment = siteUrl.hostname === "localhost"
    || siteUrl.hostname === "127.0.0.1";
  if (siteUrl.protocol !== "https:" && !(siteUrl.protocol === "http:" && isLocalDevelopment)) {
    return Response.json({ error: "Configure SITE_URL com HTTPS público ou use localhost para desenvolvimento." }, { status: 500, headers: corsHeaders });
  }

  const externalReference = crypto.randomUUID();
  const { error: insertError } = await admin.from("pagamentos_pokevault").insert({
    usuario_id: userData.user.id,
    referencia_externa: externalReference,
    valor_brl: 12.99,
    moeda: "BRL",
    status: "pending",
  });
  if (insertError) {
    console.error("Falha ao registrar pagamento:", insertError.message);
    return Response.json({ error: "Não foi possível iniciar o pagamento." }, { status: 500, headers: corsHeaders });
  }

  let preferenceResponse: Response;
  try {
    preferenceResponse = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": externalReference,
      },
      body: JSON.stringify({
        items: [{
          id: "pokevault-licenca",
          title: "Licença Oficial do PokéVault",
          description: "Acesso aos jogos do PokéVault",
          quantity: 1,
          unit_price: 12.99,
          currency_id: "BRL",
        }],
        external_reference: externalReference,
        notification_url: `${supabaseUrl}/functions/v1/mercado-pago-webhook`,
        ...(isLocalDevelopment ? {} : {
          back_urls: {
            success: `${siteUrl.origin}/?pagamento=sucesso`,
            pending: `${siteUrl.origin}/?pagamento=pendente`,
            failure: `${siteUrl.origin}/?pagamento=falhou`,
          },
          auto_return: "approved",
        }),
      }),
    });
  } catch (error) {
    const { error: updateError } = await admin.from("pagamentos_pokevault")
      .update({ status: "preference_error", atualizado_em: new Date().toISOString() })
      .eq("referencia_externa", externalReference);
    if (updateError) {
      console.error("Falha ao registrar erro de conexão:", updateError.message);
    }
    console.error("Falha de conexão com o Mercado Pago:", error);
    return Response.json({
      error: "Não foi possível conectar ao Mercado Pago. Tente novamente.",
    }, { status: 502, headers: corsHeaders });
  }

  const preference = await preferenceResponse.json().catch(() => null);
  const isTestToken = accessToken.startsWith("TEST-");
  const checkoutUrl = isTestToken
    ? preference?.sandbox_init_point
    : preference?.init_point;
  if (!preferenceResponse.ok || !preference?.id || !checkoutUrl) {
    const { error: failureUpdateError } = await admin.from("pagamentos_pokevault")
      .update({ status: "preference_error", atualizado_em: new Date().toISOString() })
      .eq("referencia_externa", externalReference);
    if (failureUpdateError) {
      console.error("Falha ao registrar erro da preferência:", failureUpdateError.message);
    }
    const causeMessages = Array.isArray(preference?.cause)
      ? preference.cause
        .map((cause: { description?: unknown }) =>
          typeof cause?.description === "string" ? cause.description : null
        )
        .filter((description: string | null): description is string => Boolean(description))
      : [];
    const providerMessage = [
      typeof preference?.message === "string" ? preference.message : null,
      ...causeMessages,
    ].filter(Boolean).join(": ");
    console.error("Mercado Pago recusou a preferência:", {
      status: preferenceResponse.status,
      error: preference?.error,
      message: preference?.message,
      cause: preference?.cause,
    });
    return Response.json({
      error: providerMessage
        ? `Mercado Pago: ${providerMessage}`
        : "O Mercado Pago não conseguiu iniciar o checkout.",
    }, { status: 502, headers: corsHeaders });
  }

  const { error: updateError } = await admin.from("pagamentos_pokevault")
    .update({
      preferencia_id: String(preference.id),
      atualizado_em: new Date().toISOString(),
    })
    .eq("referencia_externa", externalReference);
  if (updateError) {
    console.error("Falha ao salvar preferência:", updateError.message);
    return Response.json({ error: "Não foi possível registrar o checkout. Tente novamente." }, { status: 500, headers: corsHeaders });
  }

  return Response.json({ checkoutUrl }, { headers: corsHeaders });
});
