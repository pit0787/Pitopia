import re,os,base64,gzip,json,sys
S='/tmp/efk/lin/Effekseer1.80.8Linux/Sample/';W='/tmp/efk/web/'
C={'aura':S+'00_Version16/Aura01.efkefc','schild1':S+'00_Version16/Barrior01.efkefc','schild2':S+'00_Version16/Barrior02.efkefc','schild3':S+'00_Version16/Barrior03.efkefc','tornado':S+'00_Version16/ForceFieldTornado.efkefc','pudding':S+'00_Version16/ProceduralPudding.efkefc','licht':S+'02_Tktk03/Light.efkefc','treffer':S+'02_Tktk03/ToonHit.efkefc','wasser':S+'02_Tktk03/ToonWater.efkefc','wucht':S+'03_Hanmado01/Effect/hit_hanmado_0409.efkefc'}
for n in ['Laser01','Laser02','Laser03','Simple_Ring_Shape1','Simple_Ring_Shape2','Simple_Track1','Simple_Turbulence_Fireworks','Simple_Turbulence_Particles','Simple_Ribbon_Sword']:C[n]=S+'00_Basic/'+n+'.efkefc'
only=sys.argv[2:] 
b=lambda d:base64.b64encode(d).decode()
F={};R={}
def klein(q):  # große Bilder fürs Handy auf 256 px verkleinern
    d=open(q,'rb').read()
    if q.endswith('.png'):
        from PIL import Image;import io
        i=Image.open(io.BytesIO(d))
        if max(i.size)>256:
            i=i.convert('RGBA');i.thumbnail((256,256),Image.LANCZOS);o=io.BytesIO();i.save(o,'PNG');d=o.getvalue()
    return d
for k,p in C.items():
    if only and k not in only: continue
    d=open(p,'rb').read();F[k]=b(d);base=os.path.dirname(p)
    for off in (0,1):
        t=d[off:].decode('utf-16-le','ignore')
        for m in re.findall(r'[\w ./\\-]+\.(?:png|efkmodel|efkmat|efkcurve)',t):
            for i in range(len(m)):
                q=os.path.normpath(os.path.join(base,m[i:].replace('\\','/')))
                if os.path.isfile(q): 
                    R.setdefault(m[i:].replace('\\','/').split('/')[-1],b(klein(q)));break
            else:print('fehlt',k,m)
w=gzip.compress(open(W+'effekseer.wasm','rb').read(),9)
out="// Effekseer 1.80.8 (MIT) und Beispiel-Effekte aus dem Effekseer-Paket (CC0), als Text verpackt. Erzeugt mit werkzeug/pack.py\nexport const WASM = '%s';\nexport const EFFEKTE = %s;\nexport const DATEIEN = %s;\n"%(b(w),json.dumps(F,indent=0),json.dumps(R,indent=0))
open(sys.argv[1],'w').write(out);print(len(out),{k:len(v) for k,v in F.items()},{k:len(v) for k,v in R.items()})
