import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { bestiaryData } from "./data/bestiary";
import { armoryData } from "./data/armory";
import { locationsData } from "./data/locations";
import { timelineData } from "./data/timeline";

type Character = {
  id: string;
  name: string;
  faction: string;
  classification: string;
  status: string;
  killCount: number;
  communityId: number | null;
  pageRank: number | null;
  predictedRole: string | null;
};

type Game = {
  id: string;
  title: string;
  year: number;
  protagonists: string | null;
  blurb: string | null;
  outbreakClass: string | null;
  severity: number | null;
};

type Summary = {
  totalEntitiesTracked: number;
  totalScenesAnalyzed: number;
  globalInteractions: number;
  gameBreakdown: { gameId: string; title: string; interactions: number }[];
};

type Analytics = { model_accuracies: { name: string; cv_mean: number }[] };

function useFetch<T>(url: string, initial: T) {
  const [data, setData] = useState<T>(initial);
  useEffect(() => {
    fetch(url).then((r) => r.json()).then(setData).catch(() => {});
  }, [url]);
  return data;
}

const tilt = (i: number) => ({ "--r": `${((i * 37) % 9) - 4}deg` }) as CSSProperties;

function PageHead({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      <h2>{sub}</h2>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="panel">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function Bars({ rows }: { rows: { label: string; value: number; text?: string }[] }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <div className="bars">
      {rows.map((r) => (
        <div className="bar-row" key={r.label}>
          <span>{r.label}</span>
          <div className="bar"><i style={{ width: `${(r.value / max) * 100}%` }} /></div>
          <b>{r.text ?? r.value}</b>
        </div>
      ))}
    </div>
  );
}

function ListDetail({ items }: { items: { id: string; name: string; tag: string; body: ReactNode }[] }) {
  const [sel, setSel] = useState(items[0].id);
  const current = items.find((i) => i.id === sel) ?? items[0];
  return (
    <div className="split">
      <div className="list">
        {items.map((i) => (
          <button key={i.id} className={i.id === sel ? "on" : ""} onClick={() => setSel(i.id)}>
            <span>{i.name}</span><small>{i.tag}</small>
          </button>
        ))}
      </div>
      <div className="detail">
        <span className="idbox">ID: {current.id}</span>
        <h2>{current.name}</h2>
        {current.body}
      </div>
    </div>
  );
}

function Home({ chars }: { chars: Character[] }) {
  const top = [...chars].sort((a, b) => (b.pageRank ?? 0) - (a.pageRank ?? 0)).slice(0, 10);
  return (
    <section className="home">
      <div className="title-card">
        <small>VILLAGE OUTSKIRTS — TAPE 03</small>
        <h1>Resident Evil</h1>
        <h2>Analytics</h2>
        <p>Case board reconstructed from recovered field tapes. Some threads are still missing.</p>
      </div>
      <div className="board">
        {top.map((c, i) => (
          <div className="polaroid" style={tilt(i)} key={c.id}>
            <div className="photo">{c.name}</div>
            <em>PR: {(c.pageRank ?? 0).toFixed(3)}</em>
          </div>
        ))}
      </div>
    </section>
  );
}

function Dashboard({ chars, games, summary }: { chars: Character[]; games: Game[]; summary: Summary | null }) {
  const analytics = useFetch<Analytics>("/advanced_analytics.json", { model_accuracies: [] });

  const clusters = new Map<number, number>();
  chars.forEach((c) => clusters.set(c.communityId ?? -1, (clusters.get(c.communityId ?? -1) ?? 0) + 1));
  const clusterRows = [...clusters.entries()]
    .sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([id, n]) => ({ label: `Cluster ${id}`, value: n }));

  const topRows = [...chars]
    .sort((a, b) => (b.pageRank ?? 0) - (a.pageRank ?? 0)).slice(0, 8)
    .map((c) => ({ label: c.name, value: c.pageRank ?? 0, text: (c.pageRank ?? 0).toFixed(3) }));

  return (
    <section>
      <div className="stats">
        <div className="stat"><small>Total games</small><b>{games.length}</b></div>
        <div className="stat"><small>Total entities</small><b>{summary?.totalEntitiesTracked ?? "-"}</b></div>
        <div className="stat"><small>Total scenes</small><b>{summary?.totalScenesAnalyzed ?? "-"}</b></div>
        <div className="stat"><small>Interactions</small><b>{summary?.globalInteractions ?? "-"}</b></div>
      </div>
      <div className="grid2">
        <Panel title="Faction clusters (Louvain)"><Bars rows={clusterRows} /></Panel>
        <Panel title="Top entities by PageRank"><Bars rows={topRows} /></Panel>
        <Panel title="Model accuracy (5-fold CV)">
          <Bars rows={analytics.model_accuracies.map((m) => ({
            label: m.name, value: m.cv_mean, text: `${(m.cv_mean * 100).toFixed(1)}%`,
          }))} />
        </Panel>
        <Panel title="Interactions per game">
          <Bars rows={(summary?.gameBreakdown ?? []).map((g) => ({ label: g.title, value: g.interactions }))} />
        </Panel>
      </div>
    </section>
  );
}

