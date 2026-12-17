export function HomeLoanHero() {
  return (
    <section className="hl-hero">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="hl-hero-img"
        src="/home-loan/hero-bg.png"
        alt=""
        aria-hidden="true"
      />
      <div className="hl-hero-content">
        <p className="hl-hero-eyebrow">PLANNING TO BUY A PROPERTY</p>
        <h1 className="hl-hero-title">Make Your Dream Home More Affordable</h1>
        <p className="hl-hero-sub">Get expert home loan assistance with Zvisory.</p>
      </div>
    </section>
  );
}
