import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Seo from "../components/Seo";
import { MARKETS, getMarket } from "../data/markets";
import NotFound from "./NotFound";

const WA = "https://wa.me/18764354047?text=Hi%20Irie%20Web%20Studios%20-%20I%27d%20like%20to%20book%20a%2015%20min%20call.";
const n2 = (i) => String(i).padStart(2, "0");

export default function MarketPage() {
  const { pathname } = useLocation();
  const m = getMarket(pathname);
  const [open, setOpen] = useState(-1);
  if (!m) return <NotFound />;

  const related = m.related.map((p) => MARKETS.find((x) => x.path === p)).filter(Boolean);

  return (
    <>
      <Seo title={m.title} description={m.description} path={m.path} />

      <div className="pad pt-28 md:pt-36">
        <div className="wrap">
          <p className="label">{m.label}</p>
          <h1 className="display mt-4">
            {m.h1[0]} <span className="gold">{m.h1[1]}</span>
          </h1>
          <p className="lede mt-6">{m.lede}</p>
          <a href={WA} target="_blank" rel="noreferrer" className="btn btn-primary btn-block mt-7">Book a free 15 min call</a>
          <p className="micro">15 min · no pitch · no prep</p>

          {m.sections.map((s, si) => (
            <div key={s.h2} className="mt-14">
              <div className="sec"><h2 className="display h2">{s.h2}</h2><span className="sec-n">{n2(si + 1)}</span></div>
              <ul className="index">
                {s.rows.map(([name, meta, to], i) => {
                  const inner = (
                    <>
                      <span className="index-n">{n2(i + 1)}</span>
                      <span className="index-name">{name}</span>
                      <span className="index-meta">{meta}</span>
                    </>
                  );
                  return (
                    <li key={name}>
                      {to ? <Link to={to} className="index-row">{inner}</Link> : <div className="index-row">{inner}</div>}
                    </li>
                  );
                })}
              </ul>
              {s.link && <Link to={s.link[0]} className="link mt-4">{s.link[1]}</Link>}
            </div>
          ))}

          <div className="mt-14">
            <div className="sec"><h2 className="display h2">Questions</h2><span className="sec-n">{n2(m.sections.length + 1)}</span></div>
            <div>
              {m.faqs.map(([q, a], i) => (
                <div key={q} className="border-b border-line">
                  <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-6 py-4 text-left">
                    <span className="text-sm">{q}</span>
                    <span className={`amber ${open === i ? "rotate-45" : ""}`}>+</span>
                  </button>
                  <div className={`grid transition-all duration-300 ${open === i ? "grid-rows-[1fr] pb-4 opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                    <p className="prose-cap overflow-hidden text-sm leading-relaxed text-mute">{a}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14">
            <div className="sec"><h2 className="display h2">Also see</h2><span className="sec-n">{n2(m.sections.length + 2)}</span></div>
            <ul className="index">
              {related.map((r, i) => (
                <li key={r.path}>
                  <Link to={r.path} className="index-row">
                    <span className="index-n">{n2(i + 1)}</span>
                    <span className="index-name">{r.nav}</span>
                    <span className="index-meta">{r.description}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/work" className="index-row">
                  <span className="index-n">{n2(related.length + 1)}</span>
                  <span className="index-name">The work</span>
                  <span className="index-meta">Preview and concept builds you can click through.</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="mt-20">
            <h2 className="display h2">Send the scope.</h2>
            <p className="lede mt-4">Send one message. You get a price in writing the same day.</p>
            <a href={WA} target="_blank" rel="noreferrer" className="btn btn-primary btn-block mt-6">Book a free 15 min call</a>
            <Link to="/services" className="link mt-4">See every price →</Link>
          </div>
        </div>
      </div>
    </>
  );
}
