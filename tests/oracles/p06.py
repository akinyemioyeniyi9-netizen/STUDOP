"""Independent SymPy real-domain oracle. Only trusted generated ASTs, no user parsing."""
import json, random
import sympy as sp
rng=random.Random(60317)
x=sp.Symbol("x", real=True)
cases=[]
def num(v):
    v=sp.Rational(v)
    return {"kind":"Integer","exact":True,"value":str(v.p)} if v.q==1 else {"kind":"Rational","exact":True,"numerator":str(v.p),"denominator":str(v.q)}
def expr(ast):
    if ast=="x": return x
    if not isinstance(ast,list): return sp.Rational(ast)
    op,*a=ast
    v=[expr(z) for z in a]
    if op=="Add": return sp.Add(*v)
    if op=="Subtract": return v[0]-v[1]
    if op=="Multiply": return sp.Mul(*v)
    if op=="Divide": return v[0]/v[1]
    if op=="Power": return v[0]**v[1]
    raise ValueError(op)
def eq(a,b,ea=(),eb=(),declared=()):
    # Exclusions independently derived from the generated original denominator factors.
    da=set(ea)|set(declared); db=set(eb)|set(declared)
    identity=bool(sp.cancel(expr(a)-expr(b))==0)
    domain={"kind":"real","variable":"x","excluded":[str(i) for i in declared]}
    cases.append({"op":"equivalent","args":[a,b,domain],"value":{"equivalent":identity and da==db,"sameDomain":da==db,"identity":identity,"proof":"exact-polynomial-cross-product","leftExcluded":[num(i) for i in sorted(da)],"rightExcluded":[num(i) for i in sorted(db)]}})
def solve(a,b,exclusions=()):
    domain=sp.S.Reals-sp.FiniteSet(*exclusions)
    roots=sp.solveset(expr(a)-expr(b),x,domain=domain)
    if roots==domain: expected={"kind":"allExcept","excluded":[num(i) for i in sorted(set(exclusions))]}
    elif roots==sp.S.EmptySet or isinstance(roots,sp.FiniteSet): expected={"kind":"finite","roots":[num(i) for i in sorted(roots)]}
    else: raise ValueError(str(roots))
    cases.append({"op":"solveEquation","args":[["Equal",a,b],{"kind":"real","variable":"x","excluded":[str(i) for i in exclusions]}],"value":expected})
for _ in range(200):
    a,b,c=[rng.randint(-20,20) for i in range(3)]
    if a==0:a=1
    original=["Multiply",a,["Add",["Multiply",b,"x"],c]]
    expanded=["Add",["Multiply",a*b,"x"],a*c]
    eq(original,expanded);eq(original,["Add",expanded,1])
    q=rng.randint(-15,15)
    cases.append({"op":"substitute","args":[original,num(q)],"value":num(expr(original).subs(x,q))})
    solve(["Add",["Multiply",a,"x"],b],c)
    r,t=rng.randint(-15,15),rng.randint(-15,15)
    solve(["Multiply",["Subtract","x",r],["Subtract","x",t]],0)
    solve(["Multiply",["Subtract","x",r],["Subtract","x",t]],0,[r])
for _ in range(100):
    r=rng.randint(-30,30);d=["Subtract","x",r]
    eq(["Divide",d,d],1,[r],[]);eq(["Divide",d,d],1,[r],[],[r])
    eq(["Multiply",0,["Divide",1,d]],0,[r],[])
    eq(["Divide",["Multiply",d,["Add","x",2]],d],["Add","x",2],[r],[])
# Additional independently evaluated rational coefficients, fractional roots and
# nontrivial rational-function equivalence with explicit domain restrictions.
for _ in range(100):
    a,b,c=[rng.randint(1,15) for i in range(3)]
    r=sp.Rational(b,a)
    q=sp.Rational(c,b)
    d=["Subtract",["Multiply",a,"x"],b]
    numerator=["Add","x",c]
    original=["Divide",numerator,d]
    scaled=["Divide",["Multiply",c,numerator],["Multiply",c,d]]
    eq(original,scaled,[r],[r])
    eq(original,["Divide",["Add",numerator,1],d],[r],[r])
    eq(["Power",d,-1],["Divide",1,d],[r],[r])
    # Rational roots from independently solved linear and quadratic equations.
    solve(["Multiply",a,"x"],b)
    solve(["Multiply",d,["Subtract",["Multiply",b,"x"],c]],0,[r])
    z=r+q
    cases.append({"op":"substitute","args":[original,num(z)],"value":num(expr(original).subs(x,z))})
print(json.dumps({"sympy":sp.__version__,"seed":60317,"cases":cases},separators=(",",":")))
