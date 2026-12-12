"""Independent standard-library oracle; no import from SME."""
import json, random
from fractions import Fraction
from decimal import Decimal, localcontext, ROUND_HALF_EVEN, ROUND_HALF_UP, ROUND_DOWN
rng=random.Random(57219)
cases=[]
def val(x):
    x=Fraction(x)
    return {"kind":"Integer","exact":True,"value":str(x.numerator)} if x.denominator==1 else {"kind":"Rational","exact":True,"numerator":str(x.numerator),"denominator":str(x.denominator)}
def expr(s,v): cases.append({"op":"evaluate","args":[s],"value":val(v)})
for _ in range(300):
    n,p=rng.randint(-10**20,10**20),rng.randint(-10**20,10**20)
    d,q=rng.randint(1,10**10),rng.randint(1,10**10)
    a,b=Fraction(n,d),Fraction(p,q)
    for o,v in [("+",a+b),("-",a-b),("*",a*b)]:
        expr(f"({n}/{d}){o}({p}/{q})",v)
    if b: expr(f"({n}/{d})/({p}/{q})",a/b)
for _ in range(120):
    n,d=rng.randint(-100,100),rng.randint(1,30)
    e=rng.randint(-8,8)
    if n==0 and e<=0: continue
    expr(f"({n}/{d})^({e})",Fraction(n,d)**e)
for _ in range(120):
    a,b,c=(rng.randint(-999,999) for _ in range(3))
    expr(f"{a}-({b})*({c})",a-b*c)
for n in [-10005,-9995,-25,-15,-5,0,5,15,25,9995,10005]+[rng.randint(-1000000,1000000) for _ in range(100)]:
    v=Decimal(n).scaleb(-3)
    for places in [-2,0,1,2,3,5]:
        for mode,policy in [("halfEven",ROUND_HALF_EVEN),("halfAwayFromZero",ROUND_HALF_UP),("towardZero",ROUND_DOWN)]:
            with localcontext() as ctx:
                ctx.prec=100
                r=v.quantize(Decimal(1).scaleb(-places),rounding=policy)
                scale=max(0,places)
                coeff=int(r.scaleb(scale))
            cases.append({"op":"round","args":[val(Fraction(v)),places,mode],"value":{"kind":"Approximation","exact":False,"rounded":{"kind":"Decimal","exact":True,"coefficient":str(coeff),"scale":scale},"places":places,"mode":mode,"changed":r!=v}})
units={"mm":(1,Fraction(1,1000)),"cm":(1,Fraction(1,100)),"m":(1,Fraction(1)),"km":(1,Fraction(1000)),"mm²":(2,Fraction(1,10**6)),"cm²":(2,Fraction(1,10**4)),"m²":(2,Fraction(1)),"km²":(2,Fraction(10**6)),"mm³":(3,Fraction(1,10**9)),"cm³":(3,Fraction(1,10**6)),"m³":(3,Fraction(1)),"km³":(3,Fraction(10**9)),"mL":(3,Fraction(1,10**6)),"L":(3,Fraction(1,1000)),"g":(4,Fraction(1,1000)),"kg":(4,Fraction(1)),"s":(5,Fraction(1)),"min":(5,Fraction(60)),"h":(5,Fraction(3600))}
def quantity(x,u): return {"kind":"Quantity","exact":True,"dimension":units[u][0],"unit":u,"value":val(x)}
for _ in range(300):
    u=rng.choice(list(units)); dim,f=units[u]
    target=rng.choice([k for k,(d,_) in units.items() if d==dim])
    x=Fraction(rng.randint(-999,999),rng.randint(1,50))
    cases.append({"op":"convertUnit","args":[quantity(x,u),target],"value":quantity(x*f/units[target][1],target)})
for _ in range(120):
    t=Fraction(rng.randint(0,10000),rng.randint(1,30))
    weights=[rng.randint(1,20) for _ in range(rng.randint(2,5))]
    cases.append({"op":"ratioShare","args":[val(t),[val(w) for w in weights]],"value":[val(t*w/sum(weights)) for w in weights]})
    p=Fraction(rng.randint(-1000,1000),rng.randint(1,30))
    cases.append({"op":"percentageOf","args":[val(p),val(t)],"value":val(p*t/100)})
for _ in range(80):
    a,b,c=[Fraction(rng.randint(1,100),rng.randint(1,20)) for _ in range(3)]
    # Different length units and independent SI calculation.
    x,y,z=quantity(a,"cm"),quantity(b,"mm"),quantity(c,"m")
    m,n,o=a/100,b/1000,c
    for shape,ds,target,expected in [
        ("rectangleArea",[x,y],"cm²",m*n*10000),("rectanglePerimeter",[x,y],"mm",2*(m+n)*1000),
        ("triangleArea",[x,y],"cm²",m*n*5000),("parallelogramArea",[x,y],"m²",m*n),
        ("trapeziumArea",[x,y,z],"cm²",(m+n)*o*5000),("cuboidVolume",[x,y,z],"cm³",m*n*o*10**6)]:
        cases.append({"op":"measure","args":[shape,ds,target],"value":quantity(expected,target)})
# Independent remainder, exact-root and comparison checks.
from math import isqrt
for _ in range(200):
    a,b=rng.randrange(10**50),rng.randrange(1,10**20)
    q,r=divmod(a,b)
    cases.append({"op":"divideWithRemainder","args":[val(a),val(b)],"value":{"quotient":val(q),"remainder":val(r)}})
    x,y=Fraction(rng.randint(-10**12,10**12),rng.randint(1,1000)),Fraction(rng.randint(-10**12,10**12),rng.randint(1,1000))
    cases.append({"op":"compare","args":[val(x),val(y)],"value":{"order":(x>y)-(x<y),"mode":"exact"}})
    s=Fraction(rng.randrange(10**25),rng.randrange(1,10**10))
    sq=s*s
    root=Fraction(isqrt(sq.numerator),isqrt(sq.denominator))
    cases.append({"op":"principalRoot","args":[val(sq)],"value":val(root)})
# Independent sieve; factor product and primality of the input verified by a
# different approach from the engine's incremental trial division.
sieve=bytearray(b"\x01")*10001
sieve[0:2]=b"\x00\x00"
for p in range(2,isqrt(10000)+1):
    if sieve[p]: sieve[p*p::p]=b"\x00"*(((10000-p*p)//p)+1)
primes=[p for p in range(2,10001) if sieve[p]]
for n in [1,2,4,97,99991,100000000]+[rng.randint(1,100000000) for _ in range(194)]:
    k=n; factors=[]
    for p in primes:
        if p*p>k: break
        while k%p==0: factors.append(str(p)); k//=p
    if k>1: factors.append(str(k))
    cases.append({"op":"factorise","args":[val(n)],"value":{"factors":factors,"isPrime":n>1 and factors==[str(n)]}})
print(json.dumps({"seed":57219,"cases":cases},ensure_ascii=True,separators=(",",":")))
