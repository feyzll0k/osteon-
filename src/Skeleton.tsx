import {useEffect,useMemo,useRef,useState} from 'react'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {OrbitControls} from '@react-three/drei'
import * as T from 'three'
import mesh from './mesh.json'
import {bones,type Bone} from './data'
export type Piece={geo:T.BufferGeometry;bone:Bone}
function geom(pos:Float32Array,idx:ArrayLike<number>){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(Array.from(idx));g.computeVertexNormals();g.computeBoundingBox();return g}
export async function load():Promise<Piece[]>{
 const bin=Uint8Array.from(atob(mesh.data),c=>c.charCodeAt(0))
 const buf=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const raw:Record<string,{p:Float32Array;f:Uint16Array}>={};let o=0
 for(const [name,nv,nf] of mesh.parts as [string,number,number][]){
  const v=new Int16Array(buf.slice(o,o+=nv*6)),f=new Uint16Array(buf.slice(o,o+=nf*6)),p=new Float32Array(nv*3)
  for(let i=0;i<nv;i++){p[i*3]=v[i*3]/10000;p[i*3+1]=v[i*3+2]/10000;p[i*3+2]=-v[i*3+1]/10000}
  raw[name]={p,f}}
 const all=new T.Box3();for(const r of Object.values(raw))all.union(new T.Box3().setFromArray(Array.from(r.p)))
 const c=all.getCenter(new T.Vector3())
 for(const r of Object.values(raw))for(let i=0;i<r.p.length;i+=3){r.p[i]-=c.x;r.p[i+1]-=c.y;r.p[i+2]-=c.z}
 return bones.flatMap(bone=>bone.meshes.map(m=>{const r=raw[m];if(!r)throw new Error('No mesh: '+m)
  let f:ArrayLike<number>=r.f
  if(bone.part){ /* approximate split of the hip bone around the acetabulum (femoral head centre) */
   const fp=raw[m.replace('hip bone','femur')].p;let top=-9;for(let i=1;i<fp.length;i+=3)top=Math.max(top,fp[i])
   let inner=9;for(let i=0;i<fp.length;i+=3)if(fp[i+1]>top-.04)inner=Math.min(inner,Math.abs(fp[i]))
   const h=new T.Vector3();let n=0;for(let i=0;i<fp.length;i+=3)if(fp[i+1]>top-.04&&Math.abs(fp[i])<inner+.03){h.add(new T.Vector3(fp[i],fp[i+1],fp[i+2]));n++}h.divideScalar(n)
   const keep:number[]=[]
   for(let i=0;i<r.f.length;i+=3){const t=[r.f[i],r.f[i+1],r.f[i+2]],y=t.reduce((s,k)=>s+r.p[k*3+1],0)/3,z=t.reduce((s,k)=>s+r.p[k*3+2],0)/3
    if((y>h.y+.012?'ilium':z>h.z+.004?'pubis':'ischium')===bone.part)keep.push(...t)}
   f=keep
   const used=[...new Set(keep)],map=new Map(used.map((k,i)=>[k,i]))
   return {bone,geo:geom(new Float32Array(used.flatMap(k=>[r.p[k*3],r.p[k*3+1],r.p[k*3+2]])),keep.map(k=>map.get(k)!))}}
  return {bone,geo:geom(r.p,f)}}))
}
type Props={pieces:Piece[];active:(b:Bone)=>boolean;selected:(b:Bone)=>boolean;hoverKey:(b:Bone)=>string;onPick:(b:Bone)=>void;label?:boolean;focus:string;reset:number}
function Camera({pieces,active,selected,focus,reset}:Props){
 const ctl=useRef<any>(null),{camera,size}=useThree(),goal=useRef<{t:T.Vector3;p:T.Vector3}|null>(null)
 useEffect(()=>{const box=new T.Box3();let n=pieces.filter(x=>selected(x.bone));if(!n.length||focus.startsWith('r:'))n=pieces.filter(x=>active(x.bone))
  n.forEach(x=>box.union(x.geo.boundingBox!));const s=box.getSize(new T.Vector3()),t=box.getCenter(new T.Vector3())
  const asp=size.width/size.height,dist=Math.max(s.y,s.x/asp,.17)*(focus.startsWith('r:full')?1.75:2.15)+s.z/2
  const back=focus.includes('scapula')||focus.includes('occipital')
  goal.current={t,p:t.clone().add(new T.Vector3(0,0,back?-dist:dist))}},[focus,reset,size.width,size.height])
 useFrame(()=>{const g=goal.current,c=ctl.current;if(!g||!c)return;camera.position.lerp(g.p,.12);c.target.lerp(g.t,.12);c.update();if(camera.position.distanceTo(g.p)<.003)goal.current=null})
 return <OrbitControls ref={ctl} makeDefault enableDamping minDistance={.06} maxDistance={5} onStart={()=>{goal.current=null}}/>
}
export default function Skeleton(props:Props){
 const [hover,setHover]=useState(''),{pieces,active,selected,hoverKey}=props
 const any=useMemo(()=>pieces.some(x=>selected(x.bone)),[pieces,selected])
 return <Canvas camera={{fov:35,position:[0,0,3.3],near:.01}} dpr={[1,2]}>
  <hemisphereLight args={['#eef6ff','#1b2536',1.5]}/><directionalLight position={[2,3,4]} intensity={1.6}/><directionalLight position={[-3,1,-3]} intensity={.8}/>
  {pieces.map((x,i)=>{const a=active(x.bone),s=selected(x.bone),h=a&&!!hover&&hover===hoverKey(x.bone),op=s?1:!a?.06:any?.3:1
   return <mesh key={i} geometry={x.geo} raycast={a?T.Mesh.prototype.raycast:()=>null}
    onPointerOver={e=>{e.stopPropagation();setHover(hoverKey(x.bone));document.body.style.cursor='pointer'}}
    onPointerOut={()=>{setHover('');document.body.style.cursor=''}}
    onClick={e=>{e.stopPropagation();if(e.delta<6)props.onPick(x.bone)}}>
    <meshStandardMaterial key={op<1?1:0} color={s?'#22d3ee':h?'#8ee8f5':'#ddd5c3'} emissive={s?'#0891b2':'#000'} emissiveIntensity={.45} roughness={.65} transparent={op<1} opacity={op} depthWrite={op===1}/>
   </mesh>})}
  <Camera {...props}/>
 </Canvas>
}
