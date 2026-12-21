import json,sys
from shapely.geometry import shape,box,LineString,Point,MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
KX,KY,LO0,LA0=68,128,-4.5,66.2
P=lambda lo,la:((lo-LO0)*KX,(LA0-la)*KY)
def tf(g): return affinity.affine_transform(g,[KX,0,0,-KY,-LO0*KX,LA0*KY])
clip=box(-9,47,40,70)
land=unary_union([shape(f['geometry']).intersection(clip) for f in json.load(open('ne/land.geojson'))['features'] if shape(f['geometry']).intersects(clip)])
lakes=unary_union([shape(f['geometry']) for f in json.load(open('ne/lakes.geojson'))['features'] if shape(f['geometry']).intersects(clip) and shape(f['geometry']).area>0.1])
L=tf(land.difference(lakes))
r=7
L=L.buffer(r,join_style=1).buffer(-2*r,join_style=1).buffer(r,join_style=1)
# Dänische Inseln kleiner
dk=box(*P(10.6,56.2),*P(12.6,54.55)); dk=box(min(dk.bounds[0],dk.bounds[2]),dk.bounds[1],dk.bounds[2],dk.bounds[3])
parts=list(L.geoms)
out=[]
for p in parts:
    c=p.centroid
    if dk.contains(c) and p.area>2000: p=p.buffer(-9,join_style=1)
    out.append(p)
L=unary_union(out)
def ch(pts,w): return LineString([P(*p) for p in pts]).buffer(w)
CH=[
 ([(11.9,56.7),(12.55,56.15),(12.7,55.75),(12.85,55.35),(13.0,55.0)],26), # Sund
 ([(10.8,56.3),(10.95,55.9),(11.0,55.5),(10.95,55.1),(11.2,54.6)],24),   # Belt
 ([(11.0,54.6),(11.6,54.45),(12.3,54.5),(12.6,54.75)],22),                 # unter Seeland durch
 ([(10.55,58.9),(10.6,59.5),(10.72,59.85)],18),                            # Oslofjord
 ([(11.1,54.35),(10.85,54.0),(10.72,53.9)],19),                            # Lübecker Bucht
 ([(19.1,59.6),(19.25,60.15),(18.9,60.7)],24),                             # Ålandsee
 ([(18.1,59.33),(18.9,59.5)],14),                                          # Holmstock
 ([(21.6,57.5),(22.3,57.72),(23.0,57.6)],15),                              # Irbe
 ([(3.6,51.98),(4.4,51.9),(5.0,51.85),(5.9,51.85),(6.5,51.7),(6.7,51.4),(6.8,51.15),(6.96,50.94),(7.0,50.8)],25), # Rhein
 ([(8.5,53.95),(9.1,53.85),(9.5,53.65),(9.99,53.55)],25), # Elbe
 ([(8.45,53.75),(8.5,53.45),(8.65,53.2),(8.8,53.08)],25), # Weser
 ([(1.4,51.47),(0.6,51.47),(0.2,51.47),(-0.1,51.5)],25), # Themse
 ([(28.8,60.0),(29.6,59.95),(30.3,59.93),(30.8,59.88),(31.05,59.98),(31.2,60.15)],25), # Newa
 ([(32.3,60.35),(32.3,60.12),(32.3,59.85),(32.0,59.45),(31.7,59.05),(31.3,58.55),(31.25,58.4)],25), # Wolchow
 ([(-3.0,56.05),(-3.2,55.98)],10),                                         # Forth
]
for pts,w in CH: L=L.difference(ch(pts,w))
L=L.simplify(4)
polys=[p for p in (L.geoms if isinstance(L,MultiPolygon) else [L]) if p.area>500]
S=[[[round(x),round(y)] for x,y in list(p.exterior.coords)[:-1]] for p in polys]
H=[[[round(x),round(y)] for x,y in list(h.coords)[:-1]] for p in polys for h in p.interiors if h.envelope.area>800]
print(len(S),sum(map(len,S)),'holes',len(H),sum(map(len,H)),file=sys.stderr)
json.dump({'land':S,'lakes':H},open('shapes2.json','w'),separators=(',',':'))
