const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
// Load the actual TypeScript modules (not copies of the formulas).
const old=require.extensions['.ts'];require.extensions['.ts']=(module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);
const A={...require('../lib/dss/presets.ts'),...require('../lib/dss/scenario.ts'),...require('../lib/dss/pairwise.ts'),...require('../lib/dss/validation.ts'),...require('../lib/dss/ahp.ts'),...require('../lib/dss/consistency-review.ts'),...require('../lib/dss/topsis.ts'),...require('../lib/dss/workspace-validation.ts')};if(old)require.extensions['.ts']=old;else delete require.extensions['.ts'];
const close=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
const main=()=>A.initial().scenarios[0],extended=()=>A.initial().scenarios[1];
function flat(n=8,k=5){const d=A.initial(),cs=d.criteria.slice(0,n).map(c=>({...c,min:0,max:null,ordinal:false})),ls=d.locations.slice(0,k);const s=A.scenario('test','test',ls,cs);s.pairs=Object.fromEntries(A.pairList(cs).map(([a,b])=>[A.key(a.id,b.id),1]));s.scores=Object.fromEntries(ls.flatMap((a,i)=>cs.map(c=>[A.key(a.id,c.id),i+1])));return s}
test('flat preset matches independent NumPy eigenvector and CR',()=>{const s=main(),a=A.readiness(s).a,g=require('./flat-independent.json');assert.ok(a.consistent);close(a.cr,g.cr);a.weights.forEach((w,i)=>close(w,g.weights[i]));a.matrix.forEach((r,i)=>r.forEach((v,j)=>close(v,g.matrix[i][j])));close(a.weights.reduce((x,y)=>x+y,0),1);assert.equal(a.iterations.length,10);assert.ok(!('mode' in s));assert.ok(!('judgments' in s))});
test('missing flat judgment blocks TOPSIS',()=>{const s=main();delete s.pairs['C1:C2'];assert.equal(A.topsis(s),null)});
test('inconsistent direct judgments block TOPSIS',()=>{const s=flat(3);s.pairs={'C1:C2':9,'C1:C3':1/9,'C2:C3':9};assert.equal(A.readiness(s).a.consistent,false);assert.equal(A.topsis(s),null)});
test('single criterion weight is one',()=>close(A.ahp([main().criteria[0]],{}).weights[0],1));
test('flat 8x8 requires 28 judgments',()=>{const s=flat();assert.equal(A.pairList(s.criteria).length,28);A.ahp(s.criteria,s.pairs).weights.forEach(w=>close(w,.125));delete s.pairs['C1:C2'];assert.equal(A.topsis(s),null)});
test('two criteria reciprocal',()=>{const s=flat(2);s.pairs['C1:C2']=3;close(A.ahp(s.criteria,s.pairs).weights[0],.75)});
test('cost criterion reverses dominance',()=>{const s=flat(3);s.criteria.forEach(c=>c.kind='cost');assert.equal(A.topsis(s).rows[0].id,'A1')});
test('null invalid, zero valid and ordinal integer required',()=>{const s=main();s.scores['A1:C1']=null;assert.equal(A.topsis(s),null);s.scores['A1:C1']=0;assert.ok(A.topsis(s));s.scores['A1:C3']=2.5;assert.equal(A.topsis(s),null)});
test('all equal: tied neutral scores, no discrimination',()=>{const s=flat();Object.keys(s.scores).forEach(k=>s.scores[k]=0);const t=A.topsis(s);assert.equal(t.discriminating,false);t.rows.forEach(x=>{close(x.score,.5);assert.equal(x.rank,1)})});
test('snapshot isolated',()=>{const d=A.initial();d.locations[0].name='changed';assert.notEqual(d.scenarios[0].locations[0].name,'changed')});
test('calculation trace: every power iteration is internally reproducible',()=>{const a=A.readiness(main()).a;for(const it of a.iterations){const product=a.matrix.map(row=>row.reduce((sum,x,j)=>sum+x*it.input[j],0));product.forEach((v,i)=>close(v,it.product[i]));close(it.sum,product.reduce((x,y)=>x+y,0));it.output.forEach((v,i)=>close(v,product[i]/it.sum));}assert.ok(a.iterations.at(-1).error<1e-12);close(a.ratios.reduce((x,y)=>x+y,0)/a.ratios.length,a.lambda);close(a.ci/a.ri,a.cr)});
test('calculation trace: normalization, weighting, distances, CC',()=>{const s=main(),a=A.readiness(s).a,t=A.topsis(s);s.criteria.forEach((c,j)=>{close(t.denom[j],Math.sqrt(t.raw.reduce((sum,r)=>sum+r[j]**2,0)));t.raw.forEach((r,i)=>{close(t.normalized[i][j],r[j]/t.denom[j]);close(t.weighted[i][j],t.normalized[i][j]*a.weights[j])})});s.locations.forEach((l,i)=>{const r=t.rows.find(x=>x.id===l.id);close(r.positive,Math.sqrt(t.weighted[i].reduce((sum,v,j)=>sum+(v-t.best[j])**2,0)));close(r.negative,Math.sqrt(t.weighted[i].reduce((sum,v,j)=>sum+(v-t.worst[j])**2,0)));close(r.score,r.negative/(r.positive+r.negative))})});
test('new scenario requires explicit weights',()=>{const d=A.initial(),s=A.scenario('new','new',d.locations.slice(0,5),d.criteria);assert.equal(A.readiness(s).a,null);assert.equal(A.topsis(s),null)});

