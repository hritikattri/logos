import ts from '../web/node_modules/typescript/lib/typescript.js';import {readFileSync,writeFileSync} from 'node:fs';
for(const [folder,prefix] of [['calculus-kit','ck'],['combining-functions','cf'],['eulers-number','eu']]){
 const path='web/src/lessons/'+folder+'/Lesson.tsx',text=readFileSync(path,'utf8'),source=ts.createSourceFile(path,text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);let prediction,practice,summary;
 function cls(node){return node.openingElement.attributes.properties.find(p=>p.name?.text==='className')?.initializer?.text??'';}
 function visit(node){if(ts.isJsxElement(node)){if(cls(node)===prefix+'-prediction')prediction=node;if(cls(node)===prefix+'-practice-details'){practice=node;summary=node.children.find(n=>ts.isJsxElement(n)&&n.openingElement.tagName.getText(source)==='summary');}}ts.forEachChild(node,visit);}visit(source);
 if(!prediction||!practice||!summary)throw new Error('Missing practice nodes '+path);
 const content=text.slice(prediction.getStart(source),prediction.end),start=prediction.getStart(source),end=prediction.end;
 const edits=[{a:summary.getStart(source),b:summary.end,s:'<summary>Try it yourself</summary>\n'+content},{a:start,b:end,s:''},{a:practice.openingElement.getStart(source),b:practice.openingElement.end,s:practice.openingElement.getText(source).replace(prefix+'-practice-details','lesson-practice')}];
 let next=text;for(const e of edits.sort((a,b)=>b.a-a.a))next=next.slice(0,e.a)+e.s+next.slice(e.b);writeFileSync(path,next);
}
