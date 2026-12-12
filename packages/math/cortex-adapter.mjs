// Inject the qualified CortexJS instance; no canonical simplification before authority checks.
import {fromMathJSON,parseSymbolic,equivalent,equivalentEquations,SYMBOLIC_LIMITS} from './symbolic.mjs';
export function fromCortexText(engine,input){
 const authoritative=parseSymbolic(input);if(authoritative.status!=='valid')return authoritative;
 if(!engine||typeof engine.parse!=='function')return {status:'invalid',code:'INVALID_ADAPTER'};
 // Strictly limited text already validated. Explicit multiplication and parentheses
 // are serialized from the trusted AST, not from executable source.
 function latex(v){if(typeof v==='string'||typeof v==='number')return String(v);const [op,a,b]=v;
 switch(op){case 'Negate':return '-\\left('+latex(a)+'\\right)';case 'Add':return '\\left('+latex(a)+'+'+latex(b)+'\\right)';case 'Subtract':return '\\left('+latex(a)+'-'+latex(b)+'\\right)';case 'Multiply':return '\\left('+latex(a)+'\\cdot '+latex(b)+'\\right)';case 'Divide':return '\\frac{'+latex(a)+'}{'+latex(b)+'}';case 'Power':return '\\left('+latex(a)+'\\right)^{'+latex(b)+'}';case 'Equal':return latex(a)+'='+latex(b);default:throw Error('unexpected internal operator');}}
 const source=latex(authoritative.value.ast);if(source.length>SYMBOLIC_LIMITS.length*8)return {status:'unsupported',code:'ADAPTER_LIMIT'};
 let raw;try{raw=engine.parse(source,{form:'raw'}).json;}catch{return {status:'unsupported',code:'CORTEX_PARSE_FAILURE'};}
 // Delimiters are grouping only. No arbitrary function evaluation.
 function unwrap(v,depth=0){if(depth>SYMBOLIC_LIMITS.depth)throw Error('depth');if(!Array.isArray(v))return v;if(v[0]==='Delimiter'&&v.length===2)return unwrap(v[1],depth+1);return [v[0],...v.slice(1).map(x=>unwrap(x,depth+1))];}
 let parsed;try{parsed=fromMathJSON(unwrap(raw));}catch{return {status:'unsupported',code:'CORTEX_AST_LIMIT'};}
 if(parsed.status!=='valid')return parsed;
 const eq=Array.isArray(authoritative.value.ast)&&authoritative.value.ast[0]==='Equal';
 const check=(eq?equivalentEquations:equivalent)(authoritative.value,parsed.value);
 if(check.status!=='valid'||!check.value.equivalent)return {status:'unsupported',code:'ADAPTER_SEMANTIC_MISMATCH'};
 // Original AST retains domain and notation provenance, even if candidate simplifies.
 return {status:'valid',value:authoritative.value};
}
