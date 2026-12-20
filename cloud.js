async function init(){
 const sdk=name=>import('https://www.gstatic.com/firebasejs/11.10.0/firebase-'+name+'.js')
 const [A,B,F]=await Promise.all(['app','auth','firestore'].map(sdk))
 const app=A.initializeApp(window.firebaseConfig),auth=B.getAuth(app),db=F.getFirestore(app)
 await B.setPersistence(auth,B.browserSessionPersistence)
 $('login').onsubmit=async e=>{
 e.preventDefault();$('msg').textContent='Signing in…'
 try{await B.signInWithEmailAndPassword(auth,$('email').value.trim(),$('pass').value)}
 catch{$('msg').textContent='Sign-in failed. Check your account and connection.'}}
 $('logout').onclick=async()=>{await B.signOut(auth);location.reload()}
 B.onAuthStateChanged(auth,async user=>{
 if(!user){return}
 try{
 const role=(await F.getDoc(F.doc(db,'members',user.uid))).data()?.role
 if(!['Teacher','Student'].includes(role))throw Error()
 const ref=F.collection(db,'work')
 let unsub=()=>{},pending=0
 const fail=()=>{$('status').textContent='Sync failed. Check access and reconnect.'}
 F.onSnapshot(F.collection(db,'sessions'),snap=>{
 $('historyList').length=1
 snap.docs.reverse().forEach(d=>$('historyList').add(new Option(d.id,d.id)))
 },fail)
 startBoard(role,(date,receive)=>{
 unsub()
 const folder=F.doc(db,'sessions',date),items=F.collection(folder,'items')
 $('status').textContent='Connecting…'
 unsub=F.onSnapshot(items,{includeMetadataChanges:true},snap=>{
 for(const c of snap.docChanges())receive(c.doc.id,c.doc.data())
 $('status').textContent=snap.metadata.fromCache?'Offline · waiting for server':snap.metadata.hasPendingWrites?'Saving…':'Live · synced'
 },fail)
 return (id,obj)=>{
 pending++
 let batch=F.writeBatch(db)
 batch.set(folder,{date});batch.set(F.doc(items,id),obj)
 batch.commit().catch(fail).finally(()=>pending--)
 }
 })
 window.onbeforeunload=e=>{if(pending){e.preventDefault();e.returnValue=''}}

 $('login').hidden=true
 document.body.classList.remove('locked')
 $('logout').hidden=false
 $('account').textContent=role+' · Online classroom'
 begin(role, (key,value)=>F.setDoc(F.doc(ref,key),{value,owner:role}),receive=>F.onSnapshot(ref,snapshot=>{
 for(const change of snapshot.docChanges())receive(change.doc.id,change.doc.data().value)
 },()=>syncError()))
 }catch{ $('msg').textContent='Check membership and classroom access.';await B.signOut(auth)}
 })
}
if(window.firebaseConfig?.apiKey){
 document.body.classList.add('locked')
 $('login').hidden=false
 init().catch(()=>$('msg').textContent='Could not connect to Firebase.')
}else{
 $('account').textContent='Practice mode · This browser'
 $('status').textContent='This browser only'
 startBoard('Student',(day,receive)=>{
 const key='c-board-'+day
 const data=JSON.parse(localStorage.getItem(key)||'{}')
 for(const [id,item] of Object.entries(data))receive(id,item)
 function dates(){
 $('historyList').length=1
 Object.keys(localStorage).filter(k=>k.startsWith('c-board-')).sort().reverse().forEach(k=>$('historyList').add(new Option(k.slice(8),k.slice(8))))
 }
 dates()
 return (id,item)=>{data[id]=item;receive(id,item);try{localStorage.setItem(key,JSON.stringify(data));dates()}catch{$('status').textContent='Storage full. Print before leaving.'}}
 })

 $('Teacher').closest('article').hidden=true
 $('pads').style.gridTemplateColumns='1fr'
 begin('Practice')
}
