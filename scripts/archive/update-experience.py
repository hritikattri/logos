from pathlib import Path
p=Path('web/src/components/learning/LessonExperience.tsx');s=p.read_text();s="import {SectionPicker,useLessonNavigation} from '../lesson/Navigation';\n"+s
# Register fallback activity navigation before the conditional return.
s=s.replace("  if (!config) return <>{children}</>;", "")
start=s.index('  const answer = ')
s=s[:start]+'''  const sections=config?[...config.tools.map(id=>({id,title:tools[id].title})),...(children?[{id:'reading',title:config.readingLabel??'Explanation and examples'}]:[])]:[];
  const position=sections.findIndex(s=>s.id===active);
  useLessonNavigation({index:Math.max(0,position),total:sections.length,title:sections[position]?.title??'',back:position>0?()=>choose(sections[position-1].id):undefined,next:position<sections.length-1?()=>choose(sections[position+1].id):()=>{const practice=document.getElementById('activity-practice');if(practice instanceof HTMLDetailsElement){practice.open=true;practice.scrollIntoView({block:'start'});}},nextLabel:position===sections.length-1?'Try it':undefined});
  if(!config)return <>{children}</>;
'''+s[start:]
a=s.index('      {!single && (');b=s.index('      {tool && Component ?',a)
s=s[:a]+'''      <SectionPicker label="Lesson activity" value={active} options={sections} onChange={choose}/>
'''+s[b:]
s=s.replace('          <section className="learning-check"', '          <details className="lesson-practice" id="activity-practice"><summary>Try it yourself</summary><section className="learning-check"')
s=s.replace('          </section>\n        </section>', '          </section></details>\n        </section>')
p.write_text(s)
p=Path('web/src/components/lesson/Navigation.tsx');s=p.read_text().replace("function move(action?:()=>void){if(!action)return;action();", "function move(action?:()=>void,scroll=true){if(!action)return;action();if(!scroll)return;")
s=s.replace('onClick={()=>move(nav.next)}', "onClick={()=>move(nav.next,nav.nextLabel!=='Try it')}")
s=s.replace('useEffect(()=>context?.register(owner,', 'useEffect(()=>nav.total>0?context?.register(owner,').replace('},priority),[context,owner', '},priority):undefined,[context,owner')
p.write_text(s)
