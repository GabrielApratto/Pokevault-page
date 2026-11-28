import { supabase } from './supabase';

async function getEdgeFunctionErrorMessage(error, functionName) {
  if (error?.name === 'FunctionsFetchError' || error?.name === 'FunctionsRelayError') {
    return `Não foi possível conectar à função ${functionName}. Confirme se ela foi publicada no Supabase e se a URL do projeto está correta.`;
  }

  if (error?.context?.status === 404) {
    return `A função ${functionName} não foi encontrada no Supabase. Publique essa Edge Function.`;
  }

  if (typeof error?.context?.clone === 'function') {
    try {
      const body = await error.context.clone().json();
      if (typeof body?.error === 'string') return body.error;
      if (typeof body?.message === 'string') return body.message;
    } catch {
      // Retain the SDK error when the response is not JSON.
    }
  }

  return error?.message || `Falha ao chamar a função ${functionName}.`;
}

export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
    },
  });

  if (error) throw new Error(error.message);
  return data;
}

export async function signOutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function signInWithEmail(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw new Error(error.message);
  return data;
}

export async function sendPasswordRecoveryEmail(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/#/reset-password`,
  });

  if (error) throw new Error(error.message);
}

export async function updateUserPassword(password) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(error.message);
}

export async function signUpWithEmail(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: window.location.origin,
    },
  });

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchUserAccess(userId) {
  if (!userId) {
    return { podeAcessarApp: false };
  }

  const { data, error } = await supabase
    .from('acessos_usuarios')
    .select('ativo')
    .eq('usuario_id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return { podeAcessarApp: Boolean(data?.ativo) };
}

export async function createPaymentPreference() {
  const { data, error } = await supabase.functions.invoke('create-payment');
  if (error) throw new Error(await getEdgeFunctionErrorMessage(error, 'create-payment'));
  if (!data?.checkoutUrl) throw new Error('O provedor não retornou o link de pagamento.');
  return data.checkoutUrl;
}

export async function createGameDownloadUrl(storagePath) {
  const { data, error } = await supabase.functions.invoke('create-game-download', {
    body: { storagePath },
  });

  if (error) throw new Error(await getEdgeFunctionErrorMessage(error, 'create-game-download'));
  if (!data?.downloadUrl) throw new Error('Não foi possível gerar o link de download.');
  return data.downloadUrl;
}

export async function fetchCatalogFromDb() {
  const { data, error } = await supabase
    .from('jogos_catalogo')
    .select('id, slug, titulo, console, caminho_storage, tamanho_bytes, exige_pagamento, ativo')
    .eq('ativo', true)
    .order('titulo', { ascending: true });

  if (error) throw new Error(error.message);
  return data || [];
}
