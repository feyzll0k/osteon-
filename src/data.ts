export type Region='skull'|'spine'|'thorax'|'upper'|'hand'|'pelvis'|'lower'|'foot'
export const REGIONS:[Region,string][]=[['skull','Skull'],['spine','Vertebral column'],['thorax','Thorax'],['upper','Upper limbs'],['hand','Hand bones'],['pelvis','Pelvis'],['lower','Lower limbs'],['foot','Foot bones']]
export type Bone={id:string;key:string;name:string;common?:string;regions:Region[];level:1|2|3;side?:'Left'|'Right';syn:string[];group:string[];desc:string;fn:string;say:string;meshes:string[];part?:'ilium'|'ischium'|'pubis'}
export const bones:Bone[]=[]
type X=Partial<Pick<Bone,'common'|'syn'|'group'|'part'>>
function add(name:string,regions:Region[],level:1|2|3,say:string,desc:string,fn:string,meshes:string[],x:X={},side?:Bone['side']){
 const key=name.toLowerCase();bones.push({id:(side?side[0]+'-':'')+key.replace(/\W+/g,'-'),key,name,regions,level,say,desc,fn,meshes,side,syn:[],group:[],...x})}
/* mesh: '*' is replaced by right/left */
function pair(name:string,r:Region[],l:1|2|3,say:string,d:string,f:string,mesh:string,x:X={}){for(const s of ['Right','Left'] as const)add(name,r,l,say,d,f,[mesh.replace('*',s.toLowerCase())],x,s)}
const S:Region[]=['skull']
add('Frontal bone',S,1,'FRUN-tuhl','Forms the forehead and the roof of the eye sockets.','Protects the frontal lobes.',['frontal bone'],{common:'Forehead bone'})
pair('Parietal bone',S,1,'puh-RY-uh-tuhl','Forms most of the roof and upper sides of the cranium.','Protects the brain.','* parietal bone')
pair('Temporal bone',S,1,'TEM-puh-ruhl','Lower side of the skull around the ear.','Houses the hearing and balance organs; forms the jaw joint.','* temporal bone')
add('Occipital bone',S,1,'ok-SIP-ih-tuhl','Back and base of the skull, around the foramen magnum.','Protects the brainstem region and joins the atlas.',['occipital bone'])
add('Sphenoid bone',S,2,'SFEE-noyd','Butterfly-shaped bone across the middle of the skull base.','Holds the pituitary gland and links many skull bones.',['sphenoid bone'])
add('Ethmoid bone',S,2,'ETH-moyd','Light bone between the eye sockets, at the top of the nasal cavity.','Forms part of the nasal septum and passes smell nerves.',['ethmoid'])
pair('Nasal bone',S,2,'NAY-zuhl','Small bone forming the bridge of the nose.','Supports the nasal cartilages.','* nasal bone')
pair('Zygomatic bone',S,1,'zy-goh-MAT-ik','Prominence of the cheek, lateral to the eye socket.','Shapes the face and protects the eye.','* zygomatic bone',{common:'Cheekbone',syn:['zygoma','malar']})
pair('Maxilla',S,1,'mak-SIL-uh','Upper jaw, below the eye socket and around the nose.','Holds the upper teeth and forms part of the palate.','* maxilla',{common:'Upper jaw',syn:['maxillary']})
add('Mandible',S,1,'MAN-dih-buhl','The only movable skull bone apart from the middle ear ossicles.','Holds the lower teeth and enables chewing.',['mandible'],{common:'Lower jaw',syn:['jawbone']})
pair('Lacrimal bone',S,2,'LAK-rih-muhl','Tiny plate on the inner wall of the eye socket.','Helps form the tear duct passage.','* lacrimal bone')
add('Vomer',S,2,'VOH-mer','Thin blade in the midline of the nasal cavity.','Forms the lower back part of the nasal septum.',['vomer'])
pair('Palatine bone',S,3,'PAL-uh-tyn','L-shaped bone behind the maxilla.','Completes the back of the hard palate.','* palatine bone')
pair('Inferior nasal concha',S,3,'KONG-kuh','Curled shelf on the side wall of the nasal cavity.','Warms and humidifies inhaled air.','* inferior nasal concha',{syn:['inferior turbinate']})
const ord=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth']
const nth=(i:number)=>i+(['th','st','nd','rd'][i%10<4&&(i<11||i>13)?i%10:0])
function vert(code:string,region:string,i:number,mesh:string,desc:string,fn:string,extra:string[]=[]){
 add(`${code[0].toUpperCase()}${i} vertebra`,['spine'],i<3&&code==='c'?2:3,`${code.toUpperCase()} ${i}`,desc,fn,[mesh],{common:extra[0],syn:[code+i,`${ord[i-1]} ${region} vertebra`,`${region} vertebra ${i}`,...extra],group:[region+' vertebra','vertebra']})}
