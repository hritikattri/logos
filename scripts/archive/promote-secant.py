from pathlib import Path
s=Path('web/src/explanation-lab/Construct.tsx').read_text()
a=s.index("import {\n");b=s.index("const titles =",a)
s=s[:a]+'''import {Panel,Note as Callout,Curve,Dot,Line,Formula as Equation,Metric as Measure,Plot,Range,Choices as Tabs,projector} from './shared';
import {clamp,num as n} from './math';
import {FramePicker,useSavedFrame,useLessonNavigation} from '../lesson/Navigation';
import {useLearningValue} from './state';
'''+s[b:]
s=s.replace('export default function Construct()', 'export default function GuidedSecant()')
s=s.replace('useState(0)', "useSavedFrame('secant',4)").replace('useState(1)', "useLearningValue('a',1)").replace('useState(0.6)', "useLearningValue('h',.6)")
s=s.replace('[placed, setPlaced] = useState(false)', "[placed, setPlaced] = useLearningValue('placed',false)").replace('[second, setSecond] = useState(false)', "[second, setSecond] = useLearningValue('second',false)").replace('[connected, setConnected] = useState(false)', "[connected, setConnected] = useLearningValue('connected',false)").replace("useState<'rise' | 'run'>('rise')", "useLearningValue<'rise' | 'run'>('ratio','rise')")
s=s.replace('  return (\n    <>', '''  useLessonNavigation({index:step,total:4,title:titles[step],back:step>0?()=>setStep(step-1):undefined,next:step<3?()=>setStep(step+1):()=>{const p=document.getElementById('activity-practice');if(p instanceof HTMLDetailsElement){p.open=true;p.scrollIntoView({block:'start'});}},nextLabel:step===3?'Try it':undefined},2);
  return (
    <>''',1)
s=s.replace('className="ex-story-layout"','className="lg-workbench"').replace('<Figure','<Panel').replace('</Figure>','</Panel>').replace('          caption=', '          note=').replace('className="ex-scene"', 'className="lesson-secant-figure"').replace('className="ex-controls"','className="lg-controls"').replace('className="ex-primary"','className="lg-primary"').replace('className="ex-caption"','className="lg-caption"').replace('className="ex-story-copy"','className="lg-explanation"').replace('className="ex-measures"','className="lg-metrics"').replace('className="ex-muted"','className="lg-note"').replace('className="ex-triangle-key"','className="lesson-triangle-key"').replace('className="ex-plot-text"','className="lesson-point-label"')
s=s.replace('<span className="ex-eyebrow">YOU BUILD IT / {step + 1} OF 4</span>', '<FramePicker titles={titles} index={step} onChange={setStep}/>')
a=s.index('      <Steps');b=s.index('    </>',a);s=s[:a]+s[b:]
s=s.replace('kind={ratio === \'run\' ? \'warning\' : \'\'}', 'kind={ratio === \'run\' ? \'warning\' : \'\'}')
p=Path('web/src/components/learning/GuidedSecant.tsx');p.write_text(s)
p=Path('web/src/components/learning/checkpoints.ts');s=p.read_text().replace("  'sketch',", "  'sketch',\n  'secant',",1)
s=s.replace('  sketch: {', "  secant: {a:number(.25,2),h:number(.02,.9),placed:oneOf(true,false),second:oneOf(true,false),connected:oneOf(true,false),ratio:oneOf('rise','run')},\n  sketch: {",1)
s=s.replace("/^[a-zA-Z0-9:_-]{1,100}$/.test(key)&&", "/^[a-zA-Z0-9:_-]{1,100}$/.test(key)&&!['__proto__','constructor','prototype'].includes(key)&&")
p.write_text(s)
p=Path('web/src/components/learning/catalogue.ts');s=p.read_text().replace('export const tools = {', """export const tools = {
  secant:{title:'Construct a slope',lead:'Place two points and build a rise-over-run triangle.',component:lazy(()=>import('./GuidedSecant')),prompt:'As the gap between the points shrinks, what does their secant slope approach?',choices:['The slope of the tangent at the first point.','Always zero.','The height at the second point.'],correct:0,explanation:'The secant uses two distinct inputs. Its limiting slope, when that limit exists, is the derivative at the fixed first input.'},""")
s=s.replace("tools: ['derivation', 'sketch']", "tools: ['derivation', 'secant', 'sketch']")
p.write_text(s)
import json
p=Path('lessons/geometric-derivatives/lesson.json');d=json.loads(p.read_text());d['activities'].append({'id':'secant','title':'Construct a slope'});p.write_text(json.dumps(d,indent=2)+'\n')
