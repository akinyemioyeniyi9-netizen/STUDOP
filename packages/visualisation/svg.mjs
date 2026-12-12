// Semantic SVG renderer: immutable exact-derived geometry only.
const NS='http://www.w3.org/2000/svg';
const el=(name,attrs={},text)=>{const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=String(text);return e;};
const line=(x1,y1,x2,y2,cls='grid')=>el('line',{x1,y1,x2,y2,class:cls});
const rect=(x,y,width,height,cls)=>el('rect',{x,y,width,height,class:cls,rx:1});
const label=(x,y,v,cls='label')=>el('text',{x,y,class:'label '+cls},v);
const circle=(x,y,r,cls)=>el('circle',{cx:x,cy:y,r,class:cls});
const poly=(pts,cls)=>el('polygon',{points:pts.map(p=>p.join(',')).join(' '),class:cls});
const X=x=>180+x*10,Y=y=>155-y*10;
export function pointFromPointer(svg,event){const p=svg.createSVGPoint();p.x=event.clientX;p.y=event.clientY;const m=svg.getScreenCTM();if(!m)return null;const v=p.matrixTransform(m.inverse());return {x:Math.max(-5,Math.min(5,Math.round((v.x-180)/10))),y:Math.max(-5,Math.min(5,Math.round((155-v.y)/10)))};}
export function renderSVG(svg,id,o){const g=o.geometry;svg.setAttribute('viewBox','0 0 360 320');svg.setAttribute('role','img');svg.replaceChildren();
 const add=(...e)=>svg.append(...e);const name=t=>svg.setAttribute('aria-label',t);
 if(id==='fraction'){
  name('Equal-sized fraction strips. '+o.equivalentFirst+' plus '+o.equivalentSecond+' equals '+o.sum);
  const w=312/g.denominator;for(const [y,count,text] of [[45,g.first,o.equivalentFirst],[133,g.second,o.equivalentSecond]]){add(label(24,y-10,text));for(let i=0;i<g.denominator;i++)add(rect(24+i*w,y,w,38,i<count?'filled':'empty'));}
  const count=g.first+g.second;add(label(24,212,'Combined units: '+count+' of size 1/'+g.denominator));for(let i=0;i<Math.max(g.denominator,count);i++)add(rect(24+(i%g.denominator)*w,225+Math.floor(i/g.denominator)*38,w,34,i<count?'filled':'empty'));
 }else if(id==='balance'){
  name('Equal-value diagram: '+o.equation+'. Both sides equal '+o.left+' at x='+o.solution);
  add(label(180,35,'Equal values at the solution','center'),line(55,110,305,110,'beam'),poly([[180,112],[150,190],[210,190]],'empty'),line(75,110,75,150,'beam'),line(285,110,285,150,'beam'),rect(15,150,120,62,'empty'),rect(225,150,120,62,'empty'),label(75,175,g.coefficient+'x','center'),label(75,196,'+ ('+g.constant+')','center'),label(285,185,g.right,'center'),label(180,245,o.left+' = '+o.right,'center'),label(180,270,'Abstract equality, not physical weights','center small'));
 }else if(id==='area'){
  name('Rectangle '+g.width+' cm by '+g.height+' cm, area '+o.area+' square centimetres, perimeter '+o.perimeter+' centimetres');
  for(let j=0;j<g.height;j++)for(let i=0;i<g.width;i++)add(rect(42+i*27,30+j*27,27,27,'filled'));
  add(label(42+g.width*13.5,30+g.height*27+24,g.width+' cm','center'),label(42+g.width*27+10,30+g.height*13.5,g.height+' cm'));
 }else if(id==='cuboid'){
  name('Cuboid '+g.width+' by '+g.height+' by '+g.depth+' centimetres. Volume '+o.volume+' cubic centimetres, surface area '+o.surfaceArea+' square centimetres.');
  const x=30,y=250,w=g.width*20,h=g.height*20,dx=g.depth*11,dy=g.depth*9;
  add(poly([[x,y],[x+w,y],[x+w,y-h],[x,y-h]],'filled'),poly([[x,y-h],[x+w,y-h],[x+w+dx,y-h-dy],[x+dx,y-h-dy]],'top'),poly([[x+w,y],[x+w+dx,y-dy],[x+w+dx,y-h-dy],[x+w,y-h]],'side'));
  for(let i=1;i<g.width;i++)add(line(x+i*20,y,x+i*20,y-h,'grid'),line(x+i*20,y-h,x+i*20+dx,y-h-dy,'grid'));for(let j=1;j<g.height;j++)add(line(x,y-j*20,x+w,y-j*20,'grid'),line(x+w,y-j*20,x+w+dx,y-j*20-dy,'grid'));for(let k=1;k<g.depth;k++)add(line(x+k*11,y-h-k*9,x+w+k*11,y-h-k*9,'grid'),line(x+w+k*11,y-k*9,x+w+k*11,y-h-k*9,'grid'));
  add(label(x+w/2,y+20,g.width+' cm','center'),label(x+w+dx+6,y-h/2-dy,g.height+' cm'),label(x+w+dx/2,y-dy/2+20,g.depth+' cm','center'));
 }else if(id==='transform'){
  name('Coordinate rotation. Original '+o.point.join(', ')+', centre '+o.centre.join(', ')+', image '+o.transformed.join(', '));
  for(let i=-11;i<=11;i++)add(line(X(i),Y(-11),X(i),Y(11)),line(X(-11),Y(i),X(11),Y(i)));add(line(X(-11),Y(0),X(11),Y(0),'axis'),line(X(0),Y(-11),X(0),Y(11),'axis'));
  for(let i=-10;i<=10;i+=5){if(i!==0)add(label(X(i),Y(0)+13,i,'small center'),label(X(0)+5,Y(i)-3,i,'small'));}
  add(label(X(11)+5,Y(0),'x'),label(X(0)+8,Y(11)-3,'y'));
  const [x,y]=g.point,[cx,cy]=g.centre,[tx,ty]=g.transformed;add(line(X(cx),Y(cy),X(x),Y(y),'vector'),line(X(cx),Y(cy),X(tx),Y(ty),'image-vector'));
  add(circle(X(tx),Y(ty),5,'image-point'),circle(X(cx),Y(cy),4,'centre-point'),circle(X(x),Y(y),8,'drag-point'));
  // Separate legend and exact semantic result avoid collisions at coincident points.
  add(circle(20,286,5,'drag-point'),label(30,290,'Original','small'),circle(115,286,5,'centre-point'),label(125,290,'Centre','small'),circle(215,286,5,'image-point'),label(225,290,'Image','small'),label(16,310,'Drag original point or use numeric controls.','small'));svg.lastElementChild?.setAttribute('aria-hidden','true');
  svg.querySelector('.drag-point')?.setAttribute('data-point','original');
 }
}
