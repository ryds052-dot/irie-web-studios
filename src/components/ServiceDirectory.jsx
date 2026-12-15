import { DIRECTORY, SHOW_RATES } from "../data/directory";

const n2 = (i) => String(i).padStart(2, "0");
const us = (v) => v.replace(/\$/g, "US$");

// Opens the target group when it is reached from the index, so an anchor
// never lands on a collapsed panel.
function openGroup(id) {
  const el = document.getElementById(`dir-${id}`);
  if (el) el.open = true;
}

export default function ServiceDirectory() {
  return (
    <div className="dir">
      <nav className="dir-index" aria-label="Service directory">
        <p className="mono">Index</p>
        <ol>
          {DIRECTORY.map((g, i) => (
            <li key={g.id}>
              <a href={`#dir-${g.id}`} onClick={() => openGroup(g.id)}>
                <span className="dir-index-n">{n2(i + 1)}</span>
                <span>{g.label}</span>
                <span className="dir-index-c">{g.items.length}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="dir-groups">
        {DIRECTORY.map((g, gi) => (
          <details key={g.id} id={`dir-${g.id}`} className="dir-group" open={gi === 0}>
            <summary>
              <span className="dir-n">{n2(gi + 1)}</span>
              <span className="dir-label">{g.label}</span>
              <span className="dir-count">{g.items.length} services</span>
              <span className="dir-toggle" aria-hidden="true" />
            </summary>
            <ul className="dir-items">
              {g.items.map(([name, scope, rate]) => (
                <li key={name}>
                  <span className="dir-name">{name}</span>
                  <span className="dir-scope">{scope}</span>
                  {SHOW_RATES && <span className="dir-rate">{us(rate)}</span>}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  );
}
