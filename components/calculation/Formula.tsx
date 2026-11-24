import katex from 'katex';
import { glossary, numericExpression } from '@/lib/explain';

export function Formula({ tex }: {
  tex: string;
}) {
  return <div
    className="calculation-formula"
    tabIndex={0}
    aria-label="Rumus matematika, dapat digulir horizontal"
    dangerouslySetInnerHTML={{
      __html: katex.renderToString(tex, {
        displayMode: true,
        output: 'htmlAndMathml',
        throwOnError: false,
        trust: false,
        strict: 'ignore'
      })
    }}
  />;
}
export function Substitution({ value }: {
  value: string;
}) {
  const tex = numericExpression(value);
  return tex ? <Formula tex={tex} /> : <p className="calculation-formula formula-substitution">
    {value}
  </p>;
}
export function Variables({ group }: {
  group: keyof typeof glossary;
}) {
  return <details className="formula-variables">
    <summary>Arti simbol dan variabel</summary>
    <dl>
      {glossary[group].map(([symbol, meaning]) => <div key={symbol}>
        <dt>
          {symbol}
        </dt>
        <dd>
          {meaning}
        </dd>
      </div>)}
    </dl>
  </details>;
}
