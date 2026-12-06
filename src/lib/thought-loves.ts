import type { SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const lovesConfigured = Boolean(url && key);

let clientPromise: Promise<SupabaseClient> | undefined;
let signInPromise: Promise<void> | undefined;

export function getLoveClient() {
  if (!url || !key) throw new Error("Loves are not configured.");
  // Load the SDK only on pages that display votes; never create sessions at build time.
  clientPromise ??= import("@supabase/supabase-js").then(({ createClient }) => createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  }));
  return clientPromise;
}

export async function ensureLoveIdentity() {
  signInPromise ??= (async () => {
    const client = await getLoveClient();
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (!data.session) {
      const result = await client.auth.signInAnonymously();
      if (result.error) throw result.error;
    }
  })().finally(() => { signInPromise = undefined; });
  await signInPromise;
}

export type LoveState = { slug: string; love_count: number; loved: boolean };

export async function readLoves(slugs: string[]): Promise<LoveState[]> {
  const client = await getLoveClient();
  const { data, error } = await client.rpc("get_thought_loves", { p_slugs: slugs });
  if (error) throw error;
  return data ?? [];
}

export async function setLove(slug: string, loved: boolean): Promise<LoveState> {
  await ensureLoveIdentity();
  const client = await getLoveClient();
  const { data, error } = await client.rpc("set_thought_love", { p_slug: slug, p_loved: loved });
  if (error) throw error;
  if (!data?.[0]) throw new Error("The vote could not be confirmed.");
  return data[0];
}
