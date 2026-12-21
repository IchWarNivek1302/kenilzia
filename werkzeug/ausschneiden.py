# Sprite-Sheets (4x4, Grün #00FF00) freistellen und nach img/ schneiden: python3 ausschneiden.py 220 (SRC anpassen)
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage
SRC='/tmp/claude-0/-home-user/e8c5d01f-b985-509d-8aae-5ce847d9f07f/images/'
R='/home/user/bernsteinkurs/img/'
S={
 'stadt/geb':(1,['rathaus','kirche','markt','kontor','kontor_gold','schenke','bad','pfand','zunft','lager','schule','werft','brunnen','kran','leuchtturm','tor']),
 'stadt/haus':(17,['haus_fach','haus_back','haus_creme','haus_ocker','haus_blau','haus_rot','kate','patrizier','brauerei','schmiede','weberei','ziegelei','saege','raeucherei','muehle','werkstatt']),
 'stadt/bau':(16,['mauer','mauer_ecke','turm_holz','turm_stein','bauplatz','bau1','bau2','bau3','gras','pflaster','kai','wasser','baum','tanne','faesser','karren']),
 'stadt/werk':(15,['salz','bernstein','imker','gerber','kaese','seiler','boettcher','schneider','kuerschner','gold','pech','met','metzger','hering','mine','lehm']),
 'stadt/land':(14,['hof','weizen','wein','hanf','schafe','kuehe','gemuese','obst','fels','birken','teich','holz','bruecke_holz','bruecke_stein','steg','wegweiser']),
 'stadt/gasse':(13,['saecke','netze','anker','bretter','st_fisch','st_tuch','st_gemuese','bank','laterne','banner','ziehbrunnen','heuwagen','poller','ruderboot','ziegel','brennholz']),
 'stadt/winter':(12,['w_haus_fach','w_haus_back','w_haus_creme','w_haus_ocker','w_haus_blau','w_haus_rot','w_kate','w_patrizier','w_rathaus','w_kirche','w_kontor','w_schenke','w_gras','w_pflaster','w_wasser','w_tanne']),
 'karte/orte':(10,['dorf','hafen','mauerstadt','grossstadt','flussstadt','schneestadt','heimat','ruine','burg','kloster','leuchtturm','muehle','nest','turmruine','berge','waeldchen']),
 'karte/schiffe':(8,['schnigge','kogge','ewer','kaperjolle','holk','kraweel','karacke','orlog','kriegsholk','windlaeufer','pirat','sinkend','gold','eis','wrack','ruderboot']),
 'karte/meer':(9,['eisberg1','eisberg2','eisberg3','schollen','fass','kiste','mast','planken','truhe','pelz','bernstein','flasche','riff','strudel','nebel','boje']),
 'schiffe/seite':(5,['schnigge','kogge','holk','kraweel','karacke','ewer','kaperjolle','hulk','orlog','windlaeufer','kriegsholk','gold','pirat','wache','holk_kaputt','meister']),
 'schiffe/deck':(6,['deck4','deck6','deck8','deck12','deck16','deck20','deck24','deck30','w0','w1','w2','w3','w4','w5','w6','w7']),
 'schiffe/kampf':(7,['k0','k1','k2','k3','pirat','kriegsholk','brennt','sinkt','rauch','spritzer','explosion','feuer','kugel','kette','brandtopf','truemmer']),
}
MAXS=int(sys.argv[1]) if len(sys.argv)>1 else 256
def key(a):
  r,g,b=[a[...,i].astype(np.float32) for i in range(3)]
  d=g-np.maximum(r,b)
  al=np.clip(1-(d-25)/55,0,1)   # grün -> 0
  # Spill entfernen
  g2=np.where(d>0,np.maximum(r,b)+np.clip(d,0,0)*0,g)
  g2=np.minimum(g,np.maximum(r,b)*1.0+8)
  out=np.dstack([r,g2,b,al*255])
  return out
for name,(n,labels) in S.items():
  im=np.asarray(Image.open(SRC+f'{n}.jpg').convert('RGB'))
  H,W=im.shape[:2];cw,ch=W/4,H/4
  ins=8 if n==7 else 0
  k=key(im)
  if n==7:  # Gitterlinien weg
    for i in range(1,4):
      x=int(i*cw);k[:,x-6:x+6,3]=0;y=int(i*ch);k[y-6:y+6,:,3]=0
  a=k[...,3]>40
  a=ndimage.binary_opening(a,iterations=1)
  lab,nl=ndimage.label(a)
  objs=ndimage.find_objects(lab)
  sizes=ndimage.sum(a,lab,range(1,nl+1))
  cells=[[] for _ in range(16)]
  for i,sl in enumerate(objs):
    if sizes[i]<30:continue
    cy,cx=ndimage.center_of_mass(lab[sl]==i+1);cy+=sl[0].start;cx+=sl[1].start
    c=min(3,int(cy//ch))*4+min(3,int(cx//cw));cells[c].append((i+1,sl))
  os.makedirs(R+name,exist_ok=True)
  for c,lb in enumerate(labels):
    if not cells[c]:print('LEER',name,lb);continue
    m=np.isin(lab,[l for l,_ in cells[c]])
    m=ndimage.binary_dilation(m,iterations=2)
    ys,xs=np.where(m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    t=k[y0:y1,x0:x1].copy();t[...,3]*=m[y0:y1,x0:x1]
    img=Image.fromarray(np.clip(t,0,255).astype(np.uint8),'RGBA')
    s=min(1,MAXS/max(img.size))
    if s<1:img=img.resize((round(img.width*s),round(img.height*s)),Image.LANCZOS)
    img.save(R+f'{name}/{lb}.webp',quality=82,method=6)
  print(name,'ok')
