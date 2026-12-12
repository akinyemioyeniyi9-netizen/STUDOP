export function rational(n,d=1n){
  if(typeof n!=='bigint'||typeof d!=='bigint'||d===0n)throw new RangeError('Invalid rational');
  if(d<0n){n=-n;d=-d;}
  let a=n<0n?-n:n,b=d;
  while(b){[a,b]=[b,a%b];}
  return [n/a,d/a];
}
export function add([a,b],[c,d]){return rational(a*d+c*b,b*d);}
export function mul([a,b],[c,d]){return rational(a*c,b*d);}
export function divide([a,b],[c,d]){return rational(a*d,b*c);}
export const serialise=r=>r.map(String).join('/');
export function linear(a,b,c){if([a,b,c].some(x=>typeof x!=='bigint'))throw new TypeError('Integer coefficients only');return a===0n?{kind:b===c?'all':'none'}:{kind:'single',value:serialise(rational(c-b,a))};}
export function cancellationDomain(x){return x===0n?'undefined':'1';}
