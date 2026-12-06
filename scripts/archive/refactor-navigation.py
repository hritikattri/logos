from pathlib import Path
# Replace entire legacy navigation regions with shared, stable controls.
def replace_region(s,start,end,replacement):
 a=s.index(start);b=s.index(end,a)+len(end);return s[:a]+replacement+s[b:]
root=Path('web/src/lessons')
for folder,cls,option,active,change,stagevar,stagechange,stages in [
 ('geometric-derivatives','experiment-tabs','variants','active','select','part.stage','stage','stages'),
 ('combining-functions','cf-rule-tabs','rules','active','select','e.stage','setStage','stages'),
 ('eulers-number','eu-tabs','parts','active','select','e.stage','setStage','stages'),
]:
 p=root/folder/'Lesson.tsx';s=p.read_text();s="import {SectionPicker,FramePicker,useLessonNavigation} from '../../components/lesson/Navigation';\n"+s
 # Keep answer icons, but ArrowLeft is now only used by the shared dock.
 s=s.replace('ArrowLeft, ', '').replace('  ArrowLeft,\n','')
 titlemap='titles' if folder=='geometric-derivatives' else 'names'
 s=replace_region(s,f'<nav className="{cls}"','</nav>',f'<SectionPicker label="Lesson section" value={{active}} options={{{option}.map(id=>({{id,title:{titlemap}[id]}}))}} onChange={{id=>{change}(id as '+('Variant' if folder=='geometric-derivatives' else 'Rule' if folder=='combining-functions' else 'Part')+')}}/>')
 stcls={'geometric-derivatives':'stage-nav','combining-functions':'cf-stages','eulers-number':'eu-stages'}[folder]
 s=replace_region(s,f'<nav className="{stcls}"','</nav>',f'<FramePicker titles={{{stages}}} index={{{stagevar}}} onChange={{{stagechange}}}/>')
 actcls={'geometric-derivatives':'stage-actions','combining-functions':'cf-step-actions','eulers-number':'eu-step-actions'}[folder]
 # Action div contains only buttons/anchors; its closing div is the first one.
 s=replace_region(s,f'<div className="{actcls}">','</div>','')
 insert='  return (\n'
 loc=s.index(insert,s.index('const nextId =' if folder=='geometric-derivatives' else 'const nextRule =' if folder=='combining-functions' else 'const nextPart ='))
 nextid='nextId' if folder=='geometric-derivatives' else 'nextRule' if folder=='combining-functions' else 'nextPart'
 finish="document.getElementById('reflection')?.scrollIntoView({block:'start'})" if folder=='geometric-derivatives' else f"{{commit({{...latest.current,practiceOpen:true}});requestAnimationFrame(()=>document.getElementById('{ 'cf' if folder=='combining-functions' else 'eu'}-practice')?.scrollIntoView({{block:'start'}}));}}"
 nav=f"  useLessonNavigation({{index:{stagevar},total:{stages}.length,title:{stages}[{stagevar}],back:{stagevar}>0?()=>{stagechange}({stagevar}-1):undefined,next:()=>{{if({stagevar}<{stages}.length-1){stagechange}({stagevar}+1);else if({nextid}){change}({nextid});else {finish};}},nextLabel:{stagevar}==={stages}.length-1?({nextid}?'Next section':'Try it'):'Next'}},2);\n"
 s=s[:loc]+nav+s[loc:]
 p.write_text(s)
# The shared calculus template updates ten lesson families together.
p=root/'calculus-kit/Lesson.tsx';s=p.read_text();s="import {SectionPicker,FramePicker,useLessonNavigation} from '../../components/lesson/Navigation';\n"+s;s=s.replace('ArrowLeft, ArrowRight, ', '')
s=replace_region(s,'<nav className="ck-tabs"','</nav>','<SectionPicker value={lab.id} options={def.labs.map(l=>({id:l.id,title:l.title}))} onChange={id=>commit({...latest.current,active:id})}/>')
s=replace_region(s,'<nav className="ck-stages"','</nav>','<FramePicker titles={steps} index={current.stage} onChange={stage=>update({stage,visited:current.visited||stage===1})}/>')
s=replace_region(s,'<div className="ck-step-actions">','</div>','')
loc=s.index('    return (\n',s.index('const nextLab ='))
s=s[:loc]+'''    useLessonNavigation({index:current.stage,total:steps.length,title:steps[current.stage],back:current.stage>0?()=>update({stage:current.stage-1}):undefined,next:()=>{if(current.stage<2)update({stage:current.stage+1,visited:true});else if(nextLab)commit({...latest.current,active:nextLab.id});else {commit({...latest.current,practiceOpen:true});requestAnimationFrame(()=>document.getElementById('ck-practice')?.scrollIntoView({block:'start'}));}},nextLabel:current.stage===2?(nextLab?'Next section':'Try it'):'Next'},2);
'''+s[loc:];p.write_text(s)
