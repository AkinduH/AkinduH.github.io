"use client";

import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { Heart } from "lucide-react";
import { lovesConfigured, readLoves, setLove, type LoveState } from "@/lib/thought-loves";

const CountsContext = createContext<Record<string, number> | null>(null);

export function ThoughtLoveCounts({ slugs, children }: { slugs: string[]; children: React.ReactNode }) {
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const slugKey = JSON.stringify(slugs);
  useEffect(() => {
    if (!lovesConfigured) return;
    let active = true;
    // One request for the entire listing, not one request per card.
    readLoves(JSON.parse(slugKey)).then(rows => {
      if (active) setCounts(Object.fromEntries(rows.map(row => [row.slug, row.love_count])));
    }).catch(() => { if (active) setCounts(null); });
    return () => { active = false; };
  }, [slugKey]);
  return <CountsContext.Provider value={counts}>{children}</CountsContext.Provider>;
}

export function ThoughtLoveCount({ slug }: { slug: string }) {
  const counts = useContext(CountsContext);
  const count = counts?.[slug];
  return <span className="thought-love-count" aria-label={count === undefined ? "Love count unavailable" : `${count} ${count === 1 ? "love" : "loves"}`}>
    <Heart size={14} aria-hidden="true" />
    {count === undefined ? "—" : count.toLocaleString("en")} <span aria-hidden="true">loves</span>
  </span>;
}

export function ThoughtLoveButton({ slug, draft = false }: { slug: string; draft?: boolean }) {
  const [state, setState] = useState<LoveState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const busy = useRef(false);
  const messageId = useId();
  const available = lovesConfigured && !draft;

  useEffect(() => {
    if (!available) { setLoading(false); return; }
    let active = true;
    setLoading(true);
    setState(null);
    setMessage("");
    readLoves([slug]).then(rows => {
      if (!rows[0]) throw new Error("Article not registered");
      if (active) setState(rows[0]);
    }).catch(() => {
      if (active) setMessage("Loves are unavailable right now. You can try again.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [available, slug]);

  async function vote() {
    if (busy.current || !available) return;
    busy.current = true;
    setSaving(true);
    setMessage("");
    try {
      if (!state) {
        const rows = await readLoves([slug]);
        if (!rows[0]) throw new Error("Article not registered");
        setState(rows[0]);
      } else {
        const updated = await setLove(slug, !state.loved);
        setState(updated);
        setMessage(updated.loved ? "Thanks for the love!" : "Your love has been removed.");
      }
    } catch (error) {
      const code = typeof error === "object" && error !== null && "code" in error ? error.code : "";
      setMessage(code === "P0001" ? "Please wait a few seconds before trying again." : "Could not save your love. Please try again.");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  const status = draft ? "Loves are available after publishing." : !available ? "Loves are not available yet." : message;
  return <div className="thought-love">
    <button type="button" className="thought-love-button" aria-pressed={state?.loved ?? false}
      aria-describedby={messageId} aria-busy={loading || saving}
      disabled={!available || loading || saving} onClick={vote}>
      <Heart size={19} fill={state?.loved ? "currentColor" : "none"} aria-hidden="true" />
      <span>{loading ? "Loading loves…" : saving ? "Saving…" : !state && available ? "Retry loves" : state?.loved ? "Loved" : "Send some love"}</span>
      <span className="thought-love-total">{state ? state.love_count.toLocaleString("en") : "—"}</span>
    </button>
    <p id={messageId} className="thought-love-message" role="status">{status}</p>
  </div>;
}
