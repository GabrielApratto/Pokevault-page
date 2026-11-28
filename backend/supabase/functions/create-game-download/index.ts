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
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("Configuração incompleta para emissão de downloads.");
    return Response.json({ error: "Downloads ainda não estão configurados no servidor." }, { status: 500, headers: corsHeaders });
  }

  const authorization = request.headers.get("Authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return Response.json({ error: "Entre na conta para baixar jogos." }, { status: 401, headers: corsHeaders });
  }

  const userClient = createClient(supabaseUrl, anonKey);
  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userData.user) {
    return Response.json({ error: "Sessão inválida. Entre novamente." }, { status: 401, headers: corsHeaders });
  }

  let body: { storagePath?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Solicitação inválida." }, { status: 400, headers: corsHeaders });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Solicitação inválida." }, { status: 400, headers: corsHeaders });
  }
  const storagePath = body.storagePath;
  if (
    typeof storagePath !== "string"
    || storagePath.includes("\\")
    || /[%?#\u0000-\u001f]/.test(storagePath)
    || storagePath.split("/").some((part) => !part || part === "." || part === "..")
    || !storagePath.startsWith("games/")
  ) {
    return Response.json({ error: "Caminho de jogo inválido." }, { status: 400, headers: corsHeaders });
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
    console.error("Falha ao consultar acesso para download:", entitlementError.message);
    return Response.json({ error: "Não foi possível verificar o acesso da conta." }, { status: 500, headers: corsHeaders });
  }
  if (!entitlement?.ativo) {
    return Response.json({ error: "O pagamento ainda não foi confirmado para esta conta." }, { status: 403, headers: corsHeaders });
  }

  const { data: signedUrl, error: storageError } = await admin.storage
    .from("game-files")
    .createSignedUrl(storagePath, 60, { download: true });
  if (storageError || !signedUrl?.signedUrl) {
    console.error("Falha ao criar link temporário:", storageError?.message);
    return Response.json({ error: "Não foi possível preparar o download." }, { status: 502, headers: corsHeaders });
  }

  return Response.json({ downloadUrl: signedUrl.signedUrl }, { headers: corsHeaders });
});
