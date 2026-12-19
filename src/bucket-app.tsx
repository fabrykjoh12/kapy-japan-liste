import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { css } from "./styles";
import { ICON_ART } from "./icons";

const SB = "https://tvmgypjxkpwqghqzssjd.supabase.co";
const API = SB + "/rest/v1/rpc/";
const STORE = SB + "/storage/v1/object/photos/";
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
  info?: string | null;
  extra?: boolean;
  subs?: string[] | null;
};

type Photo = { id: string; item_id: string; file: string; added_by: string | null; created_at: string; quest?: string | null };
const NO_PICS: Photo[] = [];
type Rating = { item_id: string; who: string; hearts: number | null; comment: string | null };
const NO_RATES: Rating[] = [];
const PEOPLE = ["Sara", "Fabian"];
const DEFAULT_QUESTS: Record<string, string[]> = {
  steder: ["Stedet slik dere så det", "Dere to her", "En detalj dere la merke til"],
  opplevelser: ["Midt i opplevelsen", "Dere to", "Det morsomste øyeblikket"],
  mat: ["Maten før første bit", "Første bit", "Stedet dere spiste"],
  shopping: ["Det kuleste dere fant", "Noe dere kjøpte", "Butikken"],
  romantisk: ["Dere to", "Utsikten eller stemningen"],
};
function questsOf(it: Item): string[] {
  return it.subs && it.subs.length ? it.subs : DEFAULT_QUESTS[it.category] ?? [];
}
const LEVEL_AT = [0, 1, 10, 25, 40];
const LEVEL_NAMES = ["Søvnig kapybara", "Våken kapybara", "Blomsterkapybara", "Skjerfkapybara", "Stjernekapybara", "Kongekapybara"];
const HOLY = ["⛩", "🙏", "🌟", "🛕", "🦁"];
const CONFETTI = ["#FF8FAB", "#FFD166", "#BFE8D9", "#BE2E62"];
type Badge = { id: string; icon: string; name: string; desc: string; cur: number; goal: number; got: boolean };
function mapsUrl(it: { title: string; city: string | null }): string {
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(it.title + " " + (it.city ?? "Osaka") + " Japan");
}
const AUTH = { apikey: KEY, Authorization: "Bearer " + KEY };

const urlCache = new Map<string, Promise<string>>();
function photoUrl(code: string, name: string): Promise<string> {
  const key = code + "/" + name;
  let p = urlCache.get(key);
  if (!p) {
    p = fetch(STORE + key, { headers: AUTH }).then(async (res) => {
      if (!res.ok) throw new Error("photo " + res.status);
      return URL.createObjectURL(await res.blob());
    });
    p.catch(() => urlCache.delete(key));
    urlCache.set(key, p);
  }
  return p;
}
async function putPhoto(code: string, name: string, blob: Blob): Promise<void> {
  const res = await fetch(STORE + code + "/" + name, {
    method: "POST",
    headers: { ...AUTH, "Content-Type": "image/jpeg" },
    body: blob,
  });
  if (!res.ok) throw new Error("upload " + res.status);
}
function dropPhoto(code: string, name: string): Promise<unknown> {
  return fetch(STORE + code + "/" + name, { method: "DELETE", headers: AUTH }).catch(() => null);
}
async function toJpeg(file: Blob, max: number, quality: number): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("image"));
      el.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight, 1));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("blob"))), "image/jpeg", quality);
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (Number(c) ^ (Math.random() * 16) >> (Number(c) / 4)).toString(16));
}

function Pic({ code, name, alt, className }: { code: string; name: string; alt: string; className: string }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let on = true;
    setSrc(null);
    photoUrl(code, name).then((u) => { if (on) setSrc(u); }).catch(() => undefined);
    return () => { on = false; };
  }, [code, name]);
  return src ? <img className={className} src={src} alt={alt} /> : <span className={className + " kb-ph"} aria-hidden="true" />;
}

const CATS = [
  { id: "steder", label: "Steder", icon: "🏯" },
  { id: "opplevelser", label: "Opplevelser", icon: "🐶" },
  { id: "mat", label: "Mat", icon: "🍜" },
  { id: "shopping", label: "Shopping", icon: "🛍️" },
  { id: "romantisk", label: "Romantisk", icon: "❤️" },
];
const CITY_ORDER = ["Osaka", "Kyoto", "Nara", "Kobe", "Uji", "Himeji"];
const CITY_ICON: Record<string, string> = { Osaka: "🐙", Kyoto: "⛩", Nara: "🦌", Kobe: "🚤", Uji: "🍵", Himeji: "🏯" };
const ICONS = [
  "🌸", "🏯", "⛩️", "🗼", "🎋", "🦌", "🏮", "🌃",
  "♨️", "👘", "🎢", "🎤", "📸", "🕹️", "🍵", "🐶",
  "🍜", "🍣", "🐙", "🍢", "🍓", "🍰", "🍙", "🥩",
  "🛍️", "🎁", "💄", "👕", "🎰", "🚄", "🗻", "❄️",
  "❤️", "🌇", "🕯️", "🎥", "🗺️", "✨", "🎆", "🐹",
  "🎡", "🍶", "🚤", "🥟", "🐟", "🍡", "📖", "🪆",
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

function Ico({ e }: { e: string }) {
  const art = ICON_ART[e.replace(/\uFE0F/g, "")];
  if (!art) return <>{e}</>;
  return (
    <svg className="kb-svg" viewBox="0 0 48 48" aria-hidden="true">
      <g fill="none" stroke="#3A2420" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: art }} />
    </svg>
  );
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

