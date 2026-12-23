# Segelmasken direkt aus dem 3D-Modell: python3 werkzeug/schiffe3d/maske.py <name> …
# Schreibt je Drehbogen bildbogen/neu/schiff-<name>-<bogen>-maske.png (weiß = Segeltuch). schiffe_drehen.py nimmt sie,
# sobald sie da sind, sonst wird das Tuch nach der Farbe gesucht. Das Modell muss das Tuch mit grid(sail,…) bauen.
import os,re,subprocess,sys,tempfile
os.environ.setdefault("OPENBLAS_NUM_THREADS","1")
import numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
HIER=os.path.dirname(os.path.abspath(__file__));NEU=os.path.join(HIER,"../bildbogen/neu/")
def modell(n,so):
  s=open(f"{HIER}/{n}.py",encoding="utf8").read()
  s,k=re.subn(r"\bgrid\(((?:sail|segel)\w*),",r"gridtuch(\1,",s);assert k,"kein grid(sail,…) im Modell"
  s=s.replace("T=[];U=[];B=[]","T=[];U=[];B=[];TUCH=[]\ndef gridtuch(f,n,m):\n a=len(T);grid(f,n,m);TUCH.append((a,len(T)))",1).replace("./raster.so",so)
  sys.argv=[n,f"{NEU}schiff-{n}-0.png"];g={"__name__":"modell"};exec(compile(s,n,"exec"),g)
  B=np.zeros(len(g["B"]))
  for a,b in g["TUCH"]:B[a:b]=50
  g["B"]=B;g["tex"]=np.full_like(g["tex"],255);return g
def bogen(a):
  n,so,name,start,step=a;g=modell(n,so);w=Image.new("L",(2304,2304))
  for i in range(9):w.paste(g["render"](start+i*step,768).split()[0],(768*(i%3),768*(i//3)))
  w.save(f"{NEU}schiff-{n}-{name}-maske.png",optimize=True);return n,name
if __name__=="__main__":
  L=sys.argv[1:]
  with tempfile.TemporaryDirectory() as t:
    so=t+"/raster.so";subprocess.run(["g++","-shared","-fPIC","-O3",f"{HIER}/raster.cpp","-o",so],check=True)
    with ProcessPoolExecutor(4) as ex:
      for r in ex.map(bogen,[(n,so,*b) for n in L for b in (("1",0,5),("2",45,5),("h1",-5,-5),("h2",-50,-5))]):print(*r)
