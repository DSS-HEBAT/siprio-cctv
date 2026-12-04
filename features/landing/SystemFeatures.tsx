import { Layers3, ListOrdered, ChevronRight } from 'lucide-react';

const features = [{
  n: '01',
  name: 'Pembobotan kriteria',
  title: 'Tentukan tingkat kepentingan kriteria.',
  body: 'Tentukan aspek yang paling penting dalam menilai kebutuhan CCTV.',
  Icon: Layers3,
  tag: 'AHP'
}, {
  n: '02',
  name: 'Pemeringkatan',
  title: 'Bandingkan prioritas lokasi.',
  body: 'Bandingkan lokasi dan temukan mana yang perlu diprioritaskan.',
  Icon: ListOrdered,
  tag: 'TOPSIS'
}];

export function SystemFeatures() {
  return <section className="container section-space">
          <div className="editorial-heading">
            <p className="kicker">02 / Sistem</p>
            <h2>Menilai kebutuhan CCTV<br />di setiap lokasi.</h2>
          </div>
          <div className="platform-grid">
            <aside>
              <p>SiPrioCCTV membantu membandingkan kebutuhan pengawasan di berbagai lokasi secara terstruktur, sehingga penentuan prioritas lebih mudah ditinjau.</p>
              <div className="feature-index">
                {features.map(f => <a href={`#fitur-${f.n}`} className="line-link" key={f.n}>
                  <span className="mono">
                    {f.n}.</span> {f.name}
                  <ChevronRight size={15} />
                </a>)}
              </div>
            </aside>
            <div className="feature-grid">
              {features.map(f => <article className="feature-card" id={`fitur-${f.n}`} key={f.n}>
                <div className="feature-visual">
                  <div className="feature-icon">
                    <f.Icon size={76} strokeWidth={1.25} aria-hidden="true" />
                  </div>
                  <span className="feature-tag mono">
                    {f.tag}
                  </span>
                </div>
                <div className="feature-content">
                  <p className="kicker">
                    {f.name}
                  </p>
                  <h3>
                    {f.title}
                  </h3>
                  <p>
                    {f.body}
                  </p>
                </div>
              </article>)}
            </div>
          </div>
        </section>;
}
