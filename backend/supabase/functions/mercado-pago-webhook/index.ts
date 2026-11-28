import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function sameHex(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

async function hasValidSignature(request: Request, paymentId: string, secret: string) {
  const signatureHeader = request.headers.get("x-signature") || "";
  const requestId = request.headers.get("x-request-id") || "";
  const signatureParts = Object.fromEntries(
    signatureHeader.split(",").map((part) => {
      const [key, value] = part.trim().split("=", 2);
      return [key, value];
    }),
  );
  const timestamp = signatureParts.ts;
  const receivedSignature = signatureParts.v1;
  if (!timestamp || !receivedSignature || !requestId) return false;

  const manifest = `id:${paymentId.toLowerCase()};request-id:${requestId};ts:${timestamp};`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(manifest)),
  );
  return sameHex(bytesToHex(digest), receivedSignature.toLowerCase());
}

Deno.serve(async (request) => {
  if (request.method !== "POST") {
    return Response.json({ error: "Método não permitido." }, { status: 405 });
  }

  const webhookSecret = Deno.env.get("MERCADOPAGO_WEBHOOK_SECRET");
  const accessToken = Deno.env.get("MERCADOPAGO_ACCESS_TOKEN");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!webhookSecret || !accessToken || !supabaseUrl || !serviceRoleKey) {
    console.error("Configuração incompleta para processar o webhook do Mercado Pago.");
    return Response.json({ error: "Webhook não está configurado." }, { status: 500 });
  }

  let body: {
    id?: string | number;
    type?: string;
    topic?: string;
    action?: string;
    data?: { id?: string | number };
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Corpo inválido." }, { status: 400 });
  }
  const url = new URL(request.url);
  const paymentId = String(
    url.searchParams.get("data.id")
      || url.searchParams.get("id")
      || body.data?.id
      || body.id
      || "",
  );
  const eventType = url.searchParams.get("type")
    || url.searchParams.get("topic")
    || body.type
    || body.topic
    || body.action
    || "";
  if (!paymentId || (!eventType.includes("payment") && eventType !== "payment")) {
    return Response.json({ received: true });
  }
  if (!/^\d+$/.test(paymentId) || !(await hasValidSignature(request, paymentId, webhookSecret))) {
    return Response.json({ error: "Assinatura do webhook inválida." }, { status: 401 });
  }

  const paymentResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const payment = await paymentResponse.json().catch(() => null);
  if (!paymentResponse.ok || !payment) {
    console.error("Falha ao consultar pagamento no Mercado Pago:", payment);
    return Response.json({ error: "Não foi possível verificar o pagamento." }, { status: 502 });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const externalReference = payment.external_reference;
  if (!externalReference) return Response.json({ received: true });

  const { data: purchase, error: purchaseError } = await admin
    .from("pagamentos_pokevault")
    .select("id, usuario_id, valor_brl, moeda")
    .eq("referencia_externa", externalReference)
    .maybeSingle();
  if (purchaseError) {
    console.error("Falha ao localizar pagamento:", purchaseError.message);
    return Response.json({ error: "Não foi possível localizar o pedido." }, { status: 500 });
  }
  if (!purchase) return Response.json({ received: true });

  const expectedCents = Math.round(Number(purchase.valor_brl) * 100);
  const receivedCents = Math.round(Number(payment.transaction_amount) * 100);
  if (
    expectedCents !== 1299
    || receivedCents !== expectedCents
    || payment.currency_id !== purchase.moeda
  ) {
    console.error("Valor ou moeda do pagamento não corresponde ao pedido.", paymentId);
    return Response.json({ error: "Valor ou moeda do pagamento inválido." }, { status: 422 });
  }

  const providerStatus = String(payment.status || "unknown");
  const now = new Date().toISOString();
  const { error: updateError } = await admin.from("pagamentos_pokevault")
    .update({
      pagamento_mercado_pago_id: paymentId,
      status: providerStatus,
      atualizado_em: now,
    })
    .eq("id", purchase.id);
  if (updateError) {
    console.error("Falha ao atualizar status do pagamento:", updateError.message);
    return Response.json({ error: "Não foi possível registrar a confirmação." }, { status: 500 });
  }

  if (providerStatus === "approved") {
    const { error: accessError } = await admin.from("acessos_usuarios")
      .upsert({
        usuario_id: purchase.usuario_id,
        pagamento_id: purchase.id,
        ativo: true,
        liberado_em: now,
        atualizado_em: now,
      }, { onConflict: "usuario_id" });
    if (accessError) {
      console.error("Falha ao liberar acesso após pagamento:", accessError.message);
      return Response.json({ error: "Não foi possível liberar o acesso." }, { status: 500 });
    }
  } else if (providerStatus === "refunded" || providerStatus === "charged_back") {
    const { error: revokeError } = await admin.from("acessos_usuarios")
      .update({ ativo: false, atualizado_em: now })
      .eq("pagamento_id", purchase.id);
    if (revokeError) {
      console.error("Falha ao revogar acesso após estorno:", revokeError.message);
      return Response.json({ error: "Não foi possível atualizar o acesso após o estorno." }, { status: 500 });
    }
  }

  return Response.json({ received: true });
});
