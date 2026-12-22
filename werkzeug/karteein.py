# Fertige Kacheln aus kartenstil.py einbauen: python3 karteein.py ORDNER STIL
# ORDNER/*/STIL_X_Y.webp -> img/karte/k/X_Y.webp, dazu die Übersicht img/map.webp (0,75 px je Weltpixel, 2560 x 3020)
import sys,os,glob,re,shutil
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');o=Image.new('RGB',(1920,2304));n=0
for f in glob.glob(f'{sys.argv[1]}/*/{sys.argv[2]}_*_*.webp'):
  x,y=map(int,re.search(r'_(\d+)_(\d+)\.webp$',f).groups());shutil.copy(f,f'{R}/img/karte/k/{x}_{y}.webp');o.paste(Image.open(f).convert('RGB').resize((192,192),Image.LANCZOS),(x*192,y*192));n+=1
assert n==120,n
o.crop((0,0,1920,2265)).save(f'{R}/img/map.webp',quality=82,method=6)
