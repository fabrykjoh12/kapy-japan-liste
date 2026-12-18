import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { css } from "./styles";

const API = "https://tvmgypjxkpwqghqzssjd.supabase.co/rest/v1/rpc/";
const KEY = "sb_publishable_pjguvZvqhTkPyp-e7SS-yw_QhVBNR2w";
const TRIP_END = "2027-01-10";

type Item = {
  id: string;
  category: string;
  city: string | null;
  title: string;
  icon: string | null;
  needs_booking: boolean;
  planned_date: string | null;
  done_at: string | null;
  done_by: string | null;
  note: string | null;
  sort: number;
};

const CATS = [
  { id: "steder", label: "Steder", icon: "🏯" },
  { id: "opplevelser", label: "Opplevelser", icon: "🐶" },
  { id: "mat", label: "Mat", icon: "🍜" },
  { id: "shopping", label: "Shopping", icon: "🛍️" },
  { id: "romantisk", label: "Romantisk", icon: "❤️" },
];
const CITIES = ["Osaka", "Kyoto", "Nara"];
const ICONS = [
  "🌸", "🏯", "⛩️", "🗼", "🎋", "🦌", "🏮", "🌃",
  "♨️", "👘", "🎢", "🎤", "📸", "🕹️", "🍵", "🐶",
  "🍜", "🍣", "🐙", "🍢", "🍓", "🍰", "🍙", "🥩",
  "🛍️", "🎁", "💄", "👕", "🎰", "🚄", "🗻", "❄️",
  "❤️", "🌇", "🕯️", "🎥", "🗺️", "✨", "🎆", "🐹",
];

