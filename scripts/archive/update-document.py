from pathlib import Path
p=Path('web/src/lessons/document/Lesson.tsx');s=p.read_text();s="import {FramePicker,SectionPicker,useLessonNavigation,useSavedFrame} from '../../components/lesson/Navigation';\n"+s
start=s.index('          <nav className="document-tabs"');end=s.index('          <section className="document-section"',start)
s=s[:start]+'''          <SectionPicker value={section.id} options={document!.sections.map(s=>({id:s.id,title:s.title}))} onChange={id=>save(id,answers)}/>
'''+s[end:]
start=s.index('                {section.paragraphs');end=s.index('              </div>\n              {(section.experiment',start)
s=s[:start]+'''                <ReadingFrames key={section.id} section={section} before={sectionIndex>0?()=>save(document!.sections[sectionIndex-1].id,answers):undefined} after={sectionIndex<document!.sections.length-1?()=>save(document!.sections[sectionIndex+1].id,answers):undefined}/>
'''+s[end:]
s=s.replace('<Panel aria-label="Check your understanding">','<details className="lesson-practice" id={`document-practice-${section.id}`}><summary>Try it yourself</summary><Panel aria-label="Check your understanding">')
s=s.replace('              </Panel>\n            )}', '              </Panel></details>\n            )}')
start=s.index('            <nav className="document-footer"');end=s.index('          </section>',start)
s=s[:start]+s[end:]
s=s.replace('export default DocumentLesson;', '''function ReadingFrames({section,before,after}:{section:ContentDocument['sections'][number];before?:()=>void;after?:()=>void}){
 const paragraphs=section.paragraphs.filter(p=>p!==section.lab?.instructions),count=Math.max(1,paragraphs.length+section.equations.length),[index,choose]=useSavedFrame('reading:'+section.id,count);
 const titles=[...paragraphs.map((_,i)=>`Explanation ${i+1}`),...section.equations.map((_,i)=>`Equation ${i+1}`)];
 const last=index===count-1;
 useLessonNavigation({index,total:count,title:section.title,back:index>0?()=>choose(index-1):before,next:last?(after??(()=>{const el=document.getElementById(`document-practice-${section.id}`)??document.getElementById('reflection');if(el instanceof HTMLDetailsElement)el.open=true;el?.scrollIntoView({block:'start'});})):(()=>choose(index+1)),nextLabel:last?(after?'Next section':'Try it'):undefined},2);
 return <><FramePicker titles={titles.length?titles:['Explanation']} index={index} onChange={choose}/><div className="lesson-reading-frame" aria-live="polite">{index<paragraphs.length?<p>{paragraphs[index]}</p>:<>{paragraphs.length>0&&<p>{paragraphs.at(-1)}</p>}<Equation tex={section.equations[index-paragraphs.length]??''}/></>}</div></>;
}
export default DocumentLesson;''')
p.write_text(s)
