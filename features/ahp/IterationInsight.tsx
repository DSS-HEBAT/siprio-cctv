import { precision } from '@/lib/explain';

export function IterationInsight({ sum, error, index, total }: {
  sum: number;
  error: number;
  index: number;
  total: number;
}) {
  const converged = error < 1e-12;
  return <aside className="iteration-summary" aria-label="Ringkasan iterasi">
    <div className="iteration-header">
      <strong>Iterasi {index + 1} / {total}
      </strong>
      <span className={converged ? 'iteration-converged' : 'iteration-pending'}>
        {converged ? '✓ Toleransi terpenuhi' : 'Belum mencapai toleransi'}
      </span>
    </div>
    <div className="iteration-values">
      <div>
        <small>Jumlah produk (Σu)</small>
        <strong className="mono">
          {sum.toFixed(6)}
        </strong>
      </div>
      <div>
        <small>Perubahan maksimum</small>
        <strong className="mono">
          {error.toExponential(3)}
        </strong>
      </div>
    </div>
    <p>
      {converged ? 'Bobot telah stabil pada toleransi 10⁻¹².' : 'Iterasi berikutnya diperlukan sampai perubahan maksimum di bawah 10⁻¹².'} Konvergensi berbeda dari uji konsistensi CR.</p>
    <details className="formula-variables">
      <summary>Presisi angka dan arti indikator</summary>
      <p>Σu adalah pembagi normalisasi bobot baru. Perubahan maksimum adalah selisih absolut terbesar antara bobot lama dan baru.</p>
      <dl>
        <div>
          <dt>Σu</dt>
          <dd className="mono">
            {precision(sum)}
          </dd>
        </div>
        <div>
          <dt>Galat maksimum</dt>
          <dd className="mono">
            {precision(error)}
          </dd>
        </div>
      </dl>
      <p>Angka dibulatkan hanya untuk tampilan; mesin tidak berubah.</p>
    </details>
  </aside>;
}
