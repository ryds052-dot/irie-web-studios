import Seo from "../components/Seo";
import Contact from "../sections/Contact";
import { META } from "../data/firm";

const meta = META["/contact"];

export default function ContactPage() {
  return (
    <>
      <Seo title={meta.t} description={meta.d} path="/contact" />
      <Contact />
    </>
  );
}
