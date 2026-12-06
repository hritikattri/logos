import ts from '../web/node_modules/typescript/lib/typescript.js';
import {readFileSync,writeFileSync} from 'node:fs';
const files=['web/src/lessons/calculus-kit/Lesson.tsx','web/src/lessons/combining-functions/Lesson.tsx','web/src/lessons/eulers-number/Lesson.tsx','web/src/lessons/geometric-derivatives/Lesson.tsx',...['CrossProduct','ProductArea','GuidedSecant','Derivation','Surface','Inverse','Sketch','Assumptions','Pendulum','Lenses'].map(x=>'web/src/components/learning/'+x+'.tsx')];
for(const path of files){const text=readFileSync(path,'utf8'),source=ts.createSourceFile(path,text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX),edits=[];
 const cls=node=>node.openingElement?.attributes.properties.find(p=>p.name?.text==='className')?.initializer?.text??'';
 function visit(node){if(ts.isJsxElement(node)&&/^(workbench|cf-workbench|eu-workbench|ck-workbench|lg-workbench|lg-two lg-layout|lg-surface-layout)/.test(cls(node))){const children=node.children.filter(ts.isJsxElement);if(children.length===2&&/reasoning|lg-explain|lg-explanation|lg-slice-card/.test(cls(children[1]))){const [a,b]=children;edits.push({start:a.getStart(source),end:b.end,value:text.slice(b.getStart(source),b.end)+text.slice(a.end,b.getStart(source))+text.slice(a.getStart(source),a.end)});return;}}ts.forEachChild(node,visit);}
 visit(source);let next=text;for(const e of edits.sort((a,b)=>b.start-a.start))next=next.slice(0,e.start)+e.value+next.slice(e.end);if(edits.length){writeFileSync(path,next);console.log(path,edits.length);}
}
