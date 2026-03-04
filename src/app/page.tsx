import Link from "next/link";

export default function HomePage() {
  return (
    <div className="page">
      {/* <section className="hero">
        <div>
          <p className="eyebrow">Type in Motion Playground</p>
          <h1>Give the alphabet a pulse.</h1>
          <p className="subhead">
            Three experiments that translate data, physics, and async feedback into
            live variable type.
          </p>
          <p className="body">
            Each page mixes typographic axes with interactive controls. Scroll to feed
            the data engine, stir the physics field, or test the feedback loop.
          </p>
        </div>
      </section> */}

      <section className="playground-grid">
        <div className="playground-stage">
          <h2>Pick a playground</h2>
          <p className="stage-note">
            These are production-ready patterns for expressive type without
            sacrificing clarity or accessibility.
          </p>
        </div>
        <aside className="playground-controls">
          <Link href="/data" className="nav-link active">
            Data-driven headline
          </Link>
          <Link href="/physics" className="nav-link">
            Micro-physics lettering
          </Link>
          <Link href="/feedback" className="nav-link">
            Async feedback states
          </Link>
          <Link href="/breathing" className="nav-link">
            Breathing type
          </Link>
        </aside>
      </section>
    </div>
  );
}
