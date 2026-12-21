import type { ReactNode } from "react";
import LogoMark from "./LogoMark";
import "./scan-report.css";

/*
 * The scan report card. The homepage example and the real result page both use it,
 * so the example never shows something the scan does not deliver.
 */

export type ReportScore = { label: string; value: number; biggest?: boolean };
export type ReportMeasurement = { label: string; value: string };

type Props = {
  labels: { for: string; heading: string; biggest: string; basis: string; measured: string };
  domain: string;
  /** Set on example cards only, for instance "Voorbeeld". */
  exampleLabel?: string;
  ariaLabel?: string;
  headingLevel?: "h1" | "h2";
  scores: ReportScore[];
  measurements: ReportMeasurement[];
  children?: ReactNode;
};

export default function ScanReport({
  labels, domain, exampleLabel, ariaLabel, headingLevel: Heading = "h2", scores, measurements, children,
}: Props) {
  return (
    <section className="sr" aria-label={ariaLabel}>
      <div className="sr__top">
        <LogoMark size={30} />
        <p>
          {labels.for} <strong>{domain}</strong>
        </p>
        {exampleLabel && <span className="sr__example">{exampleLabel}</span>}
      </div>
      <Heading className="sr__title">{labels.heading}</Heading>
      <p className="sr__basis">{labels.basis}</p>
      <ul className="sr__scores">
        {scores.map((s) => (
          <li key={s.label} className={s.biggest ? "is-biggest" : undefined}>
            <div className="sr__row">
              <span className="sr__label">{s.label}</span>
              {s.biggest && <span className="sr__tag">{labels.biggest}</span>}
              <span className="sr__value">
                {s.value}
                <small>/100</small>
              </span>
            </div>
            <div className="sr__bar" aria-hidden="true">
              <span style={{ width: `${s.value}%` }} />
            </div>
          </li>
        ))}
      </ul>
      {measurements.length > 0 && (
        <div className="sr__measured">
          <p>{labels.measured}</p>
          <dl>
            {measurements.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {children}
    </section>
  );
}
