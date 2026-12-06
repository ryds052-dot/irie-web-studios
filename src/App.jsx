import WhatsAppFab from "./components/WhatsAppFab";
import { Analytics } from "@vercel/analytics/react";
import { Component, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import Premium from "./components/Premium";
import FxLayer from "./components/FxLayer";
import Home from "./pages/Home";

const WorkIndex = lazy(() => import("./pages/WorkIndex"));
const CaseStudy = lazy(() => import("./pages/CaseStudy"));
const Services = lazy(() => import("./pages/Services"));
const Studio = lazy(() => import("./pages/Studio"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
// concept client builds render without the Irie chrome
const Saltgrass = lazy(() => import("./demo/saltgrass/Saltgrass"));
const SevenMile = lazy(() => import("./demo/sevenmile/SevenMile"));
const SevenMileSignature = lazy(() => import("./demo/sevenmile/SevenMileSignature"));

class ErrorBoundary extends Component {
  constructor(p) { super(p); this.state = { e: null }; }
  static getDerivedStateFromError(e) { return { e }; }
  componentDidCatch(e, i) { console.error("APP CRASH", e, i); }
  render() {
    if (this.state.e) {
      return (
        <div style={{ background: "#080807", color: "#f4f3ef", minHeight: "100vh", padding: "40px", fontFamily: "monospace" }}>
          <h1 style={{ color: "#c8a96a" }}>App crashed</h1>
          <p style={{ marginTop: 12 }}>{String(this.state.e.message)}</p>
          <pre style={{ whiteSpace: "pre-wrap", fontSize: 11, marginTop: 16, opacity: 0.7 }}>{String(this.state.e.stack)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

function Fallback() {
  return (
    <div style={{ padding: 40, color: "#f4f3ef", fontFamily: "monospace" }}>loading...</div>
  );
}

function Site() {
  const { pathname } = useLocation();

  if (pathname.startsWith("/demo/")) {
    return (
      <Suspense fallback={null}>
        <Routes>
          <Route path="/demo/saltgrass" element={<Saltgrass />} />
          <Route path="/demo/seven-mile" element={<SevenMile />} />
          <Route path="/demo/seven-mile-signature" element={<SevenMileSignature />} />
          <Route path="*" element={<Navigate to="/work" replace />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <>
      <WhatsAppFab />
      <FxLayer />
      <Premium>
        <Layout>
          <Suspense fallback={<Fallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/work" element={<WorkIndex />} />
              <Route path="/work/:slug" element={<CaseStudy />} />
              <Route path="/services" element={<Services />} />
              <Route path="/studio" element={<Studio />} />
              <Route path="/pricing" element={<Navigate to="/services" replace />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Layout>
      </Premium>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Analytics />
      <BrowserRouter>
        <Site />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
