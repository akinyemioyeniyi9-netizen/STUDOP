"""Independent SVE candidate reference oracle; standard library only."""
import json,random
from fractions import Fraction
r=random.Random(90917);cases=[]
def put(id,params,expect):cases.append({"id":id,"params":params,"expect":expect})
for _ in range(100):
    d1,d2=r.randint(1,6),r.randint(1,6);n1,n2=r.randint(0,d1),r.randint(0,d2)
    put("fraction",dict(n1=n1,d1=d1,n2=n2,d2=d2),{"sum":str(Fraction(n1,d1)+Fraction(n2,d2))})
    a,b,c=r.randint(1,8),r.randint(-12,12),r.randint(-24,36)
    put("balance",dict(a=a,b=b,c=c),{"solution":str(Fraction(c-b,a)),"left":str(c),"right":str(c)})
    w,h,d=r.randint(1,8),r.randint(1,8),r.randint(1,8)
    put("area",dict(width=w,height=h),{"area":str(w*h),"perimeter":str(2*(w+h))})
    put("cuboid",dict(width=w,height=h,depth=d),{"volume":str(w*h*d),"surfaceArea":str(2*(w*h+w*d+h*d))})
    x,y,cx,cy,turn=r.randint(-5,5),r.randint(-5,5),r.randint(-3,3),r.randint(-3,3),r.randint(0,3)
    u,v=x-cx,y-cy
    A=((u,v),(-v,u),(-u,-v),(v,-u))[turn]
    put("transform",dict(x=x,y=y,cx=cx,cy=cy,turn=turn),{"transformed":[str(A[0]+cx),str(A[1]+cy)]})
print(json.dumps({"seed":90917,"cases":cases},separators=(",",":")))
