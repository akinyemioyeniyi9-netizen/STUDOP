"""Independent generated-question oracle; no eval of arbitrary text or production imports."""
import sys,json,re
from fractions import Fraction as F
from statistics import mean,median,multimode
from math import gcd
def s(x):return str(x)
def frac(x):return F(x[0],x[1]) if all(isinstance(v,int) for v in x) else F(int(x[0]),int(x[1]))
def expr(t):
    # fixed generated forms only
    m=t["methodId"]
    if m=="M01":return s(F(t["value"])*10**int(t["power"]))
    if m=="M02":return s(int(t["left"])-int(t["right"]))
    if m=="M03":return s(int(t["left"])*int(t["right"]))
    if m=="M04":
        q,r=divmod(int(t["dividend"]),int(t["divisor"]))
        return {"quotient":s(q),"remainder":s(r)}
    if m=="M05":return s(int(t["left"])-int(t["right"]))
    if m=="M06":
        n=int(t["value"]);f=[];p=2
        while p*p<=n:
            while n%p==0:f.append(s(p));n//=p
            p+=1
        if n>1:f.append(s(n))
        return {"factors":f,"isPrime":len(f)==1}
    if m=="M07":
        a,b,c=map(int,re.fullmatch(r"(\d+)/(\d+)\*(\d+)",t["expression"]).groups())
        return s(F(a,b)*c)
    if m=="M08":return s(frac(t["fraction"]))
    if m=="M09":return s(frac(t["left"])+frac(t["right"]))
    if m=="M10":return s(frac(t["left"])*frac(t["right"]))
    if m=="M11":return s(frac(t["left"])/frac(t["right"]))
    if m=="M12":return s(F(t["decimal"]))
    if m=="M13":return (F(t["left"])>F(t["right"]))-(F(t["left"])<F(t["right"]))
    if m=="M14":
        a,b=map(int,re.fullmatch(r"(\d+)x\+(\d+)",t["expression"]).groups());return s(a*int(t["x"])+b)
    if m=="M15":
        a,b,c=map(int,re.fullmatch(r"(\d+)x\+(\d+)x-(\d+)",t["expression"]).groups());return f"{a+b}x-{c}"
    if m=="M16":
        a,b=map(int,re.fullmatch(r"(\d+)\(x\+(\d+)\)",t["expression"]).groups());return f"{a}x+{a*b}"
    if m=="M17":
        a,b,c=map(int,re.fullmatch(r"(\d+)x\+(\d+)=(-?\d+)",t["equation"]).groups());return "x="+s(F(c-b,a))
    if m=="M18":return t["point"]
    if m=="M19":
        a,b=[F(v["value"]) for v in t["dimensions"]];return {"value":s(a*b),"unit":"cm²"}
    if m=="M20":
        a,b=map(F,t["weights"]);total=F(t["total"]);return [s(total*a/(a+b)),s(total*b/(a+b))]
    if m=="M21":return s(F(t["percent"])*F(t["whole"])/100)
    if m=="M22":
        a,b=map(F,t["point"]);c,d=map(F,t["centre"]);return [s(c-(b-d)),s(d+(a-c))]
    if m=="M23":
        a,b,c=[F(v["value"]) for v in t["dimensions"]];return {"value":s(a*b*c),"unit":"cm³"}
    if m=="M24":
        a=list(map(F,t["data"]));modes=multimode(a);return {"mean":s(mean(a)),"median":s(median(a)),"modes":[s(x) for x in sorted(modes)] if a.count(modes[0])>1 else [],"range":s(max(a)-min(a))}
    if m=="M25":
        assert t["equallyLikely"] is True
        return {"kind":"theoretical","value":s(F(t["favourable"])/F(t["total"]))}
    raise ValueError(m)
items=json.load(sys.stdin)
for i,q in enumerate(items):
    try: assert expr(q["task"])==q["answer"], (i,expr(q["task"]),q["answer"])
    except Exception as e: raise AssertionError(f"Independent oracle case {i}: {e}") from e
print(json.dumps({"cases":len(items),"status":"PASS","oracle":"Python Fraction, integer operations, statistics and independent fixed grammar algebra"}))
