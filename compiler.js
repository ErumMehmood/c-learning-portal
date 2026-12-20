// Each run gets a new compiler, an in-memory file system and a time limit.
async function compileInWorker({data}) {
  let output = '', diagnostics = ''
  function append(text, error) {
    if (output.length + diagnostics.length > 40000) throw Error('Output limit reached.')
    if (error) diagnostics += text
    else output += text
  }
  try {
    const tcc = await TinycWeb.loadTinyc({
      baseUrl:'https://localhost/', sysroot:false,
      fsStore:new TinycWeb.MemoryFsStore(),
      loadModule:async()=>compilerModule,
      io:{out:s=>append(s,false),err:s=>append(s,true)}
    })
    await tcc.addFile('/stdio.h', [
      '#define EOF (-1)', '#define NULL ((void*)0)',
      'int printf(const char *, ...);','int scanf(const char *, ...);',
      'int puts(const char *);','int putchar(int);','int getchar(void);',
      'int sprintf(char *,const char *, ...);','int sscanf(const char *,const char *, ...);'
    ].join('\n')+'\n')
    await tcc.addFile('/main.c',data.source)
    const status = await tcc.callMain(['-I/','-run','/main.c'], {
      stdin:new TextEncoder().encode(data.input ? data.input+'\n' : '')
    })
    postMessage({output,diagnostics,status})
  } catch(e) {
    postMessage({output,diagnostics:diagnostics||e.message,status:1})
  }
}
let running
function stopProgram(message='Stopped') {
  if(running)running.finish(message)
}
function execute(source,input,button,screen,status){
  stopProgram()
  const script = compilerLibrary+'\nconst compilerModule='+JSON.stringify(compilerModule)+';\nself.onmessage='+compileInWorker.toString()+';'
  const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
  let worker,timer
  function finish(message){
    clearTimeout(timer)
    worker?.terminate()
    URL.revokeObjectURL(url)
    running=null
    button.textContent='▶  Run code'
    status.textContent=message
  }
  screen.textContent=''
  status.textContent='Running…'
  button.textContent='■  Stop'
  try{
    worker=new Worker(url)
    running={button,finish}
    worker.onerror=e=>{screen.textContent=e.message||'Worker could not start. Reload the page and try again.';finish('Compiler error')}
    worker.onmessage=({data})=>{
      screen.textContent=[data.output,data.diagnostics].filter(Boolean).join('\n')||'(No output)'
      finish(data.status ? 'Exit code '+data.status : data.diagnostics?'Finished with messages':'Finished')
    }
    timer=setTimeout(()=>finish('Stopped after 8 seconds. Check your loop.'),8000)
    worker.postMessage({source,input})
  }catch(e){screen.textContent=e.message;finish('Could not start')}
}
function completeProgram(source){
  if(/\bmain\s*\(/.test(source))return source
  return '#include <stdio.h>\n\nint main(void) {\n'+source.split('\n').map(s=>'    '+s).join('\n')+'\n    return 0;\n}'
}
function editorFor(key,initial){
  const editor=document.createElement('textarea')
  editor.className='cSource'
  editor.setAttribute('aria-label','C source code')
  editor.spellcheck=false
  editor.autocapitalize='off'
  editor.value=localStorage.getItem(key)??initial
  editor.oninput=()=>{try{localStorage.setItem(key,editor.value)}catch{syncError()}}
  return editor
}
function controls(host,editor,input='',wrap=false){
  const panel=document.createElement('div')
  panel.className='runPanel'
  panel.innerHTML='<label>Program input <span>Enter values for scanf before running</span><textarea spellcheck="false" placeholder="For example, 5 3"></textarea></label><div class="tools"><button class="active">▶  Run code</button><span role="status">Ready</span></div><h3>Output</h3><pre aria-live="polite">Run your code to see the result.</pre>'
  host.append(panel)
  const stdin=panel.querySelector('textarea'),button=panel.querySelector('button')
  stdin.value=input
  button.onclick=()=>{
    if(running?.button===button)return stopProgram()
    let source=editor.value
    if(wrap)source=completeProgram(source)
    execute(source,stdin.value,button,panel.querySelector('pre'),panel.querySelector('[role=status]'))
  }
  editor.onkeydown=e=>{
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();button.click()}
  }
}
function practicePanel(container,source,key,input){
  const details=document.createElement('details')
  details.className='tryC'
  details.innerHTML='<summary>▶ &nbsp; Edit and run this example</summary>'
  const editor=editorFor(key,completeProgram(source))
  details.append(editor)
  controls(details,editor,input)
  container.append(details)
}
function attachExample(l,i){
  const example=view.querySelector('article:not(.note)')
  let source=l.code
  if(l.steps)source=l.steps.slice(0,-1).map(step=>step[0]).join('\n')
  if(l.worked)source='int a=12, b=5, c=2;\nint result = a + b * c - a % b;\nprintf("%d\\n", result);'
  practicePanel(example,source,'example_'+i,['5 3','','3 2 5','','50'][i])
}
function attachRunner(container,task,i,j){
  const [, ,source,answer]=task
  const samples={'0_1':'5 3','0_2':'7 4','0_3':'9 4','2_0':'4 2.75','2_1':'C 12','2_3':'2.50 3 B','2_4':'H 6 2 4','2_6':'4 3','3_7':'2.50 4 1.50','3_8':'12 5 3','3_9':'2.50 4 1.00','3_10':'14 4','3_11':'7 8','4_3':'2.50 4','4_8':'10','4_9':'5','4_10':'10 5','4_11':'2.50 8','4_12':'15'}
  const id=i+'_'+j,input=samples[id]||''
  if(answer!=null){
    if(source)practicePanel(container,source+(id==='3_4'?'\nprintf("%d",result);':''),'try_'+id,input)
    return
  }
  const editor=container.querySelector('textarea[data-save^="student_"]')
  editor.classList.add('cSource')
  const mount=document.createElement('div')
  editor.after(mount)
  if(i===0&&(j===1||j===2)){
    if(!editor.value.includes('int n1')&&!editor.value.includes('main('))editor.value='int n1, n2, sum;\n'+editor.value
  }
  if(source)mount.innerHTML='<p>Write the statements here. The compiler supplies stdio.h and main for snippets.</p>'
  controls(mount,editor,input,true)
}
function openLab(){
  view.oninput=null
  view.onclick=null
  view.innerHTML='<header><span class="tag">C programming / Practice</span><button onclick="print()">Print / PDF</button></header><h1>C compiler</h1><p>Edit the program, enter your input and choose Run code. On Mac, press ⌘ + Enter in the editor.</p><article class="lab"><div><h3>main.c</h3></div><div></div></article><p>Runs locally with TinyCC and basic stdio.h support. Your practice code stays in this browser.</p>'
  const lab=view.querySelector('.lab')
  lab.firstElementChild.append(editorFor('c_scratch',completeProgram(lessons[0].steps.slice(0,-1).map(row=>row[0]).join('\n'))))
  controls(lab.lastElementChild,lab.querySelector('textarea'),'5 3')
}
