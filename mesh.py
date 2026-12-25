import trimesh,fast_simplification as fs,numpy as np,json,base64,gzip,re,os
D='/home/claude/bp/assets/BodyParts3D_data/'
names={l.split('\t')[0]:l.strip().split('\t')[1] for l in open(D+'parts_list_e.txt')}
ids='52735 52734 52736 52740 9710 52748 52738 52739 52788 52789 52892 52893 53645 53646 53647 53648 53649 53650 53655 53656 54737 54738 12519 12520 12521 12522 12523 12524 12525 13072 13073 13074 13075 13076 16202 7486 7487 7488 13322 13323 13395 13396 16586 16587 23130 23131 23464 23465 23467 23468 23725 24445 65470 66791 71908 71915 71916'.split()
ids+=[str(i) for i in list(range(24435,24445))+list(range(24446,24476))+[24477,24478,24480,24481,24482,24483,24486,24487,24497,24498,24500,24501]+list(range(24507,24517))+list(range(24521,24527))+[24528,24529]+list(range(32634,32648))+list(range(32650,32660))+[43253,43254,230986,230988]+list(range(23938,23945,2))+list(range(23951,23960,2))]
ids+='9165 9187 9209 9248 9922 9945 9968 9991 10014 10037 10059 10081 7857 7882 7909 7957 7987 8012 8039 8066 8093 8148 8175 8202 8229 8256 8283 8310 8364 8391 8445 8472 8531 8532 8533 8534'.split()
out=[];B=b''
for i in dict.fromkeys(ids):
    f=D+'stl/FMA%s.stl'%i
    if not os.path.exists(f): print('missing',i);continue
    m=trimesh.load(f);m.merge_vertices()
    t=int(min(len(m.faces),max(260,min(8000,m.area**.5*16))))
    v,fc=(m.vertices,m.faces)
    if t<len(fc): v,fc=fs.simplify(np.float32(v),np.int32(fc),target_reduction=1-t/len(fc))
    q=np.round(np.array(v)*10).astype('<i2');assert len(v)<65536
    out.append([names['FMA'+i],len(v),len(fc)]);B+=q.tobytes()+np.array(fc,'<u2').tobytes()
json.dump({'parts':out,'data':base64.b64encode(gzip.compress(B,9)).decode()},open('src/mesh.json','w'))
print(len(out),sum(o[2] for o in out),os.path.getsize('src/mesh.json'))
for o in out: print(o[0],end='|')
