# Schreibt Größe, Fußpunkt und Uferlinie aller Bilder aus umriss.json in die Zeile "const SPBILD=" von js/schauplatz.js: python3 umriss.py (nach berg.py und eis.py)
import json, os, re
D=os.path.dirname(os.path.abspath(__file__));M=json.load(open(D+"/umriss.json"));P=D+"/../../js/schauplatz.js"
z=lambda v:("%g"%round(v,3)).replace("0.",".",1) if abs(v)<1 else "%g"%round(v,1)
T=",".join(f'{n}:{{w:{z(q["w"])},h:{z(q["h"])},fx:{z(q["fx"])},fy:{z(q["fy"])},sh:[{",".join(str(round(v)) for v in q["sh"])}]}}' for n,q in sorted(M.items()) if not n.endswith("_w"))
s=open(P,encoding="utf8").read();s,n=re.subn(r"(?m)^const SPBILD=\{.*\};$",lambda m:"const SPBILD={"+T+"};",s);assert n==1,"Zeile SPBILD fehlt";open(P,"w",encoding="utf8").write(s);print(len(T),"Zeichen")
