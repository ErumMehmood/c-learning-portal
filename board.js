const $=id=>document.getElementById(id), canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
function showBoard(on){
 $('room').hidden=!on;$('view').hidden=on;$('live').classList.toggle('selected',on)
 if(on)document.querySelectorAll('.session').forEach(a=>a.classList.remove('selected'))
}
function startBoard(role,connect){
 let rows=new Map(),draft,mode='Pen',save,redo=[],notePoint
 const other=role==='Teacher'?'Student':'Teacher'
 $('pads').innerHTML=[role,other].map(r=>'<article><label>'+r+' · '+(role===r?'Your notes':'Live notes')+'<textarea spellcheck="false" maxlength="20000" id="'+r+'" '+(r===role?'':'readonly')+'></textarea></label></article>').join('')
 window.onbeforeprint=()=>{for(const r of [role,other]){let el=document.createElement('pre');el.textContent=r+'\n'+$(r).value;$('room').append(el)}}
 window.onafterprint=()=>document.querySelectorAll('#room pre').forEach(n=>n.remove())
 function draw({type,points:p,color,text}){
 let [x,y]=p,[u,v]=p.slice(-2)
 ctx.lineWidth=4;ctx.lineCap='round';ctx.strokeStyle=ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y)
 if(type==='Text'){ctx.font='28px sans-serif';ctx.fillText(text,x,y,1440-x);return}
 if(type==='Box')ctx.rect(x,y,u-x,v-y)
 else if(type==='Pen'){ctx.lineTo(x+.1,y);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])}
 else{ctx.lineTo(u,v);if(type==='Arrow'){let a=Math.atan2(v-y,u-x);for(let b of [a+.5,a-.5]){ctx.moveTo(u,v);ctx.lineTo(u-22*Math.cos(b),v-22*Math.sin(b))}}}
 ctx.stroke()
 }
 function paint(){
 ctx.clearRect(0,0,1440,810)
 Array.from(rows.values()).filter(o=>o.visible).sort((a,b)=>a.at-b.at).forEach(draw)
 if(draft)draw(draft)
 }
 function open(){
 let date=$('day').value
 if(!/^\d{4}-\d\d-\d\d$/.test(date))return
 $('text').blur();draft=null;redo=[];rows.clear();paint();$(role).value=$(other).value=''
 save=connect(date,(id,o)=>{
 if(id==='Teacher'||id==='Student'){if($(id).value!==o.text)$(id).value=o.text}
 else{rows.set(id,o);paint()}
 })
 }
 $('day').value=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
 $('day').onchange=open
 $('historyList').onchange=e=>{if(e.target.value){$('day').value=e.target.value;e.target.value='';open()}}
 open()
 $(role).oninput=e=>save(role,{owner:role,text:e.target.value})
 const buttons=[...$('tools').querySelectorAll('button')].slice(0,5)
 buttons.forEach(b=>b.onclick=()=>{mode=b.textContent;buttons.forEach(k=>k.classList.toggle('active',b===k))})
 function point(e){let r=canvas.getBoundingClientRect();return [Math.round((e.clientX-r.left)*1440/r.width),Math.round((e.clientY-r.top)*810/r.height)]}
 function add(o){redo=[];save(crypto.randomUUID(),{...o,owner:role,visible:true,at:Date.now()})}
 canvas.onpointerdown=e=>{
 if(draft)return
 $('text').blur()
 if(mode==='Text'){
 notePoint=point(e);let t=$('text');t.hidden=false;t.style.left=Math.min(54,notePoint[0]/14.4)+'%';t.style.top=Math.min(75,notePoint[1]/8.1)+'%';t.focus();return}
 canvas.setPointerCapture(e.pointerId);draft={type:mode,points:point(e),color:$('ink').value,pointer:e.pointerId}
 }
 canvas.onpointermove=e=>{if(draft?.pointer!==e.pointerId)return
 if(mode!=='Pen')draft.points.length=2
 if(draft.points.length<12000)draft.points.push(...point(e));paint()}
 canvas.onpointerup=e=>{if(draft?.pointer===e.pointerId){canvas.onpointermove(e);let o=draft;draft=null;add(o)}}
 canvas.onpointercancel=()=>{draft=null;paint()}
 $('text').onkeydown=e=>{if(e.key==='Escape')e.target.value='';if(['Enter','Escape'].includes(e.key))e.target.blur()}
 $('text').onblur=e=>{let t=e.target;if(t.value.trim())add({type:'Text',points:[Math.min(1360,notePoint[0]),Math.max(30,notePoint[1])],text:t.value,color:$('ink').value});t.value='';t.hidden=true}
 $('undo').onclick=()=>{let item=[...rows].filter(([,o])=>o.owner===role&&o.visible).sort((a,b)=>b[1].at-a[1].at)[0];if(item){redo.push(item);save(item[0],{...item[1],visible:false})}}
 $('redo').onclick=()=>{if(redo.length)save(...redo.pop())}
}
