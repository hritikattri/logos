"""Independent, standard-library reference checks and corpus completeness."""
from pathlib import Path
import json
import math
ROOT = Path(__file__).resolve().parents[1]
chapters = sorted((ROOT / 'lessons/workshop/space-exploration').glob('*/lesson.json'))
assert len(chapters) == 30
positions, sources = [], set()
frames = questions = equations = 0
for path in chapters:
    m = json.loads(path.read_text())
    d = json.loads((path.parent / 'content.json').read_text())
    positions.append(m['series']['position'])
    sources.update(s['url'] for s in m['sources'])
    assert (ROOT / 'docs/sources/space-exploration' / (m['id'] + '.md')).is_file()
    source_ids = {s['id'] for s in m['sources']}
    assert all(ref['source_id'] in source_ids for c in m['claims'] for ref in c['references'])
    assert all(s['sequence'] for s in d['sections'])
    f = sum(len(s['sequence']) for s in d['sections'])
    q = sum('question' in s for s in d['sections'])
    assert q == 2
    assert d['sections'][0]['title'].endswith('?')
    assert d.get('shared_activity') == 'experiment' or m['id'] == 'space-mission-studio'
    frames += f; questions += q; equations += sum(len(s['equations']) for s in d['sections'])
assert sorted(positions) == list(range(1,31))
# Independent midpoint sums for the conventional rocket ideal identity,
# solar power and traffic balance, and special-relativistic proper time.
n = 100000
mass_integral = sum(3 * (300/n)/(300 + (i+.5)*300/n) for i in range(n))
assert math.isclose(mass_integral, 3*math.log(2), rel_tol=1e-9)
assert 700/4 - (100 + 300/2) == -75
assert 4*180*5*(1-.9) > 359.999
assert 10*4*3600/8000 == 18
beta=.6
proper = sum(math.sqrt(1-(beta*(i+.5)/n)**2)/n for i in range(n))
assert math.isclose(proper, (math.sqrt(1-beta*beta)+math.asin(beta)/beta)/2, rel_tol=1e-9)
print(f'{len(chapters)} chapters; {frames} authored frames; {questions} checks; {equations} equations; {len(sources)} distinct source URLs. Independent numerical identities agree.')
