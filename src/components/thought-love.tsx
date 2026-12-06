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

type ArticleLove = {
  state: LoveState | null;
  loading: boolean;
  saving: boolean;
  available: boolean;
  messageId: string;
  errorMessage: string;
  vote: () => Promise<void>;
};

const ArticleLoveContext = createContext<ArticleLove | null>(null);

export function ThoughtLoveProvider({ slug, draft = false, children }: { slug: string; draft?: boolean; children: React.ReactNode }) {
  const [state, setState] = useState<LoveState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const busy = useRef(false);
  const messageId = useId();
  const available = lovesConfigured && !draft;

  useEffect(() => {
    if (!available) { setLoading(false); return; }
    let active = true;
    setLoading(true);
    setState(null);
    setMessage("");
    setErrorMessage("");
    readLoves([slug]).then(rows => {
      if (!rows[0]) throw new Error("Article not registered");
      if (active) setState(rows[0]);
    }).catch(() => {
      if (active) {
        setMessage("Loves are unavailable right now. You can try again.");
        setErrorMessage("Loves are unavailable. Try again.");
      }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [available, slug]);

  async function vote() {
    if (busy.current || !available) return;
    busy.current = true;
    setSaving(true);
    setMessage("");
    setErrorMessage("");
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
      const errorText = code === "P0001" ? "Please wait a few seconds before trying again." : "Could not save your love. Please try again.";
      setMessage(errorText);
      setErrorMessage(errorText);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  const status = draft ? "Loves are available after publishing." : !available ? "Loves are not available yet." : message;
  return <ArticleLoveContext.Provider value={{ state, loading, saving, available, messageId, errorMessage, vote }}>
    {children}
    <p id={messageId} className="sr-only" role="status">{status}</p>
  </ArticleLoveContext.Provider>;
}

export function ThoughtLoveButton() {
  const love = useContext(ArticleLoveContext);
  if (!love) throw new Error("ThoughtLoveButton requires ThoughtLoveProvider");
  const { state, loading, saving, available, messageId, errorMessage, vote } = love;
  const label = loading ? "Loading loves" : saving ? "Saving love" : !state && available ? "Retry loves" : state?.loved ? "Remove your love" : "Send some love";
  const count = state ? state.love_count.toLocaleString("en") : "—";
  return <div className="thought-love">
    <button type="button" className="thought-love-button" aria-pressed={state?.loved ?? false}
      aria-label={`${label}${state ? `, ${count} ${state.love_count === 1 ? "love" : "loves"}` : ""}`}
      title={label}
      aria-describedby={messageId} aria-busy={loading || saving}
      disabled={!available || loading || saving} onClick={vote}>
      <Heart size={16} fill={state?.loved ? "currentColor" : "none"} aria-hidden="true" />
      <span className="thought-love-total" aria-hidden="true">{count}</span>
    </button>
    {errorMessage ? <span className="thought-love-message" aria-hidden="true">{errorMessage}</span> : null}
  </div>;
}
