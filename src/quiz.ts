import {bones,type Bone,type Region} from './data'
export type Level=1|2|3
export const norm=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').replace(/\b(the|bone|bones|os)\b/g,' ').replace(/\s+/g,' ').trim()
function dist(a:string,b:string){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]}
const plural:Record<string,string[]>={maxilla:['maxillae'],scapula:['scapulae'],patella:['patellae'],vertebra:['vertebrae']}
const names=(b:Bone,level:Level)=>[b.name,b.common??'',...b.syn,...(level<3?b.group:[]),...(plural[b.key]??[])].map(norm).filter(Boolean)
const all=new Set(bones.flatMap(b=>names(b,1)))
export function check(input:string,b:Bone,level:Level){
 let a=norm(input);const side=a.match(/\b(left|right)\b/)?.[1]
 if(side){if(b.side&&side!==b.side.toLowerCase())return false;a=norm(a.replace(side,''))}
 if(!a)return false
 const ok=names(b,level);if(ok.includes(a))return true
 if(all.has(a))return false
 return ok.some(n=>n.length>=6&&n.replace(/\D/g,'')===a.replace(/\D/g,'')&&dist(a,n)<=(n.length>=10?2:1))
}
export function pool(r:Region|'full',level:Level,side='Both'){
 const inR=bones.filter(b=>b.meshes.length&&(side==='Both'||!b.side||b.side===side)&&(r==='full'||b.regions.includes(r)))
 let l:number=level,out=inR.filter(b=>b.level<=l);while(new Set(out.map(b=>b.key)).size<3&&l<3){l++;out=inR.filter(b=>b.level<=l)}
 const s=[...out].sort(()=>Math.random()-.5),seen=new Set<string>()
 return s.filter(b=>!seen.has(b.key)&&!!seen.add(b.key)).slice(0,level===1?8:level===2?12:20)
}
