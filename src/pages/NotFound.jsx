import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import { Eyebrow } from "../components/Page";

export default function NotFound() {
  return (
    <>
      <Seo noindex title="Not found — IRIE." description="That page does not exist." path="/404" />
      <section className="band surface flex min-h-[70svh] flex-col justify-center border-b-0">
        <div className="wrap">
          <Eyebrow n="404">Error</Eyebrow>
          <h1 className="display">No route at this address.</h1>
          <p className="lede">The page you requested does not exist or has moved.</p>
          <div className="cta-row mt-9">
            <Link to="/" className="btn btn-primary">Back to home</Link>
            <Link to="/work" className="btn btn-text">Explore systems <span className="arr" aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}
