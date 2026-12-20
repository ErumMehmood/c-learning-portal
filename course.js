const view=$('view'), memory={}, escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let role,write,ready=false,failed=false
const value=k=>memory[k]??''
const key=(i,j)=>'student_'+i+'_'+j
const done=(i,j)=>value(key(i,j)+'_done')==='yes'
const count=i=>lessons[i].tasks.filter((_,j)=>done(i,j)).length
function syncError(){
 failed=true
 $('account').textContent='Save failed. Keep this tab open and print your work.'
}
function storeWork(k,v){
 memory[k]=v
 try{Promise.resolve(write(k,v)).catch(syncError)}catch{syncError()}
}
function begin(user,save,watch){
 role=user
 write=save||((k,v)=>localStorage.setItem('course5_'+k,v))
 if(!watch){
 for(const k of Object.keys(localStorage))if(k.startsWith('course5_'))memory[k.slice(8)]=localStorage.getItem(k)
 ready=true
 }else watchSnapshot()
 function watchSnapshot(){
 watch((k,v)=>{
 memory[k]=v
 const node=document.querySelector('[data-save="'+CSS.escape(k)+'"]')
 if(node&&node.value!==v)node.value=v
 if(k.endsWith('_done')&&ready){if(location.hash==='#progress')render();else updateProgress()}
 })
 }
 ready=true
 window.onhashchange=()=>{render();scrollTo(0,0)}
 render()
}
function updateProgress(){
 document.querySelectorAll('[data-done]').forEach(b=>{
 const complete=value(b.dataset.done)==='yes'
 b.textContent=complete?'✓ Completed':'Mark complete'
 b.setAttribute('aria-pressed',complete)
 })
 lessons.forEach((l,i)=>{if($('n'+i))$('n'+i).textContent=count(i)+' / '+l.tasks.length})
}
function field(k,label,initial='',small=false){
 const readonly=role!=='Practice'&&!k.startsWith(role.toLowerCase()+'_')
 const attrs=' data-save="'+k+'" aria-label="'+escapeHTML(label)+'" '+(readonly?'readonly ':'')+'maxlength="20000" spellcheck="false"'
 const val=escapeHTML(memory[k]??initial)
 return small?'<input '+attrs+' value="'+val+'">':'<textarea '+attrs+' placeholder="'+escapeHTML(label)+'">'+val+'</textarea>'
}
function table(rows){
 return '<div class="scroll"><table>'+rows.map((row,i)=>'<tr>'+row.map(c=>i?'<td>'+c+'</td>':'<th>'+c+'</th>').join('')+'</tr>').join('')+'</table></div>'
}
const code=s=>'<pre><code>'+escapeHTML(s)+'</code></pre>'
function homework(i,j){
 const [title,description,source,answer,hint,steps]=lessons[i].tasks[j],k=key(i,j)
 const grid=Array.isArray(answer),auto=answer!=null
 let body=''
 if(source&&auto)body+=code(source)
 if(grid){
 const rows=answer.map(r=>r.split('|'))
 body+=table(rows.map((row,y)=>row.map((c,x)=>!x||!y?c:field(k+'_'+y+'_'+x,row[0]+' '+rows[0][x],'',true))))
 }else{
 if(steps)body+=table([['Step','Calculation','Remaining expression'],...Array.from({length:steps+1},(_,s)=>[s||'Substitute',s?field(k+'_op'+s,'Calculation '+s,'',true):'—',field(k+'_rem'+s,'Expression '+s,'',true)])])
 if(!auto&&!source)body+='<details><summary>Plan your variables</summary>'+table([['What to store','Name','Type'],...[1,2,3,4,5].map(s=>[1,2,3].map(x=>field(k+'_plan'+s+'_'+x,'Variable '+s+' column '+x,'',true)))])+'</details>'
 body+='<h3>'+(auto?'Your predicted output':source?'Edit the code here':'Write your C program')+'</h3>'+field(k,auto?'One output per line':'Your code',auto?'':source||'#include <stdio.h>\n\nint main(void) {\n    \n    return 0;\n}')
 }
 return '<article class="task" id="q'+j+'"><span class="tag">Exercise '+(j+1)+' / '+lessons[i].tasks.length+'</span><h2>'+title+'</h2><p>'+description+'</p>'+body+
 (hint?'<details><summary>Hint</summary><p>'+escapeHTML(hint)+'</p></details>':'')+
 '<div class="tools">'+(auto?'<button class="active" data-check="'+j+'">Check '+(steps?'final output':'answer')+'</button>':'')+
 (role==='Teacher'?'':'<button data-done="'+k+'_done">Mark complete</button>')+'<span role="status"></span></div>'+
 '<details><summary>Feedback & notes</summary>'+field('teacher_'+i+'_'+j,'Teacher feedback')+'</details></article>'
}
function example(l){
 if(l.steps)return '<article><div class="tools"><h2>Trace the program</h2><span id="stage"></span></div><div class="trace"><pre id="source"></pre><div><h3>Variable boxes</h3><div id="boxes"></div><h3>Console</h3><pre id="console"></pre></div></div><p id="explain" aria-live="polite"></p><div class="tools"><button id="back">Previous</button><button class="active" id="next">Next step →</button></div></article>'
 if(l.worked)return '<article><h2>One operation at a time</h2>'+table([['Step','Expression remaining'],...l.worked.map((s,i)=>[['Start','Multiply','Remainder','Add','Subtract'][i],s])])+'</article>'
 return '<article><h2>Worked example</h2>'+(l.input?'<p>Input · '+l.input+'</p>':'')+code(l.code)+(l.decision?'<label>Marks <input id="marks" type="number" min="0" max="100" value="50"></label><div class="flow"><div>Read marks</div>↓<div>marks >= 50?</div><section><div id="passBranch">Yes → Pass</div><div id="failBranch">No → Fail</div></section></div><p id="path" aria-live="polite"></p>':'<details><summary>Reveal output</summary>'+code(l.output)+'</details>')+'</article>'
}
function trace(l){
 let index=0
 function draw(){
 const [,boxes,out,desc]=l.steps[index]
 $('stage').textContent='Step '+(index+1)+' of 6'
 $('source').innerHTML='#include &lt;stdio.h&gt;\n\nint main(void) {\n'+l.steps.map(([s],i)=>'<span class="'+(i===index?'current':'')+'">  '+escapeHTML(s)+'</span>').join('\n')+'\n}'
 $('boxes').innerHTML=boxes.map((v,i)=>'<div>'+['n1','n2','sum'][i]+'<strong>'+v+'</strong></div>').join('')
 $('console').textContent=out||'Waiting for output'
 $('explain').textContent=desc
 $('back').disabled=!index
 $('next').textContent=index===5?'Start again':'Next step →'
 }
 $('back').onclick=()=>{index--;draw()}
 $('next').onclick=()=>{index=(index+1)%6;draw()}
 draw()
}
function render(){
 let [,page,n]=location.hash.match(/^#(lesson|homework|class|progress|compiler)(\d*)$/)||['','lesson','1']
 let i=Number(n)-1
 if(!lessons[i])i=0
 const l=lessons[i]
 for(const [id,kind] of [['lessons','lesson'],['hw','homework']]){
 $(id).innerHTML=lessons.map((item,j)=>'<a class="session '+(page===kind&&j===i?'selected':'')+'" href="#'+kind+(j+1)+'">'+(j+1)+'. '+item.title+(kind==='homework'?'<small id="n'+j+'"></small>':'')+'</a>').join('')
 if(page===kind)$(id).parentElement.open=true
 }
 stopProgram()
 $('labLink').classList.toggle('selected',page==='compiler')
 showBoard(page==='class')
 if(page==='class')return
 if(page==='compiler'){openLab();return}
 const heading=page==='progress'?'Your progress':l.title
 view.innerHTML='<header><span class="tag">'+(page==='progress'?'C programming':page+' '+(i+1)+' of '+lessons.length)+'</span><button onclick="print()">Print / PDF</button></header><h1>'+heading+'</h1>'
 if(page==='progress'){
 view.innerHTML+='<p>Completed exercises are counted when you mark them complete.</p><article>'+lessons.map((item,j)=>'<div class="row"><div><a href="#homework'+(j+1)+'">'+item.title+'</a><br><progress max="'+item.tasks.length+'" value="'+count(j)+'"></progress> '+count(j)+' of '+item.tasks.length+'</div></div>').join('')+'</article>'
 }else if(page==='homework'){
 view.innerHTML+='<p>Type directly below each question. Check predictions here. Use Run code to test a program here. Mark it complete when you are ready.</p><a href="#lesson'+(i+1)+'">← Lesson notes</a>'+l.tasks.map((_,j)=>homework(i,j)).join('')+(lessons[i+1]?'<a class="btn" href="#lesson'+(i+2)+'">Next lesson →</a>':'<a class="btn" href="#progress">View progress →</a>')
 }else{
 view.innerHTML+='<p>'+l.goal+'</p><article class="note">'+l.notes+'</article>'+example(l)+'<article><h2>Quick reference</h2>'+table(l.reference)+(l.extra?'<p>'+l.extra+'</p>':'')+'</article><a class="btn" href="#homework'+(i+1)+'">Practise · '+l.tasks.length+' exercises →</a>'
 if(l.steps)trace(l)
 if(l.decision){
 const m=$('marks')
 m.oninput=()=>{for(const [id,yes] of [['passBranch',true],['failBranch',false]])$(id).classList.toggle('active',m.value!==''&&m.validity.valid&&(+m.value>=50)===yes);$('path').textContent=m.value===''||!m.validity.valid?'Enter a whole number from 0 to 100.':m.value+' >= 50 → '+(+m.value>=50?'True → Pass':'False → Fail')}
 m.oninput()
 }
 }
 if(page==='homework')l.tasks.forEach((task,j)=>attachRunner($('q'+j),task,i,j))
 if(page==='lesson')attachExample(l,i)
 updateProgress()
 view.oninput=e=>{if(e.target.dataset.save){storeWork(e.target.dataset.save,e.target.value);const feedback=e.target.closest('.task')?.querySelector('[role=status]');if(feedback)feedback.textContent=''}}
 view.onclick=e=>{
 const b=e.target
 if(b.dataset.done){storeWork(b.dataset.done,value(b.dataset.done)==='yes'?'no':'yes');updateProgress()}
 if(b.dataset.check===undefined)return
 const j=+b.dataset.check,k=key(i,j),answer=l.tasks[j][3]
 let correct=true
 if(Array.isArray(answer)){
 answer.slice(1).forEach((r,y)=>r.split('|').slice(1).forEach((c,x)=>{
 const id=k+'_'+(y+1)+'_'+(x+1),ok=value(id).trim().toLowerCase()===c
 view.querySelector('[data-save="'+id+'"]').setAttribute('aria-invalid',!ok)
 if(!ok)correct=false
 }))
 }else correct=value(k).trim()===String(answer)
 b.parentElement.querySelector('span').textContent=correct?'Correct! Mark this exercise complete.':'Try again. Check each value and line break.'
 }
}
window.addEventListener('beforeprint',()=>{
 view.querySelectorAll('textarea,input').forEach(el=>{
 const copy=document.createElement('div')
 copy.className='printval'
 copy.textContent=el.value
 el.after(copy)
 })
 view.querySelectorAll('details:not([open])').forEach(el=>{el.dataset.close='yes';el.open=true})
})
window.addEventListener('afterprint',()=>{
 view.querySelectorAll('.printval').forEach(el=>el.remove())
 view.querySelectorAll('[data-close]').forEach(el=>{el.open=false;delete el.dataset.close})
})
