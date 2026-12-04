import { ClipboardList, Map, Route, Cctv } from 'lucide-react';

export function MethodWorkflow() {
  return <section id="metode" className="container section-space method-section">
          <div className="editorial-heading">
            <p className="kicker">03 / Alur sistem</p>
            <h2>Mulai dari data hingga prioritas.</h2>
          </div>
          <div className="steps">
            {[{
              n: '01.',
              title: 'Pilih skenario',
              body: 'Gunakan skenario yang tersedia atau pilih sendiri alternatif lokasi dan kriteria yang akan dianalisis.',
              Icon: ClipboardList
            }, {
              n: '02.',
              title: 'Tentukan kepentingan',
              body: 'Pilih aspek yang lebih penting untuk kebutuhan pengawasan.',
              Icon: Map
            }, {
              n: '03.',
              title: 'Bandingkan lokasi',
              body: 'Isi penilaian setiap lokasi berdasarkan kriteria yang dipilih.',
              Icon: Route
            }, {
              n: '04.',
              title: 'Periksa hasil',
              body: 'Lihat urutan prioritas lokasi dan ringkasan hasil analisis.',
              Icon: Cctv
            }] .map(step => <article className="step" key={step.n}>
              <div className="step-top">
                <step.Icon size={90} strokeWidth={1.4} aria-hidden="true" />
                <span className="mono">
                  {step.n}
                </span>
              </div>
              <div>
                <h3>
                  {step.title}
                </h3>
                <p>
                  {step.body}
                </p>
              </div>
            </article>)}
          </div>
        </section>;
}
