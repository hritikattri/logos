'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const katex = require(path.resolve(__dirname, '../../../assets/vendor/katex/katex.min.js'));
const renderedMath=new Set();
let renderCalls=0;
const mathRenderer={renderToString(source,options){renderCalls++;const result=katex.renderToString(source,options);assert.ok(result.includes('<math'),'Accessible MathML missing');assert.ok(!result.includes('katex-error'),'Math parse error');renderedMath.add(source);return result}};
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const script = html.match(/<script id="lesson-code">([\s\S]*?)<\/script>/)[1];
class Element {
  constructor(dataset={}) { this.dataset=dataset; this.listeners={}; this.attributes={}; this.innerHTML=''; this.textContent=''; }
  addEventListener(name, fn) { this.listeners[name]=fn; }
  setAttribute(name, value) { this.attributes[name]=value; }
  fire(name, value) { if(value!==undefined)this.value=value; this.listeners[name]({target:this}); }
}
const elements=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new Element()]));
const lessons=[...html.matchAll(/data-lesson="([^"]+)"/g)].map(m=>new Element({lesson:m[1]}));
const stages=[...html.matchAll(/data-stage="([^"]+)"/g)].map(m=>new Element({stage:m[1]}));
const staticMath=[...html.matchAll(/data-tex="([^"]+)"/g)].map(m=>new Element({tex:m[1]}));
let now=0,frameId=0,reduced=false;
const frames=new Map();
const context=vm.createContext({
  document:{getElementById:id=>{assert.ok(elements[id],`Missing element ${id}`);return elements[id]},querySelectorAll:q=>q==='[data-lesson]'?lessons:q==='[data-stage]'?stages:q==='[data-tex]'?staticMath:[]},
  katex:mathRenderer,
  window:{matchMedia:()=>({matches:reduced})},performance:{now:()=>now},
  requestAnimationFrame:fn=>{frames.set(++frameId,fn);return frameId},cancelAnimationFrame:id=>frames.delete(id)
});
vm.runInContext(script,context,{filename:'lesson-code.js'});
const run=code=>vm.runInContext(code,context);
const functions={square:x=>x*x,cube:x=>x*x*x,root:Math.sqrt,reciprocal:x=>1/x,sine:Math.sin};
function close(a,b,label,tolerance=2e-8){assert.ok(Math.abs(a-b)<=tolerance*Math.max(1,Math.abs(b)),`${label}: ${a} versus ${b}`)}
let checks=0;
for(const [id,f] of Object.entries(functions)){
  for(const x of (id==='sine'?[-2.7,-1.57,-.3,0,.65,1.57,2.7]:[.65,1.2,2,3])){
    for(const h of [-.05,.0001,.05,.4]){
      const m=run(`model('${id}',${x},${h})`);
      close(m.delta,f(x+h)-f(x),`${id} exact change`);
      close(m.rate,(f(x+h)-f(x))/h,`${id} finite rate`);
      checks+=2;
      if(id==='cube')close(m.delta,3*x*x*h+3*x*h*h+h*h*h,'Seven-piece volume partition');
      if(id==='root')close(h,2*m.s*m.k+m.k*m.k,'Square-root area partition');
      if(id==='reciprocal')close(x*(-m.delta),h*m.z,'Reciprocal equal-area strips');
      if(id==='sine')close(m.chord,Math.hypot(Math.cos(x+h)-Math.cos(x),Math.sin(x+h)-Math.sin(x)),'Circle chord length');
    }
    // Independently estimate the derivative by symmetric samples of the function.
    const e=1e-5,estimate=(f(x+e)-f(x-e))/(2*e);
    close(run(`model('${id}',${x},0.01).limit`),estimate,`${id} limiting rate`,2e-7);
  }
}
const out=path.join(__dirname,'outputs');fs.mkdirSync(out,{recursive:true});
for(const b of lessons){
  b.fire('click');
  assert.equal(run('state.lesson'),b.dataset.lesson);
  assert.equal(run('state.stage'),0);
  for(const stage of stages){
    stage.fire('click');
    assert.equal(run('state.stage'),+stage.dataset.stage);
    assert.ok(elements.story.innerHTML.length>100);
    assert.ok(elements.story.innerHTML.includes('katex'),'Equation not typeset');
    assert.ok(!/NaN|Infinity|undefined/.test(elements.scene.innerHTML+elements.story.innerHTML));
  }
  elements['h-range'].fire('input',1000);
  assert.ok(run('hValue()')>0);
  assert.ok(!/NaN|Infinity|undefined/.test(elements.scene.innerHTML+elements.story.innerHTML));
  elements.reset.fire('click');
  assert.equal(run('state.slider'),0);
  if(b.dataset.lesson==='cube'){
    assert.equal(run('state.exploded'),true);
    elements.explode.fire('click');assert.equal(run('state.exploded'),false);
    elements.explode.fire('click');assert.equal(run('state.exploded'),true);
  }
  fs.writeFileSync(path.join(out,`${b.dataset.lesson}.svg`),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 395"><style>text{font:14px sans-serif;fill:#21343b}.small{font-size:12px}.math{font:italic 17px serif}</style>${elements.scene.innerHTML}</svg>`);
}
// Navigation, both animation modes, stopping on manual input, and a complete run.
run("selectLesson('square')");
elements.next.fire('click');assert.equal(run('state.stage'),1);
elements.previous.fire('click');assert.equal(run('state.stage'),0);
run('state.stage=3');elements.next.fire('click');assert.equal(run('state.lesson'),'cube');
elements.shrink.fire('click');assert.ok(frames.size>0);
elements['x-range'].fire('input',2);assert.equal(frames.size,0);
elements.shrink.fire('click');
for(const tick of [1000,3000,6500]){now=tick;const [id,fn]=[...frames][0];frames.delete(id);fn(now)}
assert.equal(run('state.slider'),1000);assert.equal(frames.size,0);
reduced=true;elements.reset.fire('click');elements.shrink.fire('click');
assert.equal(run('state.slider'),1000);assert.equal(frames.size,0);
assert.ok(renderedMath.size>=50,`Too few math expressions checked: ${renderedMath.size}`);
const count=renderCalls;
for(let i=0;i<20;i++){elements['h-range'].fire('input',i*50)}
assert.equal(renderCalls,count,'Unchanged equations were re-typeset during slider updates');
assert.ok(staticMath.every(node=>node.innerHTML.includes('katex')),'Static formulas not typeset');
console.log(`Passed ${checks} finite-change checks, derivative checks, geometric partitions, five lesson renders, navigation, and animation controls. Validated ${renderedMath.size} LaTeX expressions with MathML and cached slider rendering.`);
