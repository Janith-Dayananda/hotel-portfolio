import { Reveal } from "./Reveal";
export function Results({ outcomes }) {
  return (
    <section id="results" className="container-page scroll-mt-20 py-24">
      <Reveal className="mb-12 flex flex-col gap-3">
        <p className="eyebrow">Results</p>
        <h2 className="h-section">Outcomes</h2>
      </Reveal>
      {outcomes.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {outcomes.map((o, i) => (
          <Reveal key={`${o.title}-${i}`} delay={i * 0.06}>
            <div className="glass h-full p-6">
              <h3 className="text-lg font-semibold">{o.title}</h3>
              {o.description && <p className="mt-2 text-[15px] text-mist-400">{o.description}</p>}
            </div>
          </Reveal>
        ))}
      </div> : <p className="max-w-3xl text-mist-400">No project dates, team details, individual responsibilities, customer names, commercial deployments, measured outcomes, or production deployment results were supplied. This page describes source-level capabilities only.</p>}
    </section>
  );
}