function Capy({ asleep, level = 1 }: { asleep: boolean; level?: number }) {
  return (
    <svg viewBox="0 0 120 96" role="img" aria-label="Rosa kapybara med yuzu på hodet">
      {level >= 5 ? (
        <path d="M43 24l3-17 9 9 5-12 5 12 9-9 3 17z" fill="#FFD166" stroke="#E2A04E" strokeWidth="2" strokeLinejoin="round" />
      ) : (
        <>
          <circle cx="60" cy="16" r="11" fill="#FFD166" />
          <ellipse cx="67" cy="6" rx="6" ry="3" fill="#7CC6A4" transform="rotate(-25 67 6)" />
        </>
      )}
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
      {level >= 3 ? <path d="M27 79q33 10 66 0v8q-33 10-66 0z" fill="#E85D75" /> : null}
      {level >= 2 ? (
        <g transform="translate(89 30)">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-6" rx="3.6" ry="5" fill="#fff" stroke="#FF8FAB" strokeWidth="1.2" transform={"rotate(" + a + ")"} />
          ))}
          <circle r="2.6" fill="#FFD166" />
        </g>
      ) : null}
      {level >= 4 ? (
        <g fill="#FFD166">
          <path d="M12 12q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8z" />
          <path d="M108 36q1 5 6 6-5 1-6 6-1-5-6-6 5-1 6-6z" />
        </g>
      ) : null}
    </svg>
  );
}