test('core schema: 13 alternatives, 8 criteria, 2 presets',()=>{const d=A.initial();assert.equal(d.version,50);assert.ok(A.isWorkspace(JSON.parse(JSON.stringify(d))));assert.equal(d.locations.length,13);assert.equal(d.criteria.length,8);assert.equal(d.nextC,9);assert.deepEqual(d.scenarios.map(s=>s.locations.length),[5,13]);assert.deepEqual(d.locations.map(x=>x.id),Array.from({length:13},(_,i)=>'A'+(i+1)))});
test('both active presets match independent NumPy TOPSIS fixtures',()=>{const g=require('./flat-independent.json').presets;for(const s of A.initial().scenarios){const t=A.topsis(s),r=g[String(s.locations.length)];assert.deepEqual(t.rows.map(x=>x.id),r.ranking);for(const x of t.rows)close(x.score,r.scores[x.id]);}});
test('duplicate IDs and invalid hierarchy are rejected',()=>{const d=A.initial();d.locations.push({...d.locations[0]});assert.equal(A.isWorkspace(d),false);const h=A.initial();h.scenarios[0].mode='hierarchy';assert.equal(A.isWorkspace(h),false);});
test('backup projection retains core scores and drops unknown fields',()=>{const d=A.initial();const old={...d,version:31,schema36:true,extra:'discard'};old.locations[0].extra='discard';old.scenarios[0].extra='discard';const parsed=A.readWorkspace(old);assert.ok(parsed);assert.equal(parsed.version,50);assert.ok(!('extra' in parsed));assert.ok(!('extra' in parsed.locations[0]));assert.ok(!('extra' in parsed.scenarios[0]));assert.deepEqual(parsed.scenarios[0].scores,d.scenarios[0].scores);assert.deepEqual(A.topsis(parsed.scenarios[0]).rows.map(x=>x.score),A.topsis(d.scenarios[0]).rows.map(x=>x.score));assert.equal(A.readWorkspace({...old,schema36:false}),null);});

test('shared scenario analysis preserves the independent AHP and TOPSIS results',()=>{for(const s of A.initial().scenarios){const result=A.analyzeScenario(s);assert.deepEqual(result.status,A.readiness(s));assert.deepEqual(result.ranking,A.topsis(s));}const s=main();delete s.pairs['C1:C2'];assert.equal(A.analyzeScenario(s).ranking,null);});
test('reciprocal entries support incomplete judgments without inventing a value',()=>{const s=main();delete s.pairs['C1:C2'];assert.equal(A.reciprocalEntry(s.criteria,s.pairs,0,0),1);assert.equal(A.reciprocalEntry(s.criteria,s.pairs,0,1),null);assert.equal(A.reciprocalEntry(s.criteria,s.pairs,1,0),null);s.pairs['C1:C2']=3;assert.equal(A.reciprocalEntry(s.criteria,s.pairs,0,1),3);assert.equal(A.reciprocalEntry(s.criteria,s.pairs,1,0),1/3);});

test('consistency review suggests only valid single-pair improvements and never mutates input',()=>{
  const s=flat(3); s.pairs={'C1:C2':9,'C1:C3':1/9,'C2:C3':9};
  const before=structuredClone(s.pairs), a=A.ahp(s.criteria,s.pairs);
  const suggestions=A.suggestRevisions(s.criteria,s.pairs,a);
  assert.ok(suggestions.length>0 && suggestions.length<=3);
  for(const item of suggestions){
    assert.ok(A.scale.includes(item.suggested)); assert.ok(item.cr<a.cr);
    close(A.ahp(s.criteria,{...s.pairs,[item.pair]:item.suggested}).cr,item.cr);
  }
  assert.deepEqual(s.pairs,before);
  assert.deepEqual(A.suggestRevisions(main().criteria,main().pairs,A.ahp(main().criteria,main().pairs)),[]);
});