for(let i=1;i<8;i++)vert('c','cervical',i,i===1?'atlas':i===2?'axis':ord[i-1]+' cervical vertebra',i===1?'Ring-shaped first neck vertebra with no body.':i===2?'Second neck vertebra, with the upward-pointing dens.':'Small neck vertebra with openings in its transverse processes.',i===1?'Carries the skull; allows nodding.':i===2?'Pivot for turning the head.':'Supports the head and neck.',i===1?['atlas']:i===2?['axis']:[])
for(let i=1;i<13;i++)vert('t','thoracic',i,ord[i-1]+' thoracic vertebra',`Thoracic vertebra at level ${i}, joining the ${nth(i)} pair of ribs.`,'Anchors the ribs and protects the spinal cord.')
for(let i=1;i<6;i++)vert('l','lumbar',i,ord[i-1]+' lumbar vertebra',`Large-bodied lower back vertebra, ${nth(i)} of five.`,'Bears much of the upper body weight.')
add('Sacrum',['spine','pelvis'],1,'SAY-krum','Triangle of fused vertebrae between the two hip bones.','Transfers weight from the spine to the pelvis.',['sacrum'])
add('Coccyx',['spine'],1,'KOK-siks','Small fused segments below the sacrum. The source dataset has no mesh for it, so it is not shown in 3D.','Anchors pelvic floor muscles and ligaments.',[],{common:'Tailbone'})
add('Sternum',['thorax'],1,'STUR-num','Flat bone in the front midline: manubrium, body and xiphoid process.','Protects the heart and anchors ribs and clavicles.',['manubrium','body of sternum','xiphoid process'],{common:'Breastbone'})
for(let i=1;i<13;i++){const t=i<8?'True':'False',fl=i>10
 pair(`Rib ${i}`,['thorax'],3,'rib',`${fl?'Floating (and false)':t} rib. ${i<8?'Its own cartilage reaches the sternum.':fl?'Has no front attachment.':'Reaches the sternum only indirectly, via cartilage above.'}`,'Protects the chest organs and moves during breathing.',`* ${ord[i-1]} rib`,{common:fl?'Floating rib':t+' rib',syn:[`${ord[i-1]} rib`,`${nth(i)} rib`],group:['rib',t.toLowerCase()+' rib',...(fl?['floating rib']:[])]})}
const U:Region[]=['upper']
pair('Clavicle',U,1,'KLAV-ih-kuhl','S-shaped bone from the sternum to the shoulder.','Holds the arm away from the trunk.','* clavicle',{common:'Collarbone'})
pair('Scapula',U,1,'SKAP-yoo-luh','Flat triangular bone on the upper back.','Forms the shoulder socket and anchors muscles.','* scapula',{common:'Shoulder blade'})
pair('Humerus',U,1,'HYOO-mer-us','Bone of the upper arm, shoulder to elbow.','Lever for arm movement.','* humerus',{common:'Upper arm bone'})
pair('Radius',U,1,'RAY-dee-us','Forearm bone on the thumb side.','Rotates around the ulna to turn the palm.','* radius')
pair('Ulna',U,1,'UL-nuh','Forearm bone on the little finger side.','Forms the main hinge of the elbow.','* ulna')
const H:Region[]=['upper','hand'],F:Region[]=['lower','foot']
for(const [n,say,d,x] of [['Scaphoid','SKAF-oyd','Proximal row, thumb side.',{syn:['navicular of hand']}],['Lunate','LOO-nayt','Proximal row, middle, moon-shaped.',{}],['Triquetrum','try-KWEE-trum','Proximal row, little finger side.',{syn:['triquetral']}],['Pisiform','PY-sih-form','Pea-sized bone in front of the triquetrum.',{}],['Trapezium','truh-PEE-zee-um','Distal row, at the base of the thumb.',{syn:['greater multangular']}],['Trapezoid','TRAP-ih-zoyd','Distal row, at the base of the index finger.',{syn:['lesser multangular']}],['Capitate','KAP-ih-tayt','Largest carpal, centre of the wrist.',{}],['Hamate','HAY-mayt','Distal row, little finger side, with a hook.',{}]] as [string,string,string,X][])
 pair(n,H,2,say,d,'A carpal: lets the wrist move while staying stable.',n==='Triquetrum'?'* triquetral':'* '+n.toLowerCase(),{...x,group:['carpal','carpal bone']})
