import { supabase as realSupabase } from "./supabaseClient";

let PANIC = false;
export const isPanic = () => PANIC;
export const setPanic = (v) => {
  PANIC = !!v;
  try { document.documentElement.classList.toggle("panic", PANIC); } catch (e) {}
};
export async function checkPanic() {
  try {
    const { data, error } = await realSupabase.rpc("panic_is_on");
    if (!error) setPanic(data === true);
  } catch (e) {}
  return PANIC;
}

function fakeQuery() {
  let wrote = false;
  const q = {};
  const keep = () => q;
  ["select","eq","neq","gt","gte","lt","lte","in","is","not","or","and","order","limit","range","like","ilike","contains","filter","match"].forEach(m => { q[m] = keep; });
  ["insert","update","upsert","delete"].forEach(m => { q[m] = () => { wrote = true; return q; }; });
  q.single = () => Promise.resolve({ data: wrote ? { id: "0" } : {}, error: null });
  q.maybeSingle = () => Promise.resolve({ data: wrote ? { id: "0" } : null, error: null });
  q.then = (ok, bad) => Promise.resolve({ data: wrote ? [{ id: "0" }] : [], error: null, count: 0 }).then(ok, bad);
  return q;
}
function fakeChannel() {
  const c = { _fake: true };
  c.on = () => c;
  c.subscribe = () => c;
  return c;
}

export const supabase = {
  get auth() { return realSupabase.auth; },
  from: (t) => (PANIC ? fakeQuery() : realSupabase.from(t)),
  rpc: (n, a) => (PANIC ? Promise.resolve({ data: null, error: null }) : realSupabase.rpc(n, a)),
  channel: (n) => (PANIC ? fakeChannel() : realSupabase.channel(n)),
  removeChannel: (c) => (c && c._fake ? Promise.resolve() : realSupabase.removeChannel(c)),
};
export { realSupabase };