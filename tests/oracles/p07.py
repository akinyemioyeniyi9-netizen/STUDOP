"""Independent candidate method witnesses, deterministic standard-library oracle."""
from fractions import Fraction as F
from statistics import mean,median,multimode
import json,random
r=random.Random(70419);cases=[]
def st(x): return str(x)
def put(t,a,w,bad):
    cases.append({"task":t,"answer":a,"witness":w,"invalidWitness":bad})
for _ in range(100):
    a,b,c=[r.randint(1,99) for i in range(3)]
    t={"methodId":"M02","expression":f"{a}-{b}","left":st(a),"right":st(b)}
    w={"operation":"compensate-subtract","adjustment":st(c),"adjustedLeft":st(a+c),"adjustedRight":st(b+c),"result":st(a-b)}
    put(t,st(a-b),w,{**w,"adjustedLeft":st(a+c+1)})
    t={"methodId":"M03","left":st(a),"right":st(b+c)}
    w={"operation":"distribute-product","parts":[st(b),st(c)],"products":[st(a*b),st(a*c)],"result":st(a*(b+c))}
    put(t,w["result"],w,{**w,"products":[st(a*b+1),st(a*c-1)]})
    d=r.randint(1,50);p,q=F(a,b),F(c,d)
    den=b*d;result=st(p+q)
    t={"methodId":"M09","operator":"+","left":[st(a),st(b)],"right":[st(c),st(d)]}
    w={"operation":"common-denominator","left":[st(a*d),st(den)],"right":[st(c*b),st(den)],"result":result}
    put(t,result,w,{**w,"left":[st(a*d+1),st(den)]})
    t={"methodId":"M17","equation":f"{a}x+{b}={a*c+b}"}
    w={"operation":"balance-subtract","operand":st(b),"result":f"{a}x={a*c}"}
    put(t,f"x={c}",w,{**w,"result":f"{a}x={a*c+b}"})
    t={"methodId":"M20","total":st(a*(b+c)),"weights":[st(b),st(c)]}
    ans=[st(a*b),st(a*c)]
    w={"operation":"ratio-share","weightTotal":st(b+c),"unitShare":st(a),"result":ans}
    put(t,ans,w,{**w,"unitShare":st(a+1)})
    t={"methodId":"M22","type":"rotate","point":[st(a),st(b)],"centre":[st(c),st(d)],"degrees":90}
    rel=[a-c,b-d];rot=[-rel[1],rel[0]];ans=[st(rot[0]+c),st(rot[1]+d)]
    w={"operation":"transform","relativePoint":list(map(st,rel)),"transformedRelative":list(map(st,rot)),"result":ans}
    put(t,ans,w,{**w,"transformedRelative":[st(rot[0]+1),st(rot[1])]})
    data=[r.randint(-10,10) for i in range(5)];modes=multimode(data)
    ans={"mean":st(mean(list(map(F,data)))),"median":st(median(data)),"range":st(max(data)-min(data)),"modes":list(map(st,sorted(modes))) if data.count(modes[0])>1 else []}
    t={"methodId":"M24","data":list(map(st,data))}
    w={"operation":"statistics","ordered":list(map(st,sorted(data))),"total":st(sum(data)),"count":st(len(data)),"result":ans}
    put(t,ans,w,{**w,"total":st(sum(data)+1)})
    t={"methodId":"M25","kind":"theoretical","equallyLikely":True,"favourable":st(a),"total":st(a+b)}
    ans={"kind":"theoretical","value":st(F(a,a+b))}
    w={"operation":"probability","kind":"theoretical","numerator":st(a),"denominator":st(a+b),"result":ans}
    put(t,ans,w,{**w,"numerator":st(a+1)})
print(json.dumps({"seed":70419,"cases":cases},separators=(",",":")))