function Characters({ chars }: { chars: Character[] }) {
  const [q, setQ] = useState("");
  const [cls, setCls] = useState("ALL");
  const hubs = new Set([...chars].sort((a, b) => (b.pageRank ?? 0) - (a.pageRank ?? 0)).slice(0, 10).map((c) => c.id));
  const classes = ["ALL", ...new Set(chars.map((c) => c.classification))];
  const shown = chars.filter(
    (c) => c.name.toLowerCase().includes(q.toLowerCase()) && (cls === "ALL" || c.classification === cls)
  );

  return (
    <section>
      <PageHead title="Subject Records" sub="Classified files" />
      <div className="filters">
        <input placeholder="> QUERY SUBJECT..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cls} onChange={(e) => setCls(e.target.value)}>
          {classes.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="cards">
        {shown.map((c, i) => (
          <div className="file" style={tilt(i)} key={c.id}>
            {hubs.has(c.id) && <span className="stamp">HUB SUBJECT</span>}
            <span className="tag">{c.classification}</span>
            <h3>{c.name}</h3>
            <small>ID: #{c.id.padStart(4, "0")}</small>
            <p><span>Faction cluster</span><b>GROUP {c.communityId ?? "?"}</b></p>
            <p><span>Status</span><b>{c.status}</b></p>
            <p><span>Predicted role</span><b>{c.predictedRole ?? "-"}</b></p>
            <p><span>PageRank</span><b>{(c.pageRank ?? 0).toFixed(3)}</b></p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Bestiary() {
  return (
    <section>
      <PageHead title="B.O.W. Catalog" sub="Bio-organic weaponry archive" />
      <ListDetail
        items={bestiaryData.map((b) => ({
          id: b.id, name: b.name, tag: b.id,
          body: (
            <>
              <div className="boxes">
                <div><small>Threat class</small><strong className={`threat ${b.threatClass.toLowerCase()}`}>{b.threatClass}</strong></div>
                <div><small>First encounter</small><strong>{b.firstAppearance}</strong></div>
              </div>
              <small className="label">Tactical weaknesses</small>
              <div className="chips">{b.weaknesses.map((w) => <span key={w}>{w}</span>)}</div>
              <small className="label">Subject profile</small>
              <p>{b.description}</p>
            </>
          ),
        }))}
      />
    </section>
  );
}

function Armory() {
  return (
    <section>
      <PageHead title="Armory Inventory" sub="Tactical equipment log" />
      <ListDetail
        items={armoryData.map((w) => ({
          id: w.id, name: w.name, tag: w.type,
          body: (
            <>
              <div className="boxes">
                <div><small>Weapon type</small><strong>{w.type}</strong></div>
                <div><small>Mag capacity</small><strong>{w.capacity}</strong></div>
              </div>
              <small className="label">Firepower rating</small>
              <Bars rows={[{ label: "", value: w.firepower * 10, text: `${w.firepower}/10` }]} />
              <small className="label">Technical description</small>
              <p>{w.description}</p>
            </>
          ),
        }))}
      />
    </section>
  );
}

function Locations() {
  const [sel, setSel] = useState(locationsData[0].id);
  const loc = locationsData.find((l) => l.id === sel) ?? locationsData[0];
  return (
    <section>
      <PageHead title="Global Incidents" sub="Territorial mapping" />
      <div className="split">
        <div className="radar">
          {locationsData.map((l) => (
            <button
              key={l.id}
              className={`dot ${l.id === sel ? "on" : ""}`}
              style={{ left: `${l.coordinates.x}%`, top: `${l.coordinates.y}%` }}
              onClick={() => setSel(l.id)}
              title={l.name}
            >
              {l.id === sel && <span>{l.name}</span>}
            </button>
          ))}
        </div>
        <div className="detail">
          <h2>{loc.name}</h2>
          <small>{loc.region}</small>
          <small className="label">Status</small>
          <span className="badge">{loc.status}</span>
          <small className="label">Major incidents</small>
          {loc.incidents.map((i) => <p key={i}>» {i}</p>)}
          <small className="label">Intel report</small>
          <p>{loc.description}</p>
        </div>
      </div>
    </section>
  );
}

function Timeline() {
  return (
    <section>
      <PageHead title="Master Timeline" sub="Chronological event log" />
      <div className="timeline">
        {timelineData.map((t) => (
          <div className="event" key={t.year + t.title}>
            <div className="year">{t.year}</div>
            <div className="event-card">
              <header><h3>{t.title}</h3><small>{t.month}</small></header>
              <span className="tag red">{t.classification}</span>
              <p>{t.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Games({ games }: { games: Game[] }) {
  return (
    <section>
      <PageHead title="Incident Logs" sub={`Documented cases: ${games.length}`} />
      <div className="cards">
        {games.map((g, i) => (
          <div className="polaroid big" style={tilt(i)} key={g.id}>
            <div className="photo">
              <span className="redacted">REDACTED</span>
              <b>{g.title}</b>
            </div>
            <header><h3>{g.title}</h3><span className="year-tag">{g.year}</span></header>
            <small>{g.protagonists ?? "—"}</small>
            <p>{g.blurb}</p>
            <small className="sev">{g.outbreakClass ?? "—"} · SEVERITY {g.severity ?? "?"}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

function Rec() {
  const [s, setS] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setS((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const f = (n: number) => String(n).padStart(2, "0");
  return <div className="rec">● REC {f(Math.floor(s / 3600))}:{f(Math.floor(s / 60) % 60)}:{f(s % 60)}</div>;
}

const TABS = ["Home", "Dashboard", "Characters", "Bestiary", "Locations", "Armory", "Timeline", "Games"] as const;

export default function App() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Home");
  const chars = useFetch<Character[]>("/api/characters", []);
  const games = useFetch<Game[]>("/api/games", []);
  const summary = useFetch<Summary | null>("/api/analytics/summary", null);

  return (
    <div className="app">
      <Rec />
      <header>
        <span className="logo">⚗ R.E. ANALYTICS</span>
        <nav>
          {TABS.map((t) => (
            <button key={t} className={t === tab ? "active" : ""} onClick={() => setTab(t)}>{t}</button>
          ))}
        </nav>
      </header>
      <main key={tab}>
        {tab === "Home" && <Home chars={chars} />}
        {tab === "Dashboard" && <Dashboard chars={chars} games={games} summary={summary} />}
        {tab === "Characters" && <Characters chars={chars} />}
        {tab === "Bestiary" && <Bestiary />}
        {tab === "Locations" && <Locations />}
        {tab === "Armory" && <Armory />}
        {tab === "Timeline" && <Timeline />}
        {tab === "Games" && <Games games={games} />}
      </main>
    </div>
  );
}