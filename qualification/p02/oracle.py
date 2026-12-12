import json, random
from fractions import Fraction
from decimal import Decimal, localcontext, ROUND_HALF_EVEN
from pathlib import Path
r=random.Random(7412)
cases=[]
def ser(v): return f"{v.numerator}/{v.denominator}"
for i in range(512):
    a,b,c,d=[r.randint(-10**20,10**20) for _ in range(4)]
    b=b or 1;d=d or 1
    x,y=Fraction(a,b),Fraction(c,d)
    cases.append({"args":list(map(str,[a,b,c,d])),"add":ser(x+y),"mul":ser(x*y),"divide":ser(x/y) if y else None})
for a,b,c,d in [(0,-1,0,1),(1,2,-1,2),(10**100,3,-10**100,7),(-7,-8,1,-2),(1,1,0,3)]:
    x,y=Fraction(a,b),Fraction(c,d)
    cases.append({"args":list(map(str,[a,b,c,d])),"add":ser(x+y),"mul":ser(x*y),"divide":ser(x/y) if y else None})
dec=[]
with localcontext() as ctx:
    ctx.prec=100
    for val in ["1.005","2.675","-1.005","0.000","123456789123456789.125","-2.685"]:
        dec.append({"input":val,"expected":str(Decimal(val).quantize(Decimal("0.01"),rounding=ROUND_HALF_EVEN))})
Path("evidence").mkdir(exist_ok=True)
Path("evidence/oracle.json").write_text(json.dumps({"rational":cases,"decimal":dec}))