const P:['proximal'|'middle'|'distal',string][]=[['proximal','PROK-sih-muhl FAY-langks'],['middle','middle FAY-langks'],['distal','DIS-tuhl FAY-langks']]
ord.slice(0,5).forEach((o,i)=>{
 pair(`Metacarpal ${i+1}`,H,i?3:2,'met-uh-KAR-puhl',`Palm bone leading to digit ${i+1} (the thumb is 1).`,'Forms the palm and supports the finger.',`* ${o} metacarpal bone`,{syn:[`${o} metacarpal`,`${nth(i+1)} metacarpal`],group:['metacarpal']})
 pair(`Metatarsal ${i+1}`,F,i?3:2,'met-uh-TAR-suhl',`Long foot bone leading to toe ${i+1} (the big toe is 1).`,'Supports the arch and pushes off in walking.',`* ${o} metatarsal bone`,{syn:[`${o} metatarsal`,`${nth(i+1)} metatarsal`],group:['metatarsal']})
 for(const [p,say] of P){
  const f=['thumb','index finger','middle finger','ring finger','little finger'][i],t=['big toe','second toe','third toe','fourth toe','little toe'][i]
  for(const [d,r,dig,syn] of [[f,H,'finger',[`${p} phalanx of ${['first','second','third','fourth','fifth'][i]} finger`]],[t,F,'toe',[]]] as [string,Region[],string,string[]][]){
   if(p==='middle'&&i===0)continue
   pair(`${p[0].toUpperCase()+p.slice(1)} phalanx of ${d}`,r,3,say,`The ${p} segment of the ${d}.`,`Moves the ${dig}.`,`${p} phalanx of * ${d}`,{syn,group:['phalanx','phalanges',p+' phalanx',dig+' bone']})}}})
pair('Ilium',['pelvis'],1,'IL-ee-um','Broad upper wing of the hip bone. Borders in 3D are approximate.','Anchors gluteal muscles and joins the sacrum.','* hip bone',{part:'ilium'})
pair('Ischium',['pelvis'],2,'IS-kee-um','Lower back part of the hip bone. Borders in 3D are approximate.','Bears weight when sitting.','* hip bone',{part:'ischium'})
pair('Pubis',['pelvis'],2,'PYOO-bis','Lower front part of the hip bone. Borders in 3D are approximate.','Meets its partner at the pubic symphysis.','* hip bone',{part:'pubis',syn:['pubic bone']})
const L:Region[]=['lower']
pair('Femur',L,1,'FEE-mur','Thigh bone, the longest bone in the body.','Carries body weight between hip and knee.','* femur',{common:'Thigh bone'})
pair('Patella',L,1,'puh-TEL-uh','Sesamoid bone at the front of the knee.','Improves the leverage of the quadriceps.','* patella',{common:'Kneecap'})
pair('Tibia',L,1,'TIB-ee-uh','Larger, medial bone of the lower leg.','Bears weight from knee to ankle.','* tibia',{common:'Shinbone'})
pair('Fibula',L,1,'FIB-yoo-luh','Slender lateral bone of the lower leg.','Anchors muscles and steadies the ankle.','* fibula')
for(const [n,say,d,m,x] of [['Talus','TAY-lus','Sits on top of the foot, under the tibia.','* talus',{syn:['astragalus']}],['Calcaneus','kal-KAY-nee-us','The heel, largest tarsal.','* calcaneus',{common:'Heel bone',syn:['calcaneum']}],['Navicular','nuh-VIK-yoo-ler','Medial side, in front of the talus.','navicular bone of * foot',{}],['Cuboid','KYOO-boyd','Lateral side, in front of the calcaneus.','* cuboid bone',{}],['Medial cuneiform','KYOO-nee-ih-form','Innermost of three wedges, behind metatarsal 1.','* medial cuneiform bone',{syn:['first cuneiform'],group:['cuneiform']}],['Intermediate cuneiform','KYOO-nee-ih-form','Middle wedge, behind metatarsal 2.','* intermediate cuneiform bone',{syn:['second cuneiform','middle cuneiform'],group:['cuneiform']}],['Lateral cuneiform','KYOO-nee-ih-form','Outer wedge, behind metatarsal 3.','* lateral cuneiform bone',{syn:['third cuneiform'],group:['cuneiform']}]] as [string,string,string,string,X][])
 pair(n,F,n==='Talus'||n==='Calcaneus'?1:2,say,d,'A tarsal: transfers weight and shapes the arches.',m,{...x,group:[...(x.group??[]),'tarsal','tarsal bone']})
