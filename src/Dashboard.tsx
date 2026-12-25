import {useState} from 'react'
import {bones,REGIONS} from './data'
import {streak,type useProgress} from './progress'
export default function Dashboard({prog}:{prog:ReturnType<typeof useProgress>}){
 const {p}=prog,[sure,setSure]=useState(false),v=Object.values(p.bones),c=v.reduce((s,x)=>s+x.c,0),w=v.reduce((s,x)=>s+x.w,0)
 const keys=[...new Set(bones.filter(b=>b.meshes.length).map(b=>b.key))],learned=keys.filter(k=>p.bones[k]?.c).length
 const pct=(a:number,b:number)=>b?Math.round(a/b*100):0
 const regions=REGIONS.map(([r,n])=>{const ks=[...new Set(bones.filter(b=>b.regions.includes(r)&&b.meshes.length).map(b=>b.key))];let a=0,t=0;ks.forEach(k=>{const s=p.bones[k];if(s){a+=s.c;t+=s.c+s.w}});return {n,t,acc:pct(a,t),got:ks.filter(k=>p.bones[k]?.c).length,of:ks.length}})
 const weak=regions.filter(r=>r.t&&r.acc<100).sort((a,b)=>a.acc-b.acc).slice(0,3)
 const Bar=({v}:{v:number})=><div className="h-2 rounded bg-slate-800"><div className="h-2 rounded bg-cyan-400" style={{width:v+'%'}}/></div>
 return <div className="flex-1 overflow-y-auto p-6"><div className="mx-auto max-w-3xl">
  <h3 className="text-2xl">{learned} of {keys.length} bones learned</h3><p className="mb-2 text-sm text-slate-400">A bone counts once you have named it correctly in a quiz.</p><Bar v={pct(learned,keys.length)}/>
  <dl className="my-6 grid grid-cols-2 gap-4 sm:grid-cols-5">{[['Correct',c],['Incorrect',w],['Accuracy',pct(c,c+w)+'%'],['Quizzes completed',pct(p.finished,p.started)+'%'],['Day streak',streak(p.days)]].map(([k,x])=><div key={k}><dt className="text-sm text-slate-400">{k}</dt><dd className="text-2xl">{x}</dd></div>)}</dl>
  {regions.map(r=><div key={r.n} className="mb-3"><p className="mb-1 flex justify-between text-sm"><span>{r.n}</span><span className="text-slate-400">{r.got}/{r.of} learned{r.t?`, ${r.acc}% accuracy`:''}</span></p><Bar v={pct(r.got,r.of)}/></div>)}
  <h3 className="mt-6 text-lg">Weakest regions</h3><p className="text-slate-300">{weak.length?weak.map(r=>`${r.n} (${r.acc}%)`).join(', '):'No mistakes recorded yet.'}</p>
  <h3 className="mt-4 text-lg">Recently studied</h3><p className="text-slate-300">{p.recent.map(k=>bones.find(b=>b.key===k)?.name).join(', ')||'Open Learn or Quiz to begin.'}</p>
  <button className="btn mt-6" onClick={()=>{if(sure){prog.reset();setSure(false)}else setSure(true)}}>{sure?'Click again to erase progress':'Reset progress'}</button>
 </div></div>
}