function ItemRow({ item, pics, rates, code, onOpen, onStamp }: { item: Item; pics: Photo[]; rates: Rating[]; code: string; onOpen: () => void; onStamp: () => void }) {
  const hearts = rates.filter((r) => r.hearts);
  const done = !!item.done_at;
  return (
    <div className={"kb-item" + (done ? " done" : "")}>
      <button type="button" className="kb-main" onClick={onOpen} aria-label={"Åpne " + item.title}>
        <span className="kb-ico" aria-hidden="true">{pics.length ? <Pic code={code} name={pics[0].file + "_t.jpg"} alt="" className="kb-thumb" /> : <Ico e={item.icon || "🌸"} />}</span>
        <span style={{ minWidth: 0, display: "block" }}>
          <span className="kb-title">{item.title}</span>
          <span className="kb-tags">
            {item.city ? <span className="kb-tag">{item.city}</span> : null}
            {item.needs_booking && !done ? <span className="kb-tag book">Må bestilles</span> : null}
            {item.extra && !done ? <span className="kb-tag extra">Ekstra idé</span> : null}
            {item.planned_date && !done ? <span className="kb-tag date">{dayLabel(item.planned_date)}</span> : null}
            {done && item.done_by ? <span className="kb-tag">Stemplet av {item.done_by}</span> : null}
            {pics.length ? <span className="kb-tag">📷 {pics.length}</span> : null}
            {done && hearts.length ? <span className="kb-tag love">♥ {hearts.map((r) => r.who.slice(0, 1) + " " + r.hearts).join(" · ")}</span> : null}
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

function QuestCard({
  item, pics, code, busy, onAdd, onView, onOpen, onStamp, onRemove,
}: {
  item: Item; pics: Photo[]; code: string; busy: string | null;
  onAdd: (quest: string, files: FileList) => void; onView: (p: Photo) => void;
  onOpen: () => void; onStamp: () => void; onRemove: () => void;
}) {
  const quests = questsOf(item);
  const done = !!item.done_at;
  const got = quests.filter((q) => pics.some((p) => p.quest === q)).length;
  return (
    <section className={"kb-quest" + (done ? " done" : "")}>
      <button type="button" className="kb-quest-head" onClick={onOpen} aria-label={"Åpne " + item.title}>
        <span className="kb-ico" aria-hidden="true"><Ico e={item.icon || "🌸"} /></span>
        <span>
          <span className="kb-title">{item.title}</span>
          <span className="kb-muted kb-quest-n">{got} av {quests.length} bildeoppdrag{done ? " · stemplet" : ""}</span>
        </span>
      </button>
      {item.info ? <p className="kb-quest-info">{item.info}</p> : null}
      <ul className="kb-qlist">
        {quests.map((q) => {
          const p = pics.find((x) => x.quest === q);
          const loading = busy === item.id + "|" + q;
          return (
            <li key={q} className={p ? "got" : ""}>
              {p ? (
                <button type="button" className="kb-qpic" onClick={() => onView(p)} aria-label={"Vis bildet: " + q}>
                  <Pic code={code} name={p.file + "_t.jpg"} alt="" className="kb-qimg" />
                </button>
              ) : (
                <label className="kb-qpic kb-qadd">
                  <input
                    className="kb-sr"
                    type="file"
                    accept="image/*"
                    disabled={busy !== null}
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length) onAdd(q, e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <span aria-hidden="true">{loading ? "…" : "📷"}</span>
                  <span className="kb-sr">{loading ? "Laster opp" : "Ta bilde: " + q}</span>
                </label>
              )}
              <span className="kb-qtext">{q}</span>
              {p ? <span className="kb-qcheck" aria-hidden="true">✓</span> : null}
            </li>
          );
        })}
      </ul>
      <div className="kb-quest-foot">
        <span className="kb-bar"><i style={{ width: (quests.length ? Math.round((got / quests.length) * 100) : 0) + "%" }} /></span>
        <button type="button" className={"kb-paw" + (done ? " on" : "")} onClick={onStamp} aria-pressed={done} aria-label={done ? "Fjern stempel på " + item.title : "Stemple " + item.title}>
          <Paw />
        </button>
      </div>
      {!done ? <button type="button" className="kb-link kb-quest-rm" onClick={onRemove}>Ikke i dag likevel</button> : null}
    </section>
  );
}

function Sheet({
  initial, isNew, code, pics, uploading, who, rates, onRate, onAddPics, onDelPic, onSave, onDelete, onClose,
}: {
  initial: Item; isNew: boolean; code: string; pics: Photo[]; uploading: boolean;
  who: string; rates: Rating[]; onRate: (hearts: number | null, comment: string | null) => void;
  onAddPics: (files: FileList) => void; onDelPic: (p: Photo) => void;
  onSave: (it: Item) => void; onDelete: (id: string) => void; onClose: () => void;
}) {
  const [view, setView] = useState<Photo | null>(null);
  const [d, setD] = useState<Item>(initial);
  const [confirmDel, setConfirmDel] = useState(false);
  const set = (patch: Partial<Item>) => setD((prev) => ({ ...prev, ...patch }));
  const title = d.title.trim();
  return (
    <div className="kb-back" onClick={onClose}>
      <div className="kb-sheet" role="dialog" aria-modal="true" aria-label={isNew ? "Ny ting" : "Rediger"} onClick={(e) => e.stopPropagation()}>
        <h2>{isNew ? "Ny ting på lista" : d.title}</h2>
        {!isNew ? (
          <div className="kb-info">
            {d.info ? <p>{d.info}</p> : null}
            {d.subs && d.subs.length ? (
              <>
                <b className="kb-subs-h">Bildeoppdrag her</b>
                <ul className="kb-subs">
                  {d.subs.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </>
            ) : null}
            <a href={mapsUrl(d)} target="_blank" rel="noopener noreferrer">Finn i Google Maps ↗</a>
          </div>
        ) : null}
        {!isNew && d.done_at ? (
          <div className="kb-f">
            Hva syntes dere?
            <div className="kb-rates">
              {PEOPLE.map((name) => {
                const r = rates.find((x) => x.who === name);
                const n0 = r?.hearts ?? 0;
                return (
                  <div className="kb-rate" key={name}>
                    <span className="kb-rate-name">{name}</span>
                    {name === who ? (
                      <>
                        <span className="kb-hearts" role="group" aria-label="Dine hjerter">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button type="button" key={n} aria-pressed={n0 >= n} aria-label={n + " av 5 hjerter"} onClick={() => onRate(n0 === n ? null : n, r?.comment ?? null)}>♥</button>
                          ))}
                        </span>
                        <input
                          type="text"
                          className="kb-rate-in"
                          defaultValue={r?.comment ?? ""}
                          maxLength={200}
                          placeholder="Én linje om hva du syntes"
                          aria-label="Din kommentar"
                          onBlur={(e) => {
                            const v = e.target.value.trim() || null;
                            if (v !== (r?.comment ?? null)) onRate(r?.hearts ?? null, v);
                          }}
                        />
                      </>
                    ) : (
                      <>
                        <span className="kb-hearts ro" role="img" aria-label={n0 ? n0 + " av 5 hjerter" : "Ikke vurdert ennå"}>
                          {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n0 >= n ? "on" : ""}>♥</span>)}
                        </span>
                        <span className="kb-rate-txt">{r?.comment || (n0 ? "" : "Ikke vurdert ennå")}</span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
        <label className="kb-f">
          Hva vil dere gjøre?
          <input type="text" value={d.title} maxLength={200} onChange={(e) => set({ title: e.target.value })} placeholder="F.eks. Spise ramen i Namba" />
        </label>
        <div className="kb-f">
          Ikon
          <div className="kb-icons">
            {ICONS.map((ic) => (
              <button type="button" key={ic} aria-pressed={d.icon === ic} aria-label={"Ikon " + ic} onClick={() => set({ icon: ic })}><Ico e={ic} /></button>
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
              {(d.city && !CITY_ORDER.includes(d.city) ? [...CITY_ORDER, d.city] : CITY_ORDER).map((c) => <option key={c} value={c}>{c}</option>)}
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
        {isNew ? (
          <p className="kb-muted" style={{ margin: "12px 0 0" }}>Lagre først, så kan dere legge til bilder.</p>
        ) : (
          <div className="kb-f">
            Bilder
            <div className="kb-pics">
              {pics.map((p) => (
                <button type="button" key={p.id} className="kb-pic" onClick={() => setView(p)} aria-label="Vis bilde">
                  <Pic code={code} name={p.file + "_t.jpg"} alt="" className="kb-pic-img" />
                </button>
              ))}
              <label className="kb-pic kb-pic-add">
                <input
                  className="kb-sr"
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length) onAddPics(e.target.files);
                    e.target.value = "";
                  }}
                />
                <span aria-hidden="true">{uploading ? "…" : "+"}</span>
                <span className="kb-sr">{uploading ? "Laster opp" : "Legg til bilde"}</span>
              </label>
            </div>
          </div>
        )}
        {view ? (
          <div className="kb-view" onClick={() => setView(null)}>
            <Pic code={code} name={view.file + ".jpg"} alt="Bilde fra turen" className="kb-view-img" />
            <div className="kb-view-bar" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="kb-btn danger" onClick={() => { onDelPic(view); setView(null); }}>Slett bilde</button>
              <button type="button" className="kb-btn" onClick={() => setView(null)}>Lukk</button>
            </div>
          </div>
        ) : null}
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
  const [tab, setTab] = useState<"idag" | "liste" | "plan" | "minner">("idag");
  const [cat, setCat] = useState("alle");
  const [city, setCity] = useState<string | null>(null);
  const [hideDone, setHideDone] = useState(false);
  const [hideExtra, setHideExtra] = useState(false);
  const [groupBy, setGroupBy] = useState<"cat" | "city">("cat");
  const [sheet, setSheet] = useState<{ item: Item; isNew: boolean } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [pickId, setPickId] = useState<string | null>(null);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [cheer, setCheer] = useState<string | null>(null);
  const [chooser, setChooser] = useState(false);
  const [chooserQ, setChooserQ] = useState("");
  const [upQuest, setUpQuest] = useState<string | null>(null);
  const [wallPic, setWallPic] = useState<Photo | null>(null);
  const pending = useRef(0);

  useEffect(() => {
    const m = /k=([a-f0-9]{16,64})/i.exec(window.location.hash);
    let c = readStore("kb_code");
    if (m) {
      c = m[1];
      writeStore("kb_code", c);
    } else if (c) {
      // Keep the code in the address so "Add to Home Screen" saves a link that opens the list directly.
      try {
        window.history.replaceState(null, "", window.location.pathname + window.location.search + "#k=" + c);
      } catch {
        /* ignore */
      }
    }
    setCode(c);
    setWho(readStore("kb_who"));
    if (readStore("kb_group") === "city") setGroupBy("city");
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
      const [data, pics, rates] = await Promise.all([
        rpc<Item[]>("bl_list", { p_code: code }),
        rpc<Photo[]>("bl_photos", { p_code: code }),
        rpc<Rating[]>("bl_ratings", { p_code: code }),
      ]);
      if (pending.current === 0) {
        setItems(data);
        setPhotos(pics);
        setRatings(rates);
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
    if (code) {
      photos.filter((p) => p.item_id === id).forEach((p) => {
        void dropPhoto(code, p.file + ".jpg");
        void dropPhoto(code, p.file + "_t.jpg");
      });
    }
    setPhotos((prev) => prev.filter((p) => p.item_id !== id));
    pending.current += 1;
    try {
      await rpc("bl_delete", { p_code: code, p_id: id });
    } catch {
      setToast("Kunne ikke slette. Sjekk nettet og prøv igjen.");
    } finally {
      pending.current -= 1;
      void load();
    }
  }, [code, load, photos]);

  const addPics = useCallback(async (itemId: string, files: FileList, quest: string | null = null) => {
    if (!code) return;
    const list = Array.from(files).slice(0, quest ? 1 : 10);
    setUploading(true);
    if (quest) setUpQuest(itemId + "|" + quest);
    pending.current += 1;
    try {
      for (const f of list) {
        const id = newId();
        const [full, thumb] = await Promise.all([toJpeg(f, 1600, 0.82), toJpeg(f, 320, 0.72)]);
        await putPhoto(code, id + ".jpg", full);
        await putPhoto(code, id + "_t.jpg", thumb);
        const row = await rpc<Photo>("bl_photo_add2", { p_code: code, p_item: itemId, p_file: id, p_by: who, p_quest: quest });
        setPhotos((prev) => [...prev, row]);
      }
      if (quest) {
        const it = (items ?? []).find((x) => x.id === itemId);
        if (it && !it.done_at) {
          const have = new Set(photos.filter((p) => p.item_id === itemId && p.quest).map((p) => p.quest as string));
          have.add(quest);
          if (questsOf(it).every((q) => have.has(q))) {
            void save({ ...it, done_at: new Date().toISOString(), done_by: who });
            setToast("Alle bildeoppdrag fullført. Stemplet! 🐾");
          }
        }
      }
    } catch {
      setToast("Kunne ikke laste opp bildet. Prøv igjen.");
    } finally {
      pending.current -= 1;
      setUploading(false);
      setUpQuest(null);
      void load();
    }
  }, [code, who, load, items, photos, save]);

  const delPic = useCallback(async (p: Photo) => {
    if (!code) return;
    setPhotos((prev) => prev.filter((x) => x.id !== p.id));
    pending.current += 1;
    try {
      await rpc("bl_photo_del", { p_code: code, p_id: p.id });
      void dropPhoto(code, p.file + ".jpg");
      void dropPhoto(code, p.file + "_t.jpg");
    } catch {
      setToast("Kunne ikke slette bildet. Prøv igjen.");
    } finally {
      pending.current -= 1;
      void load();
    }
  }, [code, load]);

  const rate = useCallback(async (itemId: string, hearts: number | null, comment: string | null) => {
    if (!code || !who) return;
    const mine: Rating = { item_id: itemId, who, hearts, comment };
    setRatings((prev) => [...prev.filter((r) => !(r.item_id === itemId && r.who === who)), mine]);
    pending.current += 1;
    try {
      await rpc("bl_rate", { p_code: code, p_item: itemId, p_who: who, p_hearts: hearts, p_comment: comment });
    } catch {
      setToast("Kunne ikke lagre hjertene. Prøv igjen.");
    } finally {
      pending.current -= 1;
      void load();
    }
  }, [code, who, load]);

  const byRate = useMemo(() => {
    const m = new Map<string, Rating[]>();
    ratings.forEach((r) => {
      const l = m.get(r.item_id);
      if (l) l.push(r);
      else m.set(r.item_id, [r]);
    });
    return m;
  }, [ratings]);

  const byItem = useMemo(() => {
    const m = new Map<string, Photo[]>();
    photos.forEach((p) => {
      const l = m.get(p.item_id);
      if (l) l.push(p);
      else m.set(p.item_id, [p]);
    });
    return m;
  }, [photos]);

  const stamp = (it: Item) => {
    const done = !!it.done_at;
    void save({ ...it, done_at: done ? null : new Date().toISOString(), done_by: done ? null : who });
    if (!done) setToast("Stemplet! Åpne tingen for å gi hjerter 💕");
  };

  const all = useMemo(() => items ?? [], [items]);
  // Extra ideas only count toward the totals once they are stamped, so the list never feels like homework.
  const counted = useMemo(() => all.filter((i) => !i.extra || i.done_at), [all]);
  const doneCount = all.filter((i) => i.done_at).length;
  const total = counted.length;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;
  const cityList = useMemo(() => {
    const found = Array.from(new Set(all.map((i) => i.city).filter((c): c is string => !!c)));
    return [...CITY_ORDER.filter((c) => found.includes(c)), ...found.filter((c) => !CITY_ORDER.includes(c)).sort()];
  }, [all]);

  const today = mounted ? ymd(new Date()) : TRIP_END;
  const daysLeft = Math.round((fromYmd(TRIP_END).getTime() - fromYmd(today).getTime()) / 86400000);

  const visible = all.filter((i) => (cat === "alle" || i.category === cat) && (!city || i.city === city) && !(hideDone && i.done_at) && !(hideExtra && i.extra && !i.done_at));

  const groups: { key: string; label: string; icon: string; has: (i: Item) => boolean }[] = groupBy === "city"
    ? [
        ...cityList.map((c) => ({ key: c, label: c, icon: CITY_ICON[c] ?? "🗺", has: (i: Item) => i.city === c })),
        { key: "overalt", label: "Hvor som helst", icon: "🗺", has: (i: Item) => !i.city },
      ]
    : CATS.map((c) => ({ key: c.id, label: c.label, icon: c.icon, has: (i: Item) => i.category === c.id }));

  const todayItems = all.filter((i) => i.planned_date === today || (!!i.done_at && ymd(new Date(i.done_at)) === today));
  const chooserList = chooser
    ? all.filter((i) => !i.done_at && i.planned_date !== today && (i.title + " " + (i.city ?? "")).toLowerCase().includes(chooserQ.trim().toLowerCase())).slice(0, 60)
    : [];

  const doneDays = useMemo(() => {
    const m = new Map<string, Item[]>();
    all.forEach((i) => {
      if (!i.done_at) return;
      const day = ymd(new Date(i.done_at));
      const l = m.get(day);
      if (l) l.push(i);
      else m.set(day, [i]);
    });
    return Array.from(m.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [all]);

  let level = LEVEL_AT.filter((n) => doneCount >= n).length - 1;
  if (total > 0 && doneCount >= total) level = 5;
  const nextAt = level < 4 ? LEVEL_AT[level + 1] : level === 4 ? total : null;

  const badges = useMemo<Badge[]>(() => {
    const done = all.filter((i) => i.done_at);
    const cnt = (f: (i: Item) => boolean) => done.filter(f).length;
    const tot = (f: (i: Item) => boolean) => counted.filter(f).length;
    const cat = (c: string) => (i: Item) => i.category === c;
    const inCity = (c: string) => (i: Item) => i.city === c;
    const holy = (i: Item) => HOLY.includes((i.icon ?? "").replace(/\uFE0F/g, ""));
    const both = all.filter((i) => PEOPLE.every((n) => ratings.some((r) => r.item_id === i.id && r.who === n && r.hearts))).length;
    const B = (id: string, icon: string, name: string, desc: string, cur: number, goal: number): Badge =>
      ({ id, icon, name, desc, cur: Math.min(cur, goal), goal, got: goal > 0 && cur >= goal });
    return [
      B("first", "✨", "Første stempel", "Stemple den første tingen", done.length, 1),
      B("mat5", "🍜", "Matmons", "Smak 5 ting fra matlista", cnt(cat("mat")), 5),
      B("matall", "🍣", "Alt smakt", "Smak alt på matlista", cnt(cat("mat")), tot(cat("mat"))),
      B("holy3", "⛩", "Tempelløper", "Besøk 3 templer eller helligdommer", cnt(holy), 3),
      B("osaka", "🏯", "Osaka fullført", "Stemple alt i Osaka", cnt(inCity("Osaka")), tot(inCity("Osaka"))),
      B("kyoto", "🎋", "Kyoto fullført", "Stemple alt i Kyoto", cnt(inCity("Kyoto")), tot(inCity("Kyoto"))),
      B("nara", "🦌", "Nara fullført", "Stemple alt i Nara", cnt(inCity("Nara")), tot(inCity("Nara"))),
      B("opp5", "🎢", "Eventyrere", "Gjør 5 opplevelser", cnt(cat("opplevelser")), 5),
      B("shop5", "🛍", "Shoppingproffer", "Stemple 5 shoppingting", cnt(cat("shopping")), 5),
      B("rom", "❤", "Romantikere", "Gjør alt på den romantiske lista", cnt(cat("romantisk")), tot(cat("romantisk"))),
      B("foto10", "📸", "Fotografer", "Legg inn 10 bilder", photos.length, 10),
      B("hearts5", "💑", "Hjertevenner", "Gi hjerter begge to på 5 ting", both, 5),
      B("half", "🌸", "Halvveis", "Stemple halve lista", done.length, Math.ceil(total / 2)),
      B("all", "🎆", "Alt stemplet", "Stemple hele lista", done.length, total),
    ];
  }, [all, counted, total, photos, ratings]);

  useEffect(() => {
    if (items === null) return;
    const got = badges.filter((b) => b.got).map((b) => b.id);
    const raw = readStore("kb_badges");
    if (raw === null) {
      writeStore("kb_badges", JSON.stringify(got));
      return;
    }
    let seen: string[] = [];
    try {
      seen = JSON.parse(raw) as string[];
    } catch {
      /* ignore */
    }
    const fresh = got.filter((id) => !seen.includes(id));
    if (fresh.length) {
      writeStore("kb_badges", JSON.stringify([...seen, ...fresh]));
      setCheer(fresh[0]);
    }
  }, [badges, items]);
  const cheerBadge = cheer ? badges.find((b) => b.id === cheer) ?? null : null;
  const wallItem = wallPic ? all.find((i) => i.id === wallPic.item_id) ?? null : null;

  const roll = () => {
    const pool = all.filter((i) => !i.done_at && (!city || !i.city || i.city === city));
    const rest = pool.filter((i) => i.id !== pickId);
    const from = rest.length ? rest : pool;
    if (!from.length) {
      setToast(city ? "Ingenting igjen i " + city + " 🎉" : "Alt er stemplet 🎉");
      return;
    }
    setPickId(from[Math.floor(Math.random() * from.length)].id);
  };
  const picked = pickId ? all.find((i) => i.id === pickId) ?? null : null;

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
    const id = newId();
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
    try {
      window.history.replaceState(null, "", window.location.pathname + window.location.search + "#k=" + m[1]);
    } catch {
      /* ignore */
    }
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
            <Capy asleep={doneCount === 0} level={level} />
            <div>
              <h1>Vår Japan-liste</h1>
              <p>
                {daysLeft > 0 ? `${daysLeft} dager igjen sammen` : daysLeft === 0 ? "Siste dag sammen" : "For en tur!"}
              </p>
              <p className="kb-lvl">{LEVEL_NAMES[level]}{nextAt !== null && nextAt > doneCount ? " · " + (nextAt - doneCount) + " til neste nivå" : ""}</p>
            </div>
          </header>
          <section className="kb-card kb-prog" aria-label="Fremgang">
            <div className="kb-prog-top">
              <span><b>{doneCount}</b> av {total} stemplet</span>
              <span className="kb-muted">{pct} %</span>
            </div>
            <div className="kb-bar"><i style={{ width: pct + "%" }} /></div>
          </section>
          <button type="button" className="kb-dice" onClick={roll}><span aria-hidden="true">🎲 </span>Hva skal vi gjøre i dag?</button>
          {err === "net" ? <p className="kb-muted" role="status">Ingen kontakt akkurat nå. Viser sist lagrede liste.</p> : null}

          {tab === "idag" ? (
            <>
              <div className="kb-sec">
                <h2>I dag</h2>
                <span>{dayLabel(today)}</span>
              </div>
              {todayItems.length === 0 ? (
                <div className="kb-card kb-today-empty">
                  <p>Hva skal dere finne på i dag?</p>
                  <button type="button" className="kb-btn" onClick={() => { setChooserQ(""); setChooser(true); }}>Velg dagens eventyr</button>
                  <span className="kb-muted">Eller trykk på terningen over og la kapybaraen velge.</span>
                </div>
              ) : null}
              {todayItems.map((i) => (
                <QuestCard
                  key={i.id}
                  item={i}
                  pics={byItem.get(i.id) ?? NO_PICS}
                  code={code}
                  busy={uploading ? upQuest ?? "" : null}
                  onAdd={(q, files) => void addPics(i.id, files, q)}
                  onView={(ph) => setWallPic(ph)}
                  onOpen={() => setSheet({ item: i, isNew: false })}
                  onStamp={() => stamp(i)}
                  onRemove={() => void save({ ...i, planned_date: null })}
                />
              ))}
              {todayItems.length ? (
                <button type="button" className="kb-btn ghost kb-more" onClick={() => { setChooserQ(""); setChooser(true); }}>+ Legg til mer i dag</button>
              ) : null}
            </>
          ) : tab === "liste" ? (
            <>
              <div className="kb-chips" role="group" aria-label="Kategori">
                <button type="button" className="kb-chip" aria-pressed={cat === "alle"} onClick={() => setCat("alle")}>Alle</button>
                {CATS.map((c) => (
                  <button type="button" key={c.id} className="kb-chip" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
                    <span className="kb-ci" aria-hidden="true"><Ico e={c.icon} /></span>{c.label}
                  </button>
                ))}
              </div>
              <div className="kb-chips" role="group" aria-label="By og filter">
                <button
                  type="button"
                  className="kb-chip sm"
                  aria-pressed={groupBy === "city"}
                  onClick={() => { const g = groupBy === "city" ? "cat" : "city"; setGroupBy(g); writeStore("kb_group", g); }}
                >
                  Vis etter område
                </button>
                {cityList.map((c) => (
                  <button type="button" key={c} className="kb-chip sm" aria-pressed={city === c} onClick={() => setCity(city === c ? null : c)}>{c}</button>
                ))}
                <button type="button" className="kb-chip sm" aria-pressed={hideDone} onClick={() => setHideDone(!hideDone)}>Skjul stemplede</button>
                <button type="button" className="kb-chip sm" aria-pressed={hideExtra} onClick={() => setHideExtra(!hideExtra)}>Skjul ekstra ideer</button>
              </div>
              {items === null ? (
                <p className="kb-empty">Henter lista ...</p>
              ) : visible.length === 0 ? (
                <p className="kb-empty">Ingenting igjen her 🎉</p>
              ) : (
                groups.filter((g) => visible.some(g.has)).map((g) => {
                  const inG = counted.filter(g.has);
                  return (
                    <section key={g.key}>
                      <div className="kb-sec">
                        <h2><span className="kb-ci" aria-hidden="true"><Ico e={g.icon} /></span>{g.label}</h2>
                        <span>{inG.length ? inG.filter((i) => i.done_at).length + "/" + inG.length : "ekstra ideer"}</span>
                      </div>
                      <div className="kb-list">
                        {visible.filter(g.has).map((i) => (
                          <ItemRow key={i.id} item={i} pics={byItem.get(i.id) ?? NO_PICS} rates={byRate.get(i.id) ?? NO_RATES} code={code} onOpen={() => setSheet({ item: i, isNew: false })} onStamp={() => stamp(i)} />
                        ))}
                      </div>
                    </section>
                  );
                })
              )}
            </>
          ) : tab === "plan" ? (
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
                          <ItemRow key={i.id} item={i} pics={byItem.get(i.id) ?? NO_PICS} rates={byRate.get(i.id) ?? NO_RATES} code={code} onOpen={() => setSheet({ item: i, isNew: false })} onStamp={() => stamp(i)} />
                        ))}
                      </div>
                    ) : (
                      <p className="none">Ingenting planlagt</p>
                    )}
                  </section>
                );
              })}
            </>
          ) : (
            <>
              <div className="kb-sec">
                <h2>Merker</h2>
                <span>{badges.filter((b) => b.got).length}/{badges.length}</span>
              </div>
              <div className="kb-badges">
                {badges.map((b) => (
                  <div key={b.id} className={"kb-badge" + (b.got ? " got" : "")}>
                    <div className="kb-badge-ico" aria-hidden="true"><Ico e={b.icon} /></div>
                    <b>{b.name}</b>
                    <span>{b.desc}</span>
                    <span className="kb-badge-n">{b.got ? "Klart! 🎉" : b.cur + " av " + b.goal}</span>
                  </div>
                ))}
              </div>
              <div className="kb-sec">
                <h2>Det vi har gjort</h2>
                <span>{doneCount}</span>
              </div>
              {doneDays.length ? (
                doneDays.map(([day, list]) => (
                  <section className="kb-day" key={day}>
                    <h3>{dayLabel(day)}</h3>
                    <div className="kb-list">
                      {list.map((i) => (
                        <div key={i.id}>
                          <ItemRow item={i} pics={byItem.get(i.id) ?? NO_PICS} rates={byRate.get(i.id) ?? NO_RATES} code={code} onOpen={() => setSheet({ item: i, isNew: false })} onStamp={() => stamp(i)} />
                          {(byRate.get(i.id) ?? NO_RATES).filter((r) => r.comment).map((r) => (
                            <p className="kb-quote" key={r.who}><b>{r.who}:</b> {r.comment}</p>
                          ))}
                        </div>
                      ))}
                    </div>
                  </section>
                ))
              ) : (
                <p className="kb-empty">Ingenting stemplet ennå. Det første stempelet venter!</p>
              )}
              <div className="kb-sec">
                <h2>Bildene våre</h2>
                <span>{photos.length}</span>
              </div>
              {photos.length ? (
                <div className="kb-wall">
                  {[...photos].reverse().map((p) => (
                    <button type="button" key={p.id} className="kb-pic" onClick={() => setWallPic(p)} aria-label={"Vis bilde fra " + (all.find((i) => i.id === p.item_id)?.title ?? "turen")}>
                      <Pic code={code} name={p.file + "_t.jpg"} alt="" className="kb-pic-img" />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="kb-empty">Ingen bilder ennå. Åpne en ting på lista og legg til det første.</p>
              )}
              <p className="kb-foot">
                Du stempler som {who}.{" "}
                <button type="button" className="kb-link" onClick={() => { writeStore("kb_who", ""); setWho(null); }}>Bytt person</button>
              </p>
            </>
          )}
        </div>
        <nav className="kb-nav" aria-label="Meny">
          <div>
            <button type="button" className="kb-tab" aria-pressed={tab === "idag"} onClick={() => setTab("idag")}><span aria-hidden="true">☀️</span><span>I dag</span></button>
            <button type="button" className="kb-tab" aria-pressed={tab === "liste"} onClick={() => setTab("liste")}><span aria-hidden="true">🐾</span><span>Liste</span></button>
            <button type="button" className="kb-add" onClick={newItem} aria-label="Legg til ny ting">+</button>
            <button type="button" className="kb-tab" aria-pressed={tab === "plan"} onClick={() => setTab("plan")}><span aria-hidden="true">📅</span><span>Plan</span></button>
            <button type="button" className="kb-tab" aria-pressed={tab === "minner"} onClick={() => setTab("minner")}><span aria-hidden="true">🏅</span><span>Minner</span></button>
          </div>
        </nav>
        {chooser ? (
          <div className="kb-back" onClick={() => setChooser(false)}>
            <div className="kb-sheet" role="dialog" aria-modal="true" aria-label="Velg dagens eventyr" onClick={(e) => e.stopPropagation()}>
              <h2>Hva gjør dere i dag?</h2>
              <label className="kb-f" style={{ marginTop: 0 }}>
                Søk
                <input type="text" value={chooserQ} onChange={(e) => setChooserQ(e.target.value)} placeholder="F.eks. Nara eller ramen" />
              </label>
              <div className="kb-list kb-choose">
                {chooserList.map((i) => (
                  <button type="button" key={i.id} className="kb-item kb-pickrow" onClick={() => void save({ ...i, planned_date: today })}>
                    <span className="kb-ico" aria-hidden="true"><Ico e={i.icon || "🌸"} /></span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span className="kb-title">{i.title}</span>
                      {i.city ? <span className="kb-tags"><span className="kb-tag">{i.city}</span></span> : null}
                    </span>
                    <span className="kb-pickplus" aria-hidden="true">+</span>
                  </button>
                ))}
                {chooserList.length === 0 ? <p className="kb-empty">Fant ingenting. Prøv et annet ord.</p> : null}
              </div>
              <div className="kb-actions">
                <button type="button" className="kb-btn" onClick={() => setChooser(false)}>Ferdig</button>
              </div>
            </div>
          </div>
        ) : null}
        {cheerBadge ? (
          <div className="kb-back" onClick={() => setCheer(null)}>
            <div className="kb-confetti" aria-hidden="true">
              {Array.from({ length: 18 }, (_, n) => (
                <i key={n} style={{ left: n * 5.5 + 2 + "%", animationDelay: (n % 6) * 0.12 + "s", background: CONFETTI[n % 4] }} />
              ))}
            </div>
            <div className="kb-sheet kb-pick" role="dialog" aria-modal="true" aria-label="Nytt merke" onClick={(e) => e.stopPropagation()}>
              <p className="kb-muted kb-pick-top">Nytt merke!</p>
              <div className="kb-pick-ico" aria-hidden="true"><Ico e={cheerBadge.icon} /></div>
              <h2>{cheerBadge.name}</h2>
              <p className="kb-pick-info">{cheerBadge.desc}</p>
              <div className="kb-actions">
                <button type="button" className="kb-btn" onClick={() => setCheer(null)}>Hurra!</button>
              </div>
            </div>
          </div>
        ) : null}
        {wallPic && !sheet ? (
          <div className="kb-view" onClick={() => setWallPic(null)}>
            <Pic code={code} name={wallPic.file + ".jpg"} alt="Bilde fra turen" className="kb-view-img" />
            <p className="kb-view-cap">
              {[wallPic.quest, wallItem ? wallItem.title : null].filter(Boolean).join(" – ")}{" · "}
              {new Date(wallPic.created_at).toLocaleDateString("nb-NO", { day: "numeric", month: "long" })}
            </p>
            <div className="kb-view-bar" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="kb-btn danger" onClick={() => { void delPic(wallPic); setWallPic(null); }}>Slett</button>
              {wallItem ? (
                <button type="button" className="kb-btn ghost" onClick={() => { setSheet({ item: wallItem, isNew: false }); setWallPic(null); }}>Åpne tingen</button>
              ) : null}
              <button type="button" className="kb-btn" onClick={() => setWallPic(null)}>Lukk</button>
            </div>
          </div>
        ) : null}
        {picked && !sheet ? (
          <div className="kb-back" onClick={() => setPickId(null)}>
            <div className="kb-sheet kb-pick" role="dialog" aria-modal="true" aria-label="Forslag" onClick={(e) => e.stopPropagation()}>
              <p className="kb-muted kb-pick-top">Kapybaraen foreslår{city ? " i " + city : ""}</p>
              <div className="kb-pick-ico" key={picked.id} aria-hidden="true"><Ico e={picked.icon || "🌸"} /></div>
              <h2>{picked.title}</h2>
              <div className="kb-tags kb-pick-tags">
                {picked.city ? <span className="kb-tag">{picked.city}</span> : null}
                {picked.needs_booking ? <span className="kb-tag book">Må bestilles</span> : null}
                {picked.planned_date ? <span className="kb-tag date">{dayLabel(picked.planned_date)}</span> : null}
              </div>
              {picked.info ? <p className="kb-pick-info">{picked.info}</p> : null}
              <div className="kb-actions">
                <button type="button" className="kb-btn ghost" onClick={roll}>Prøv en annen</button>
                <button type="button" className="kb-btn" onClick={() => { void save({ ...picked, planned_date: today }); setTab("idag"); setPickId(null); }}>Den tar vi i dag!</button>
              </div>
              <button type="button" className="kb-pick-close" onClick={() => setPickId(null)}>Lukk</button>
            </div>
          </div>
        ) : null}
        {sheet ? (
          <Sheet
            key={sheet.item.id}
            initial={sheet.item}
            isNew={sheet.isNew}
            code={code}
            pics={byItem.get(sheet.item.id) ?? NO_PICS}
            uploading={uploading}
            who={who}
            rates={byRate.get(sheet.item.id) ?? NO_RATES}
            onRate={(h, c) => void rate(sheet.item.id, h, c)}
            onAddPics={(files) => void addPics(sheet.item.id, files)}
            onDelPic={(p) => void delPic(p)}
            onClose={() => setSheet(null)}
            onSave={(it) => {
              setSheet(null);
              // The sheet never edits the stamp, so keep whatever the stamp is right now (the other phone may have changed it).
              const cur = all.find((x) => x.id === it.id);
              void save(cur ? { ...it, done_at: cur.done_at, done_by: cur.done_by } : it);
            }}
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
      {toast && !cheerBadge ? <div className="kb-toast" role="status">{toast}</div> : null}
    </div>
  );
}
