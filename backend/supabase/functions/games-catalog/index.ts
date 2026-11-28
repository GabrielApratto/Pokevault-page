import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "GET" && request.method !== "POST") {
    return Response.json({ error: "Método não permitido." }, { status: 405, headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Configuração incompleta para carregar o catálogo.");
    return Response.json({ error: "Catálogo não está configurado no servidor." }, { status: 500, headers: corsHeaders });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await admin.storage
    .from("game-files")
    .list("games", { limit: 100, offset: 0, sortBy: { column: "name", order: "asc" } });
  if (error) {
    console.error("Falha ao listar catálogo:", error.message);
    return Response.json({ error: "Não foi possível carregar o catálogo de jogos." }, { status: 502, headers: corsHeaders });
  }

  const files = (data || [])
    .filter((file) => file?.name && !file.name.startsWith(".") && file.metadata)
    .map((file) => ({
      id: file.id || file.name,
      name: file.name,
      caminhoStorage: `games/${file.name}`,
      size: file.metadata?.size ?? 0,
    }));

  return Response.json({ files }, { headers: corsHeaders });
});
