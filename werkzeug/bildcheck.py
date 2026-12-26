# Prüft die Bildaufträge aus bildauftraege.md: python3 werkzeug/bildcheck.py [Nummer]
# Sagt je Auftrag, ob die Dateien da und brauchbar sind, und welcher als Nächstes dran ist. Braucht nur numpy und Pillow.
import sys,os,json,struct
import numpy as np
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'bildbogen','neu')
# bogen: Spalten x Reihen auf Magenta. szenen: volle Bilder, dazwischen Linien in Magenta. bild: nur da und groß genug. glb: Teile und höchstens so viele Dreiecke je Teil
A=[('Karte: Städte 1 bis 12',{'karte-staedte-1.png':('bogen',4,3)}),
 ('Karte: Städte 13 bis 24',{'karte-staedte-2.png':('bogen',4,3)}),
 ('Sechs fehlende Häuser',{'haeuser-neu.png':('bogen',3,2)}),
 ('Kleine Inseln, Sommer und Winter',{'inseln.png':('bogen',3,2),'inseln-winter.png':('bogen',3,2)}),
 ('Übersee 1',{'uebersee-1.png':('szenen',2,2)}),
 ('Übersee 2',{'uebersee-2.png':('szenen',2,2)}),
 ('Übersee 3',{'uebersee-3.png':('szenen',2,2)}),
 ('Ereignisbilder',{'ereignisse-1.png':('szenen',2,2),'ereignisse-2.png':('szenen',2,2)}),
 ('Raritäten 1',{'raritaeten-1.png':('bogen',6,4)}),
 ('Raritäten 2',{'raritaeten-2.png':('bogen',6,4)}),
 ('Fischerei, Wasser vorn und hinten',{'fischerei-haus.png':('bogen',3,1),'fischerei-haus-land.png':('bogen',3,1)}),
 ('Zwölf Bittsteller',{'bittsteller.png':('bogen',4,3)}),
 ('3D: Mannschaft',{'mannschaft.glb':('glb','matrose_steht matrose_ausguck matrose_tau steuermann kapitaen schuetze enterer ruderer',900),'mannschaft.png':('bild',)}),
 ('3D: Boote',{'boote.glb':('glb','ruderboot fischerboot prahm floss',3000),'boote.png':('bild',)}),
 ('3D: Treibgut',{'treibgut.glb':('glb','fass kiste planken mast beiboot ballen',800),'treibgut.png':('bild',)})]
def magenta(f):
  a=np.asarray(Image.open(f).convert('RGB')).astype(np.int16);r,g,b=a[...,0],a[...,1],a[...,2];return (np.minimum(r,b)-g>90)&(np.minimum(r,b)>140)
def linien(voll,n,frei,name):# zwischen zwei Feldern muss es eine leere Linie geben, höchstens ein Siebtel Feldbreite neben der Mitte
  L=len(voll);q=[0];M=[]
  for k in range(1,n):
    m=L*k//n;w=max(4,L//n//7);s=voll[m-w:m+w];i=int(s.argmin());q.append(m-w+i)
    if s[i]>frei:M.append(f'{name} {k} und {k+1} sind nicht sauber getrennt')
  return q+[L],M
def bogen(f,sp,re,szene):
  hg=magenta(f);voll=~hg;H,W=hg.shape;M=[]
  if min(H,W)<(440 if re==1 else 900):M.append(f'nur {W} x {H} Pixel, größer liefern')
  if not szene:
    rand=np.concatenate([voll[:3].ravel(),voll[-3:].ravel(),voll[:,:3].ravel(),voll[:,-3:].ravel()]).mean()
    if rand>.5:return M+['Hintergrund ist nicht Magenta (#FF00FF)']
    if rand>.02:M.append('am Bildrand ist etwas abgeschnitten')
  frei=.12 if szene else .012;xs,m1=linien(voll.mean(0),sp,frei,'Spalte');ys,m2=linien(voll.mean(1),re,frei,'Reihe');M+=m1+m2
  for i in range(re):
    for j in range(sp):
      z=voll[ys[i]:ys[i+1],xs[j]:xs[j+1]].mean()
      if z<(.8 if szene else .03):M.append(f'Feld {i*sp+j+1} ist {"nicht ausgefüllt" if szene else "leer"}')
  return M
def glb(f,teile,hoechst):
  d=open(f,'rb').read()
  if d[:4]!=b'glTF' or struct.unpack('<I',d[4:8])[0]!=2:return['kein GLB der Version 2']
  n=struct.unpack('<I',d[12:16])[0];J=json.loads(d[20:20+n]);M=[];da={k.get('name'):k for k in J.get('nodes',[]) if 'mesh' in k};acc=J.get('accessors',[])
  if J.get('extensionsRequired'):M.append('Erweiterungen weglassen: '+', '.join(J['extensionsRequired']))
  if J.get('skins') or J.get('animations'):M.append('ohne Skelett und ohne Bewegung liefern')
  if not J.get('images') or any('bufferView' not in b for b in J['images']):M.append('Textur fehlt oder steckt nicht in der Datei')
  for t in teile.split():
    if t not in da:M.append(f'Teil „{t}“ fehlt');continue
    z=0
    for p in J['meshes'][da[t]['mesh']]['primitives']:
      if not {'POSITION','NORMAL','TEXCOORD_0'}<=set(p['attributes']):M.append(f'{t}: POSITION, NORMAL und TEXCOORD_0 müssen drin sein')
      z+=acc[p['indices'] if 'indices' in p else p['attributes']['POSITION']]['count']//3
    if z>hoechst:M.append(f'{t}: {z} Dreiecke, höchstens {hoechst}')
  return M
def pruefe(f,art,*w):
  p=os.path.join(D,f)
  if not os.path.exists(p):return None
  try:
    if art=='glb':return glb(p,*w)
    if art!='bild':return bogen(p,*w,art=='szenen')
    return[] if min(Image.open(p).size)>=600 else['zu klein']
  except Exception as e:return[f'nicht lesbar ({e})']
nur=int(sys.argv[1]) if len(sys.argv)>1 else 0;offen=[]
for n,(titel,F) in enumerate(A,1):
  E={f:pruefe(f,*a) for f,a in F.items()}
  if any(e is None for e in E.values()):offen.append(n)
  if nur and n!=nur:continue
  for f,e in E.items():print(f'{n:2} {titel}: {f} '+('fehlt' if e is None else 'ok' if not e else 'PRÜFEN: '+'; '.join(e)))
print(f'Weiter mit Auftrag {offen[0]}, offen sind {len(offen)} von {len(A)}.' if offen else f'Alle {len(A)} Aufträge sind da.')
