"use client";

import { FormEvent, useMemo, useState } from "react";

type Issue = {
  clause: string;
  problem: string;
  severity: string;
  category: string;
  lawReference?: string;
  slug?: string;
  whatToDo?: string;
};

type Report = {
  score: number;
  confidence: string;
  riskLevel: string;
  verdict: string;
  summary?: string[];
  rentalSummary?: { rentalType?: string; depositInfo?: string; landlordType?: string };
  illegalOrUnfair?: Issue[];
  missingClauses?: string[];
  okClauses?: string[];
  questionsToLandlord?: string[];
  negotiationAngles?: string[];
  nextStep?: string;
  disclaimer?: string;
  source?: string;
  model?: string;
  apiError?: string;
  rettsregel?: string;
};

const emptyForm = {
  contractText: "",
  monthlyRent: "",
  deposit: "",
  rentalType: "",
  noticePeriod: "",
  landlordType: "",
  notes: ""
};

const RETTSREGEL = "https://rettsregel.no";

export default function Leiekontrakt() {
  const [form, setForm] = useState(emptyForm);
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasEnoughInput = useMemo(() => {
    return form.contractText.trim().length > 120 || (!!form.monthlyRent && !!form.deposit);
  }, [form]);

  function update(key: keyof typeof emptyForm, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function analyze(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setReport(null);

    if (!hasEnoughInput) {
      setError("Lim inn kontraktteksten, eller fyll minst ut månedlig leie og depositum.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/analyser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Kunne ikke lage vurdering.");
      setReport(data);
      setTimeout(() => document.getElementById("rapport")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Noe gikk galt.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen text-slate-950">
      <Header />

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pb-16 pt-8 md:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:pb-24 lg:pt-12">
        <div className="flex flex-col justify-center">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-sm text-slate-600 shadow-sm backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Rettsregel Sjekk · Leiekontrakt
            </div>

            <h1 className="text-balance text-5xl font-semibold tracking-[-0.045em] text-slate-950 md:text-7xl">
              Er leiekontrakten din urimelig?
            </h1>

            <p className="mt-6 max-w-xl text-pretty text-lg leading-8 text-slate-600 md:text-xl">
              Lim inn leiekontrakten din. Vi sjekker den mot husleieloven og finner vilkår som er ulovlige eller urimelige, hva som mangler, og hva du bør be om å endre før du signerer.
            </p>

            <div className="mt-8 grid max-w-xl gap-3 sm:grid-cols-3">
              <MiniStat label="Grunnlag" value="Husleieloven" />
              <MiniStat label="Format" value="Vurdering" />
              <MiniStat label="Tid" value="~30 sek" />
            </div>

            <p className="mt-6 max-w-xl text-sm leading-6 text-slate-500">
              Dette er en tekstbasert gjennomgang, ikke juridisk rådgivning. For best resultat limer du inn hele kontrakten.
            </p>
          </div>
        </div>

        <div className="rounded-[2.2rem] border border-slate-200/80 bg-white/85 p-3 shadow-soft backdrop-blur-xl">
          <form onSubmit={analyze} className="rounded-[1.7rem] bg-white p-5 md:p-7">
            <div className="mb-7 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Sjekk kontrakten</h2>
                <p className="mt-1 text-sm text-slate-500">Lim inn kontrakten. Fyll så inn det du har.</p>
              </div>
              <div className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 sm:block">Gratis test</div>
            </div>

            <Field label="Kontrakttekst" hint="Kopier hele leiekontrakten. Jo mer tekst, desto bedre vurdering." important>
              <textarea
                value={form.contractText}
                onChange={(e) => update("contractText", e.target.value)}
                placeholder="Lim inn hele leiekontrakten her: leiens størrelse, depositum, leietid, oppsigelse, vedlikehold, husordensregler..."
                className="input min-h-44 resize-y leading-6"
              />
            </Field>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Månedlig leie">
                <input value={form.monthlyRent} onChange={(e) => update("monthlyRent", e.target.value)} placeholder="12000" inputMode="numeric" className="input" />
              </Field>
              <Field label="Depositum">
                <input value={form.deposit} onChange={(e) => update("deposit", e.target.value)} placeholder="36000" inputMode="numeric" className="input" />
              </Field>
              <Field label="Leieforhold">
                <select value={form.rentalType} onChange={(e) => update("rentalType", e.target.value)} className="input">
                  <option value="">Velg</option>
                  <option>Tidsbestemt</option>
                  <option>Tidsubestemt</option>
                  <option>Uklart</option>
                </select>
              </Field>
              <Field label="Utleier">
                <select value={form.landlordType} onChange={(e) => update("landlordType", e.target.value)} className="input">
                  <option value="">Velg</option>
                  <option>Privat</option>
                  <option>Profesjonell</option>
                  <option>Utleiemegler</option>
                  <option>Uklart</option>
                </select>
              </Field>
              <Field label="Oppsigelsestid" className="sm:col-span-2">
                <input value={form.noticePeriod} onChange={(e) => update("noticePeriod", e.target.value)} placeholder="3 måneder" className="input" />
              </Field>
            </div>

            <Field label="Ekstra opplysninger" hint="Valgfritt. Skriv ting du lurer på eller er usikker på." className="mt-5">
              <textarea
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="F.eks. utleier vil ha depositum i kontanter. Jeg er usikker på om jeg kan si opp før tiden."
                className="input min-h-24 resize-y leading-6"
              />
            </Field>

            {error && <div className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center rounded-2xl bg-slate-950 px-5 py-4 text-base font-semibold text-white shadow-panel transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Vurderer kontrakten…" : "Vurder leiekontrakten"}
            </button>

            <p className="mt-4 text-center text-xs leading-5 text-slate-400">
              Vurderingen er en tekstbasert gjennomgang, ikke juridisk rådgivning.
            </p>
          </form>
        </div>
      </section>

      {!report && !loading && <QuietHowItWorks />}
      {loading && <LoadingState />}
      {report && <ReportView report={report} />}

      <style jsx global>{`
        .input {
          width: 100%;
          border-radius: 1rem;
          border: 1px solid rgb(226 232 240);
          background: rgb(248 250 252 / 0.9);
          padding: 0.875rem 1rem;
          color: rgb(15 23 42);
          outline: none;
          transition: border-color 140ms ease, box-shadow 140ms ease, background 140ms ease;
        }
        .input::placeholder { color: rgb(148 163 184); }
        .input:focus {
          border-color: rgb(15 23 42 / 0.55);
          background: white;
          box-shadow: 0 0 0 4px rgb(15 23 42 / 0.06);
        }
      `}</style>
    </main>
  );
}

function Header() {
  return (
    <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
      <a href="https://rettsregel.no" className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-950 text-sm font-semibold text-white shadow-sm">R</div>
        <div>
          <div className="text-sm font-semibold tracking-tight">Rettsregel</div>
          <div className="text-xs text-slate-500">Sjekk før du signerer</div>
        </div>
      </a>
      <a href="https://rettsregel.no/lover/husleieloven/" className="hidden rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 sm:inline-flex">Les husleieloven</a>
    </header>
  );
}

function Field({ label, hint, children, important, className = "" }: { label: string; hint?: string; children: React.ReactNode; important?: boolean; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-800">{label}{important && <span className="text-slate-400"> *</span>}</span>
        {hint && <span className="hidden max-w-[20rem] text-right text-xs text-slate-400 sm:block">{hint}</span>}
      </div>
      {children}
      {hint && <div className="mt-1.5 text-xs leading-5 text-slate-400 sm:hidden">{hint}</div>}
    </label>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white/70 p-4 shadow-sm backdrop-blur">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 text-lg font-semibold tracking-tight text-slate-900">{value}</div>
    </div>
  );
}

function QuietHowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 md:px-8">
      <div className="rounded-[2rem] border border-slate-200 bg-white/70 p-6 shadow-sm backdrop-blur md:p-8">
        <div className="grid gap-6 md:grid-cols-3">
          <Step number="1" title="Lim inn kontrakten" text="Kopier leiekontrakten og fyll inn leie og depositum. Du trenger ikke fylle ut alt." />
          <Step number="2" title="Vi sjekker mot loven" text="Depositum, leietid, oppsigelse, vedlikehold, utleiers adgang og mer vurderes mot husleieloven." />
          <Step number="3" title="Få vurdering" text="Du får hvilke vilkår som er problematiske, hva som mangler, og hva du bør be om å endre." />
        </div>
      </div>
    </section>
  );
}

function Step({ number, title, text }: { number: string; title: string; text: string }) {
  return (
    <div className="flex gap-4">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white">{number}</div>
      <div>
        <h3 className="font-semibold tracking-tight">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-500">{text}</p>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <section className="mx-auto max-w-4xl px-5 pb-20 md:px-8">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-soft">
        <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-slate-950" />
        <h2 className="text-2xl font-semibold tracking-tight">Vurderer kontrakten</h2>
        <p className="mt-3 text-slate-500">Vi går gjennom vilkårene og sjekker dem mot husleieloven.</p>
      </div>
    </section>
  );
}

function ReportView({ report }: { report: Report }) {
  const tone = report.riskLevel === "høy" ? "rose" : report.riskLevel === "moderat" ? "amber" : "emerald";
  const base = report.rettsregel || RETTSREGEL;
  return (
    <section id="rapport" className="mx-auto max-w-7xl px-5 pb-24 pt-4 md:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-medium text-slate-500">Din vurdering</p>
          <h2 className="mt-1 text-4xl font-semibold tracking-[-0.035em] text-slate-950 md:text-5xl">Vurdering av leiekontrakt</h2>
        </div>
        <div className="flex gap-2 text-xs text-slate-400">
          <span>{report.source === "ai" ? `AI · ${report.model || "modell"}` : "Reserveanalyse"}</span>
          <span>·</span>
          <span>Sikkerhet: {report.confidence}</span>
        </div>
      </div>

      {report.apiError && <div className="mb-5 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{report.apiError}</div>}

      <div className="grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
        <aside className="space-y-5">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm text-slate-500">KontraktScore</div>
                <div className="mt-1 text-6xl font-semibold tracking-[-0.06em] text-slate-950">{report.score}<span className="text-2xl text-slate-400">/100</span></div>
              </div>
              <RiskPill tone={tone} label={report.riskLevel || "uklar"} />
            </div>
            <p className="mt-5 text-pretty text-lg leading-7 text-slate-700">{report.verdict}</p>
          </div>

          <Card title="Neste steg">
            <p className="text-sm leading-6 text-slate-700">{report.nextStep}</p>
          </Card>

          {report.rentalSummary && (
            <Card title="Oversikt">
              <dl className="space-y-3 text-sm">
                <Row label="Leieforhold" value={report.rentalSummary.rentalType} />
                <Row label="Depositum" value={report.rentalSummary.depositInfo} />
                <Row label="Utleier" value={report.rentalSummary.landlordType} />
              </dl>
            </Card>
          )}
        </aside>

        <div className="space-y-5">
          {report.summary && report.summary.length > 0 && <ListCard title="Kort oppsummert" items={report.summary} />}

          {report.illegalOrUnfair && report.illegalOrUnfair.length > 0 && (
            <Card title="Problematiske vilkår">
              <div className="space-y-3">
                {report.illegalOrUnfair.map((issue, index) => (
                  <div key={`${issue.clause}-${index}`} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-medium text-slate-950">{issue.clause}</h4>
                      <span className={`rounded-full px-2 py-1 text-xs ${issue.category === "ulovlig" ? "bg-rose-100 text-rose-700" : issue.category === "urimelig" ? "bg-amber-100 text-amber-700" : "bg-white text-slate-500"}`}>{issue.category}</span>
                      <span className="rounded-full bg-white px-2 py-1 text-xs text-slate-500">{issue.severity}</span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{issue.problem}</p>
                    {issue.whatToDo && <p className="mt-2 text-sm leading-6 text-slate-700"><span className="font-medium">Hva du bør gjøre: </span>{issue.whatToDo}</p>}
                    {issue.lawReference && (
                      <div className="mt-3">
                        {issue.slug ? (
                          <a href={`${base}/lover/${slugToPath(issue.slug)}/`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50">
                            {issue.lawReference} <span aria-hidden="true">→</span>
                          </a>
                        ) : (
                          <span className="inline-flex rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-500 ring-1 ring-slate-200">{issue.lawReference}</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          <ListCard title="Mangler i kontrakten" items={report.missingClauses} emphasis="danger" />

          <div className="grid gap-5 md:grid-cols-2">
            <ListCard title="Spør utleier" items={report.questionsToLandlord} numbered />
            <ListCard title="Be om å endre" items={report.negotiationAngles} />
          </div>

          <ListCard title="Greie vilkår" items={report.okClauses} emphasis="good" />

          {report.disclaimer && <p className="px-1 text-xs leading-5 text-slate-400">{report.disclaimer}</p>}
        </div>
      </div>
    </section>
  );
}

// "husleieloven-3-5" -> "husleieloven/3-5"
function slugToPath(slug: string) {
  const m = slug.match(/^([a-zæøå]+)-(.+)$/i);
  if (!m) return slug;
  return `${m[1]}/${m[2]}`;
}

function RiskPill({ tone, label }: { tone: string; label: string }) {
  const cls = tone === "rose" ? "bg-rose-50 text-rose-700 ring-rose-100" : tone === "amber" ? "bg-amber-50 text-amber-700 ring-amber-100" : "bg-emerald-50 text-emerald-700 ring-emerald-100";
  return <div className={`rounded-full px-3 py-1.5 text-sm font-semibold capitalize ring-1 ${cls}`}>{label} risiko</div>;
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[1.7rem] border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold tracking-tight text-slate-950">{title}</h3>
      {children}
    </div>
  );
}

function ListCard({ title, items, emphasis, numbered }: { title: string; items?: string[]; emphasis?: "danger" | "good"; numbered?: boolean }) {
  if (!items || items.length === 0) return null;
  const dot = emphasis === "danger" ? "bg-rose-500" : emphasis === "good" ? "bg-emerald-500" : "bg-slate-300";
  return (
    <Card title={title}>
      <div className="space-y-2.5">
        {items.map((item, index) => (
          <div key={`${item}-${index}`} className="flex gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-700">
            <div className={`mt-2 h-2 w-2 shrink-0 rounded-full ${numbered ? "hidden" : dot}`} />
            {numbered && <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-slate-500 ring-1 ring-slate-200">{index + 1}</div>}
            <span>{item}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
      <dt className="text-slate-400">{label}</dt>
      <dd className="text-slate-700">{value || "Ikke oppgitt"}</dd>
    </div>
  );
}
