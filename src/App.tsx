import './style.css'
import {createRoot} from 'react-dom/client'
import {useEffect,useRef,useState} from 'react'
import {PanelLeft,PanelRight,ChevronLeft,ChevronRight,RotateCcw} from 'lucide-react'
import Skeleton,{load,type Piece} from './Skeleton'
import {bones,REGIONS,type Bone,type Region} from './data'
import {check,pool,type Level} from './quiz'
import {useProgress} from './progress'
import Dashboard from './Dashboard'
type Mode='Explore'|'Learn'|'Quiz'|'My progress'
const full=(b:Bone)=>(b.side?b.side+' ':'')+b.name
const rname=(r:Region)=>REGIONS.find(x=>x[0]===r)![1]
function App(){
 const [pieces,setPieces]=useState<Piece[]>(),[err,setErr]=useState('')
 const [mode,setMode]=useState<Mode>('Explore'),[region,setRegion]=useState<Region|'full'>('full'),[side,setSide]=useState<'Both'|'Left'|'Right'>('Both')
 const [sel,setSel]=useState<Bone>(),[reset,setReset]=useState(0),[left,setLeft]=useState(false),[right,setRight]=useState(false)
 const [level,setLevel]=useState<Level>(1),[quiz,setQuiz]=useState<{list:Bone[];i:number;score:number}>(),[text,setText]=useState(''),[res,setRes]=useState<boolean>()
 const prog=useProgress(),input=useRef<HTMLInputElement>(null)
 useEffect(()=>{load().then(setPieces).catch(e=>setErr(String(e.message)))},[])
 const inRegion=(b:Bone)=>(region==='full'||b.regions.includes(region))&&(side==='Both'||!b.side||b.side===side)
 const list=bones.filter(inRegion)
 const q=mode==='Quiz'&&quiz?quiz.list[quiz.i]:undefined
 const current=mode==='Quiz'?q:sel
 const pick=(b:Bone)=>{setSel(b);setRight(true);if(mode==='Learn')prog.study(b.key)}
 const go=(r:Region|'full')=>{setRegion(r);setQuiz(undefined);setRes(undefined);setText('');setLeft(false)
  const first=mode==='Learn'&&r!=='full'?bones.find(b=>b.regions.includes(r)&&(side==='Both'||!b.side||b.side===side)):undefined
  setSel(first);if(first){prog.study(first.key);setRight(true)}}
 const step=(d:number)=>{if(!list.length)return;const i=list.findIndex(b=>b.id===sel?.id);pick(list[i<0?0:(i+d+list.length)%list.length])}
 const tab=(m:Mode)=>{setMode(m);setQuiz(undefined);setSel(undefined);setRes(undefined);setText('');setRight(m==='Quiz')
  if(m==='Learn'){const r=region==='full'?'skull':region;setRegion(r);const b=bones.find(b=>b.regions.includes(r))!;setSel(b);prog.study(b.key);setRight(true)}}
 const begin=()=>{retried.current='';setQuiz({list:pool(region,level,side),i:0,score:0});setRes(undefined);setText('');prog.start();setTimeout(()=>input.current?.focus(),50)}
 const next=()=>{if(!quiz)return;if(quiz.i+1>=quiz.list.length){prog.finish();setQuiz({...quiz,i:quiz.list.length})}else setQuiz({...quiz,i:quiz.i+1});setRes(undefined);setText('');input.current?.focus()}
 const retried=useRef('')
 const submit=(e:React.FormEvent)=>{e.preventDefault();if(!q||!quiz)return;if(res!==undefined)return next();if(!text.trim())return
  const ok=check(text,q,level),once=retried.current===q.id+quiz.i+quiz.list[0].id
  if(!once){prog.answer(q.key,ok);if(ok)setQuiz({...quiz,score:quiz.score+1})}
  setRes(ok)}
 const retry=()=>{if(q&&quiz)retried.current=q.id+quiz.i+quiz.list[0].id;setRes(undefined);setText('');input.current?.focus()}
 const info=(b:Bone)=><><p className="text-slate-300">{b.desc}</p><p className="mt-2 text-slate-400">Function: {b.fn}</p></>
 const panel='absolute lg:static inset-y-0 z-10 w-72 shrink-0 overflow-y-auto bg-[#0e1a2e] p-4 border-slate-800'
 return <div className="h-full flex flex-col">
  <header className="flex flex-wrap items-center gap-2 border-b border-slate-800 px-3 py-2"><h2 className="mr-auto text-xl">Osteon</h2>
   {([['Explore','Explore anatomy'],['Learn','Learn'],['Quiz','Quiz'],['My progress','My progress']] as [Mode,string][]).map(([m,l])=><button key={m} className={'btn '+(mode===m?'on':'')} onClick={()=>tab(m)}>{l}</button>)}</header>
  {mode==='My progress'?<Dashboard prog={prog}/>:<div className="relative flex min-h-0 flex-1">
   <nav className={panel+' left-0 border-r '+(left?'':'hidden lg:block')}>
    <button className={'row '+(region==='full'?'on':'')} onClick={()=>go('full')}>{mode==='Quiz'?'Full skeleton challenge':'Full skeleton'}</button>
    {REGIONS.map(([r,n])=><button key={r} className={'row '+(region===r?'on':'')} onClick={()=>go(r)}>{n}{mode==='Quiz'&&!n.endsWith('quiz')?' quiz':''}</button>)}
    <div className="my-3 flex gap-1">{(['Both','Left','Right'] as const).map(s=><button key={s} className={'btn '+(side===s?'on':'')} onClick={()=>{setSide(s);setSel(undefined);setQuiz(undefined)}}>{s}</button>)}</div>
    {mode!=='Quiz'&&region!=='full'&&list.map(b=><button key={b.id} className={'row '+(sel?.id===b.id?'text-cyan-300 bg-slate-800':'text-slate-400')} onClick={()=>pick(b)}>{full(b)}</button>)}
   </nav>
   <main className="relative min-w-0 flex-1">
    {err?<div className="p-6"><p>The 3D model could not load ({err}). Try a current browser. The bone list and descriptions still work.</p></div>:!pieces?<p className="p-6">Loading 3D bones…</p>:
     <Skeleton pieces={pieces} active={inRegion} selected={b=>b.id===current?.id} hoverKey={b=>mode==='Quiz'?'':region==='full'?b.regions[0]:b.id}
      onPick={b=>{if(mode==='Quiz')return;if(region==='full'){go(b.regions[0])}else pick(b)}} focus={current?.id??'r:'+region+side} reset={reset}/>}
    <div className="absolute inset-x-2 top-2 flex justify-between pointer-events-none"><button aria-label="Regions" className="btn pointer-events-auto lg:invisible" onClick={()=>setLeft(!left)}><PanelLeft size={16}/></button><button aria-label="Details" className="btn pointer-events-auto lg:invisible" onClick={()=>setRight(!right)}><PanelRight size={16}/></button></div>
   </main>
   <aside className={panel+' right-0 border-l '+(right?'':'hidden lg:block')}>
    {mode==='Quiz'?(!quiz?<><h3 className="text-2xl">{region==='full'?'Full skeleton challenge':rname(region)+' quiz'}</h3>
      <div className="my-3 flex flex-wrap gap-1">{['Beginner','Intermediate','Advanced'].map((n,i)=><button key={n} className={'btn '+(level===i+1?'on':'')} onClick={()=>setLevel(i+1 as Level)}>{n}</button>)}</div>
      <p className="mb-3 text-sm text-slate-400">{['Major bones. Group names such as “rib” are accepted.','Individual bones. Group names such as “carpal” or “rib” are still accepted.','Exact names, including numbers and fingers.'][level-1]} Side is optional.</p>
      <button className="btn on" onClick={begin}>Start quiz</button></>
     :!q?<><h3 className="text-2xl">{quiz.score} of {quiz.list.length} correct on first try</h3><button className="btn on mt-3" onClick={begin}>Quiz again</button></>
     :<form onSubmit={submit}><p className="text-sm text-slate-400">Question {quiz.i+1} of {quiz.list.length}, score {quiz.score}</p><h3 className="my-2 text-xl">What is the name of this bone?</h3>
       <input ref={input} autoFocus autoComplete="off" spellCheck={false} value={text} readOnly={res!==undefined} onChange={e=>setText(e.target.value)} placeholder="Type, then press Enter" className="w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 outline-cyan-400"/>
       <div aria-live="polite" className="my-3 text-sm">{res===true&&<><p className="text-emerald-300 text-base">Correct: {full(q)}</p>{info(q)}</>}{res===false&&<><p className="text-rose-300 text-base">Not quite. It is the {full(q).toLowerCase()}.</p>{info(q)}</>}</div>
       <div className="flex gap-2">{res===false&&<button type="button" className="btn" onClick={retry}>Try again</button>}<button className="btn on">{res===undefined?'Check answer':'Next question'}</button></div></form>)
    :sel?<><h3 className="text-2xl text-cyan-300">{full(sel)}</h3>{sel.common&&<p className="text-slate-400">{sel.common}</p>}
       <p className="my-2 text-sm">Say it: {sel.say} <button className="btn ml-1" onClick={()=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(sel.name);u.lang='en-US';speechSynthesis.speak(u)}catch{}}}>Play</button></p>{info(sel)}
       {sel.syn.length>0&&<p className="mt-2 text-sm text-slate-500">Also: {sel.syn.join(', ')}</p>}</>
    :<><h3 className="text-2xl">{region==='full'?'Full skeleton':rname(region)}</h3><p className="mt-2 text-slate-400">{region==='full'?'Drag to rotate, scroll or pinch to zoom. Click a part of the skeleton to open its region.':'Click a bone to see its name and role.'}</p></>}
   </aside></div>}
  {mode!=='My progress'&&<footer className="flex flex-wrap items-center justify-center gap-2 border-t border-slate-800 p-2 text-sm">
   <button className="btn" onClick={()=>{go('full');setSide('Both')}}>Full skeleton</button>
   <button className="btn" onClick={()=>setReset(reset+1)}><RotateCcw size={14} className="inline"/> Reset view</button>
   {mode==='Learn'&&<><button className="btn" onClick={()=>step(-1)}><ChevronLeft size={14} className="inline"/>Previous</button><button className="btn" onClick={()=>step(1)}>Next<ChevronRight size={14} className="inline"/></button></>}
   <a className="text-xs text-slate-500" href="https://lifesciencedb.jp/bp3d/" target="_blank" rel="noreferrer">BodyParts3D © DBCLS, CC BY-SA 2.1 JP, meshes simplified</a></footer>}
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