function readStore(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeStore(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

async function rpc<T>(fn: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(API + fn, {
    method: "POST",
    headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = new Error("rpc " + res.status) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

function ymd(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function fromYmd(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
function dayLabel(s: string): string {
  return fromYmd(s).toLocaleDateString("nb-NO", { weekday: "short", day: "numeric", month: "short" });
}

function Paw() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <ellipse cx="24" cy="31" rx="11" ry="9" />
      <circle cx="10" cy="20" r="4.5" />
      <circle cx="19" cy="12" r="4.5" />
      <circle cx="29" cy="12" r="4.5" />
      <circle cx="38" cy="20" r="4.5" />
    </svg>
  );
}

function Capy({ asleep }: { asleep: boolean }) {
  return (
    <svg viewBox="0 0 120 96" role="img" aria-label="Rosa kapybara med yuzu på hodet">
      <circle cx="60" cy="16" r="11" fill="#FFD166" />
      <ellipse cx="67" cy="6" rx="6" ry="3" fill="#7CC6A4" transform="rotate(-25 67 6)" />
      <circle cx="34" cy="30" r="9" fill="#E58FA6" />
      <circle cx="86" cy="30" r="9" fill="#E58FA6" />
      <rect x="18" y="24" width="84" height="66" rx="31" fill="#FFB3C6" />
      <ellipse cx="60" cy="67" rx="25" ry="16" fill="#FFD3DE" />
      <ellipse cx="60" cy="59" rx="7" ry="4.5" fill="#5A3A2A" />
      <path d="M53 71 q7 6 14 0" fill="none" stroke="#5A3A2A" strokeWidth="2.5" strokeLinecap="round" />
      {asleep ? (
        <g fill="none" stroke="#3A2420" strokeWidth="2.5" strokeLinecap="round">
          <path d="M36 48 q5 4 10 0" />
          <path d="M74 48 q5 4 10 0" />
        </g>
      ) : (
        <g fill="#3A2420">
          <circle cx="41" cy="47" r="4" />
          <circle cx="79" cy="47" r="4" />
        </g>
      )}
      <ellipse cx="29" cy="60" rx="6" ry="4" fill="#FF8FAB" />
      <ellipse cx="91" cy="60" rx="6" ry="4" fill="#FF8FAB" />
    </svg>
  );
}

function ItemRow({ item, onOpen, onStamp }: { item: Item; onOpen: () => void; onStamp: () => void }) {
  const done = !!item.done_at;
  return (
    <div className={"kb-item" + (done ? " done" : "")}>
      <button type="button" className="kb-main" onClick={onOpen} aria-label={"Åpne " + item.title}>
        <span className="kb-ico" aria-hidden="true">{item.icon || "🌸"}</span>
        <span style={{ minWidth: 0, display: "block" }}>
          <span className="kb-title">{item.title}</span>
          <span className="kb-tags">
            {item.city ? <span className="kb-tag">{item.city}</span> : null}
            {item.needs_booking && !done ? <span className="kb-tag book">Må bestilles</span> : null}
            {item.planned_date && !done ? <span className="kb-tag date">{dayLabel(item.planned_date)}</span> : null}
            {done && item.done_by ? <span className="kb-tag">Stemplet av {item.done_by}</span> : null}
          </span>
        </span>
      </button>
      <button
        type="button"
        className={"kb-paw" + (done ? " on" : "")}
        onClick={onStamp}
        aria-pressed={done}
        aria-label={done ? "Fjern stempel på " + item.title : "Stemple " + item.title}
      >
        <Paw />
      </button>
    </div>
  );
}

function Sheet({
  initial, isNew, onSave, onDelete, onClose,
}: {
  initial: Item; isNew: boolean; onSave: (it: Item) => void; onDelete: (id: string) => void; onClose: () => void;
}) {
  const [d, setD] = useState<Item>(initial);
  const [confirmDel, setConfirmDel] = useState(false);
  const set = (patch: Partial<Item>) => setD((prev) => ({ ...prev, ...patch }));
  const title = d.title.trim();
  return (
    <div className="kb-back" onClick={onClose}>
      <div className="kb-sheet" role="dialog" aria-modal="true" aria-label={isNew ? "Ny ting" : "Rediger"} onClick={(e) => e.stopPropagation()}>
        <h2>{isNew ? "Ny ting på lista" : "Rediger"}</h2>
        <label className="kb-f">
          Hva vil dere gjøre?
          <input type="text" value={d.title} maxLength={200} onChange={(e) => set({ title: e.target.value })} placeholder="F.eks. Spise ramen i Namba" />
        </label>
        <div className="kb-f">
          Ikon
          <div className="kb-icons">
            {ICONS.map((ic) => (
              <button type="button" key={ic} aria-pressed={d.icon === ic} aria-label={"Ikon " + ic} onClick={() => set({ icon: ic })}>{ic}</button>
            ))}
          </div>
        </div>
        <div className="kb-row">
          <label className="kb-f">
            Kategori
            <select value={d.category} onChange={(e) => set({ category: e.target.value })}>
              {CATS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
          <label className="kb-f">
            By
            <select value={d.city ?? ""} onChange={(e) => set({ city: e.target.value || null })}>
              <option value="">Ingen / overalt</option>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        </div>
        <label className="kb-f">
          Når? (valgfritt)
          <input type="date" value={d.planned_date ?? ""} max={TRIP_END} onChange={(e) => set({ planned_date: e.target.value || null })} />
        </label>
        <label className="kb-check">
          <input type="checkbox" checked={d.needs_booking} onChange={(e) => set({ needs_booking: e.target.checked })} />
          Må bestilles på forhånd
        </label>
        <label className="kb-f">
          Notat
          <textarea value={d.note ?? ""} maxLength={2000} onChange={(e) => set({ note: e.target.value || null })} placeholder="Tips, adresse, minner ..." />
        </label>
        {d.done_at ? (
          <div className="kb-stamped">
            🐾 Stemplet {new Date(d.done_at).toLocaleDateString("nb-NO", { day: "numeric", month: "long" })}
            {d.done_by ? " av " + d.done_by : ""}
          </div>
        ) : null}
        <div className="kb-actions">
          {!isNew ? (
            <button type="button" className="kb-btn danger" onClick={() => (confirmDel ? onDelete(d.id) : setConfirmDel(true))}>
              {confirmDel ? "Trykk igjen for å slette" : "Slett"}
            </button>
          ) : null}
          <button type="button" className="kb-btn ghost" onClick={onClose}>Avbryt</button>
          <button type="button" className="kb-btn" disabled={!title} onClick={() => onSave({ ...d, title })}>Lagre</button>
        </div>
      </div>
    </div>
  );
}

export function BucketApp() {
  const [mounted, setMounted] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState("");
  const [who, setWho] = useState<string | null>(null);
  const [items, setItems] = useState<Item[] | null>(null);
  const [err, setErr] = useState<"bad" | "net" | null>(null);
  const [tab, setTab] = useState<"liste" | "plan">("liste");
  const [cat, setCat] = useState("alle");
  const [city, setCity] = useState<string | null>(null);
  const [hideDone, setHideDone] = useState(false);
  const [sheet, setSheet] = useState<{ item: Item; isNew: boolean } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const pending = useRef(0);

  useEffect(() => {
    const m = /k=([a-f0-9]{16,64})/i.exec(window.location.hash);
    let c = readStore("kb_code");
    if (m) {
      c = m[1];
      writeStore("kb_code", c);
      try {
        window.history.replaceState(null, "", window.location.pathname);
      } catch {
        /* ignore */
      }
    }
    setCode(c);
    setWho(readStore("kb_who"));
    const cached = readStore("kb_items");
    if (cached) {
      try {
        setItems(JSON.parse(cached) as Item[]);
      } catch {
        /* ignore */
      }
    }
    setMounted(true);
  }, []);

  const load = useCallback(async () => {
    if (!code) return;
    try {
      const data = await rpc<Item[]>("bl_list", { p_code: code });
      if (pending.current === 0) {
        setItems(data);
        writeStore("kb_items", JSON.stringify(data));
      }
      setErr(null);
    } catch (e) {
      const status = (e as { status?: number }).status;
      setErr(status === 403 || status === 401 ? "bad" : "net");
    }
  }, [code]);

  useEffect(() => {
    if (!code) return;
    void load();
    const tick = () => {
      if (document.visibilityState === "visible") void load();
    };
    const timer = window.setInterval(tick, 10000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [code, load]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const save = useCallback(async (it: Item) => {
    setItems((prev) => {
      const list = prev ?? [];
      return list.some((x) => x.id === it.id) ? list.map((x) => (x.id === it.id ? it : x)) : [...list, it];
    });
    pending.current += 1;
    try {
      await rpc("bl_save", { p_code: code, p_item: it });
    } catch {
      setToast("Kunne ikke lagre. Sjekk nettet og prøv igjen.");
    } finally {
      pending.current -= 1;
      void load();
    }
  }, [code, load]);

  const remove = useCallback(async (id: string) => {
    setItems((prev) => (prev ?? []).filter((x) => x.id !== id));
    pending.current += 1;
    try {
      await rpc("bl_delete", { p_code: code, p_id: id });
    } catch {
      setToast("Kunne ikke slette. Sjekk nettet og prøv igjen.");
    } finally {
      pending.current -= 1;
      void load();
    }
  }, [code, load]);

  const stamp = (it: Item) => {
    const done = !!it.done_at;
    void save({ ...it, done_at: done ? null : new Date().toISOString(), done_by: done ? null : who });
  };

  const all = useMemo(() => items ?? [], [items]);
  const doneCount = all.filter((i) => i.done_at).length;
  const pct = all.length ? Math.round((doneCount / all.length) * 100) : 0;

  const today = mounted ? ymd(new Date()) : TRIP_END;
  const daysLeft = Math.round((fromYmd(TRIP_END).getTime() - fromYmd(today).getTime()) / 86400000);

  const visible = all.filter((i) => (cat === "alle" || i.category === cat) && (!city || i.city === city) && !(hideDone && i.done_at));

  const days = useMemo(() => {
    const set = new Set<string>();
    const end = fromYmd(TRIP_END);
    for (let d = fromYmd(today); d <= end; d.setDate(d.getDate() + 1)) set.add(ymd(d));
    all.forEach((i) => {
      if (i.planned_date) set.add(i.planned_date);
    });
    return Array.from(set).sort();
  }, [all, today]);

  const newItem = () => {
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (Number(c) ^ (Math.random() * 16) >> (Number(c) / 4)).toString(16));
    setSheet({
      isNew: true,
      item: { id, category: cat === "alle" ? "steder" : cat, city, title: "", icon: "🌸", needs_booking: false, planned_date: null, done_at: null, done_by: null, note: null, sort: 2000 },
    });
  };

  const submitCode = () => {
    const m = /([a-f0-9]{16,64})/i.exec(codeInput.replace(/^.*k=/, ""));
    if (!m) {
      setToast("Fant ingen kode i det du limte inn.");
      return;
    }
    writeStore("kb_code", m[1]);
    setErr(null);
    setCode(m[1]);
  };

  let body;
  if (!mounted) {
    body = (
      <div className="kb-center">
        <div style={{ width: 140 }}><Capy asleep /></div>
        <p className="kb-muted">Vekker kapybaraen ...</p>
      </div>
    );
  } else if (!code || err === "bad") {
    body = (
      <div className="kb-center">
        <div style={{ width: 140 }}><Capy asleep /></div>
        <h1>Vår Japan-liste</h1>
        <p className="kb-muted">
          {err === "bad" ? "Koden stemmer ikke. Lim inn den hemmelige lenken på nytt." : "Lim inn den hemmelige lenken for å åpne lista."}
        </p>
        <label className="kb-f" style={{ width: "100%", maxWidth: 360, marginTop: 0 }}>
          Hemmelig lenke
          <input type="text" value={codeInput} onChange={(e) => setCodeInput(e.target.value)} autoComplete="off" />
        </label>
        <button type="button" className="kb-btn" style={{ flex: "none", minWidth: 180 }} onClick={submitCode}>Åpne lista</button>
      </div>
    );
  } else if (!who) {
    body = (
      <div className="kb-center">
        <div style={{ width: 150 }}><Capy asleep={false} /></div>
        <h1>Hei! Hvem er du?</h1>
        <p className="kb-muted">Da vet vi hvem som stempler.</p>
        <div className="kb-who">
          {["Sara", "Fabian"].map((n) => (
            <button type="button" key={n} onClick={() => { writeStore("kb_who", n); setWho(n); }}>{n}</button>
          ))}
        </div>
      </div>
    );
  } else {
    body = (
      <>
        <div className="kb-wrap">
          <header className="kb-hero">
            <Capy asleep={doneCount === 0} />
            <div>
              <h1>Vår Japan-liste</h1>
              <p>
                {daysLeft > 0 ? `${daysLeft} dager igjen sammen` : daysLeft === 0 ? "Siste dag sammen" : "For en tur!"}
              </p>
            </div>
          </header>
          <section className="kb-card kb-prog" aria-label="Fremgang">
            <div className="kb-prog-top">
              <span><b>{doneCount}</b> av {all.length} stemplet</span>
              <span className="kb-muted">{pct} %</span>
            </div>
            <div className="kb-bar"><i style={{ width: pct + "%" }} /></div>
          </section>
          {err === "net" ? <p className="kb-muted" role="status">Ingen kontakt akkurat nå. Viser sist lagrede liste.</p> : null}

          {tab === "liste" ? (
            <>
              <div className="kb-chips" role="group" aria-label="Kategori">
                <button type="button" className="kb-chip" aria-pressed={cat === "alle"} onClick={() => setCat("alle")}>Alle</button>
                {CATS.map((c) => (
                  <button type="button" key={c.id} className="kb-chip" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
                    <span aria-hidden="true">{c.icon} </span>{c.label}
                  </button>
                ))}
              </div>
              <div className="kb-chips" role="group" aria-label="By og filter">
                {CITIES.map((c) => (
                  <button type="button" key={c} className="kb-chip sm" aria-pressed={city === c} onClick={() => setCity(city === c ? null : c)}>{c}</button>
                ))}
                <button type="button" className="kb-chip sm" aria-pressed={hideDone} onClick={() => setHideDone(!hideDone)}>Skjul stemplede</button>
              </div>
              {items === null ? (
                <p className="kb-empty">Henter lista ...</p>
              ) : visible.length === 0 ? (
                <p className="kb-empty">Ingenting igjen her 🎉</p>
              ) : (
                CATS.filter((c) => visible.some((i) => i.category === c.id)).map((c) => {
                  const inCat = all.filter((i) => i.category === c.id);
                  return (
                    <section key={c.id}>
                      <div className="kb-sec">
                        <h2><span aria-hidden="true">{c.icon} </span>{c.label}</h2>
                        <span>{inCat.filter((i) => i.done_at).length}/{inCat.length}</span>
                      </div>
                      <div className="kb-list">
                        {visible.filter((i) => i.category === c.id).map((i) => (
                          <ItemRow key={i.id} item={i} onOpen={() => setSheet({ item: i, isNew: false })} onStamp={() => stamp(i)} />
                        ))}
                      </div>
                    </section>
                  );
                })
              )}
            </>
          ) : (
            <>
              <div className="kb-sec">
                <h2>Planen vår</h2>
                <span>{all.filter((i) => !i.planned_date && !i.done_at).length} uten dato</span>
              </div>
              <p className="kb-muted" style={{ margin: "0 4px" }}>Åpne en ting på lista og velg «Når?» for å legge den på en dag.</p>
              {days.map((day) => {
                const list = all.filter((i) => i.planned_date === day);
                return (
                  <section className="kb-day" key={day}>
                    <h3>{dayLabel(day)}{day === today ? <small>I DAG</small> : null}</h3>
                    {list.length ? (
                      <div className="kb-list">
                        {list.map((i) => (
                          <ItemRow key={i.id} item={i} onOpen={() => setSheet({ item: i, isNew: false })} onStamp={() => stamp(i)} />
                        ))}
                      </div>
                    ) : (
                      <p className="none">Ingenting planlagt</p>
                    )}
                  </section>
                );
              })}
            </>
          )}
        </div>
        <nav className="kb-nav" aria-label="Meny">
          <div>
            <button type="button" className="kb-tab" aria-pressed={tab === "liste"} onClick={() => setTab("liste")}>🐾 Liste</button>
            <button type="button" className="kb-add" onClick={newItem} aria-label="Legg til ny ting">+</button>
            <button type="button" className="kb-tab" aria-pressed={tab === "plan"} onClick={() => setTab("plan")}>📅 Plan</button>
          </div>
        </nav>
        {sheet ? (
          <Sheet
            key={sheet.item.id}
            initial={sheet.item}
            isNew={sheet.isNew}
            onClose={() => setSheet(null)}
            onSave={(it) => { setSheet(null); void save(it); }}
            onDelete={(id) => { setSheet(null); void remove(id); }}
          />
        ) : null}
      </>
    );
  }

  return (
    <div className="kb" lang="nb">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {body}
      {toast ? <div className="kb-toast" role="status">{toast}</div> : null}
    </div>
  );
}
