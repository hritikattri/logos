from pathlib import Path
p=Path('web/src/components/explorations/models.ts');s=p.read_text()
s=s.replace('const read = (label: string, value: number | string) =>\n    result.readouts.push({ label, value: typeof value === \'number\' ? fmt(value) : value });', "const read = (label: string, value: number | string,calculation?:{formula:string;explanation:string}) =>\n    result.readouts.push({ label, value: typeof value === 'number' ? fmt(value) : value,...(calculation?{calculation}:{}) });")
s=s.replace("read('det A', det);", "read('det A', det,{formula:`${fmt(a)} × ${fmt(d)} − ${fmt(b)} × ${fmt(c)} ≈ ${fmt(det)}`,explanation:'For the complete 2 × 2 matrix, ad − bc is the signed area multiplier. Zero means the two column directions fail to span a unit area.'});")
s=s.replace("read('w · v', dot);", "read('w · v', dot,{formula:`${fmt(w[0])} × ${fmt(x)} + ${fmt(w[1])} × ${fmt(y)} ≈ ${fmt(dot)}`,explanation:'Multiply matching coordinates and add. This is the measuring vector’s length times the signed projection of the input.'});")
s=s.replace("read('Area', Math.hypot(...cross));", "read('Area', Math.hypot(...cross),{formula:`√(${cross.map(x=>`(${fmt(x)})²`).join(' + ')}) ≈ ${fmt(Math.hypot(...cross))}`,explanation:'The length of the cross-product vector equals the parallelogram’s area. The square root gives a nonnegative length.'});")
s=s.replace("read('Fundamental amplitude', Math.exp(-k * Math.PI ** 2 * time));", "read('Fundamental amplitude', Math.exp(-k * Math.PI ** 2 * time),{formula:`exp(−${fmt(k)} × π² × ${fmt(time)}) ≈ ${fmt(Math.exp(-k*Math.PI**2*time))}`,explanation:'The fundamental sine mode starts with amplitude one. Diffusivity and elapsed time determine its exponential decay.'});")
s=s.replace("read('True positives per 10,000', 10000 * p * s);", "read('True positives per 10,000', 10000 * p * s,{formula:`10,000 × ${fmt(p)} × ${fmt(s)} ≈ ${fmt(10000*p*s)}`,explanation:'Start with the population, keep the fraction with the condition, then keep the fraction of that group that tests positive.'});")
s=s.replace("read('False positives per 10,000', 10000 * (1 - p) * f);", "read('False positives per 10,000', 10000 * (1 - p) * f,{formula:`10,000 × (1 − ${fmt(p)}) × ${fmt(f)} ≈ ${fmt(10000*(1-p)*f)}`,explanation:'Start with those without the condition, then apply the false-positive rate to that group.'});")
s=s.replace("post === null ? 'Undefined: no positive results' : `${fmt(100 * post)}%`,", "post === null ? 'Undefined: no positive results' : `${fmt(100 * post)}%`,{formula:post===null?'No positive results to condition on':`${fmt(p*s)} ÷ (${fmt(p*s)} + ${fmt((1-p)*f)}) ≈ ${fmt(post)}`,explanation:'Divide true positives by all positives. The result is undefined when both positive groups have zero probability. The formula shows a fraction; the readout expresses it as a percentage.'},")
s=s.replace("read('Mean of K', mu);", "read('Mean of K', mu,{formula:`${count} × ${fmt(p)} = ${fmt(mu)}`,explanation:'Each independent Bernoulli trial contributes its success probability to the expected total count.'});")
s=s.replace("read('Standard deviation of K', sd);", "read('Standard deviation of K', sd,{formula:`√(${count} × ${fmt(p)} × (1 − ${fmt(p)})) ≈ ${fmt(sd)}`,explanation:'Independent Bernoulli variances add. Taking their square root converts the total variance to a standard deviation.'});")
s=s.replace("read('Sum variance', s1 * s1 + s2 * s2);", "read('Sum variance', s1 * s1 + s2 * s2,{formula:`${fmt(s1)}² + ${fmt(s2)}² ≈ ${fmt(s1*s1+s2*s2)}`,explanation:'The two input distributions are independent. Their variances add; squaring converts each input standard deviation to a variance.'});")
p.write_text(s)
p=Path('web/src/components/explorations/Lab.tsx');s=p.read_text();s="import {Calculation,LiveExplanation} from '../lesson/Explanation';\nimport {currentObservation} from './observations';\n"+s
s=s.replace('description={model.explanation}','description={currentObservation(spec,values,model)}')
a=s.index('      <dl className="exploration-readouts"');b=s.index('      <details>',a)
s=s[:a]+'''      <dl className="exploration-readouts" aria-label="Current measurements">
        {model.readouts.map(r=><div key={r.label}>{r.calculation?<><dt className="sr-only">{r.label}</dt><dd><Calculation label={r.label} value={r.value} formula={r.calculation.formula}>{r.calculation.explanation}</Calculation></dd></>:<><dt>{r.label}</dt><dd>{r.value}</dd></>}</div>)}
      </dl>
      <LiveExplanation><p>{currentObservation(spec,values,model)}</p></LiveExplanation>
'''+s[b:]
s=s.replace('        <p>{spec.caption}</p>', '        <p>{model.explanation}</p><p>{spec.caption}</p>')
p.write_text(s)
