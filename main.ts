import*as f from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=v=>v?.e,F=c=>({e:c}),V=F('#VALUE!'),D=F('#DIV/0!'),R=F('#REF!'),A=F('#N/A'),U=F('#NUM!'),M=F('#NAME?'),G=F('#CIRC!');
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){
 const ts=[];let m,i=0;TOK.lastIndex=0;
 while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
 const op=v=>ts[i]?.[5]===v;
 const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];return a};
 const prim=()=>{
  const t=ts[i++];
  if(t[1])return['l',+t[1]];
  if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])],p===q]}
  if(t[4]){const w=t[4].toUpperCase(),a=[];if(!op('('))return['l',w==='TRUE'?true:w==='FALSE'?false:M];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
  const e=cmp();i++;return e;
 };
 const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());
 const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
 const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
 return cmp();
}
const D0=Date.UTC(1899,11,30);
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>{if(typeof v==='number')return v;if(v===null)return 0;if(E(v))return v;if(typeof v==='boolean')return v?1:0;const m=NR.exec(v);return m?+m[1]/(m[2]?100:1):V};
const NT=n=>n===0?'0':String(Number(n.toPrecision(15)));
const S=v=>{if(typeof v==='string')return v;if(v===null)return'';if(E(v))return v;if(typeof v==='boolean')return v?'TRUE':'FALSE';return NT(v)};
const B=v=>{if(typeof v==='boolean')return v;if(E(v))return v;if(v===null)return false;if(typeof v==='number')return v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:V};
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const z=(a,b)=>a===null?(typeof b==='number'?0:typeof b==='string'?'':false):a;
const ord=(a,b)=>{a=z(a,b);b=z(b,a);const ra=rk(a),rb=rk(b);if(ra!==rb)return ra<rb?-1:1;if(ra===1){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0}return a<b?-1:a>b?1:0};
const fin=x=>Number.isFinite(x)?x:U;
const W=v=>E(v)?v:Math.trunc(v);
function wb(text){
 const cells=new Map(),Q=[];
 for(const line of text.split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};
  if(s[0]==='='){x.a=parse(s.slice(1));Q.push(ref)}
  else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  cells.set(r*32+c,x);
 }
 const nm=(n,o)=>{const k=n[0];if(k==='g')o.push(n[1]);else if(k==='b'){nm(n[2],o);nm(n[3],o)}else if(k==='n')nm(n[2],o);else if(k==='p')nm(n[1],o);else if(k==='f')for(const a of n[2])nm(a,o)};
 const fs=[...cells.values()].filter(x=>x.a),dp=new Map();
 for(const f of fs){const rs=[];nm(f.a,rs);const s=new Set();for(const q of rs)for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++){const g=cells.get(r*32+c);if(g&&g.a)s.add(g)}dp.set(f,[...s])}
 const circ=new Set();
 for(const f of fs){const seen=new Set([f]),st=[...dp.get(f)];let bad=0;while(st.length){const w=st.pop();if(w===f){bad=1;break}if(seen.has(w))continue;seen.add(w);for(const u of dp.get(w))st.push(u)}if(bad)circ.add(f)}
 const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(circ.has(x))return G;if(x.v===undefined)x.v=ev(x.a)??0;return x.v};
 const rc=n=>n[0]==='g'?n[1]:null;
 const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
 const nums=a=>{const o=[];for(const n of a){const q=rc(n);if(q){for(const v of all(q)){if(E(v))return v;if(typeof v==='number')o.push(v)}}else{const v=N(ev(n));if(E(v))return v;o.push(v)}}return o};
 const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||E(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
 const side=(a,l)=>{if(!a.length||a.length>2)return V;const t=S(ev(a[0]));if(E(t))return t;const n=a.length===2?W(N(ev(a[1]))):1;if(E(n))return n;if(n<0)return V;return l?t.slice(0,n):n===0?'':t.slice(-n)};
 const part=(a,k)=>{if(a.length!==1)return V;let n=N(ev(a[0]));if(E(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;const t=new Date(D0+n*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k]};
 const FN={
  SUM:a=>{const x=nums(a);if(E(x))return x;return fin(x.reduce((s,v)=>s+v,0))},
  AVERAGE:a=>{const x=nums(a);if(E(x))return x;if(!x.length)return D;return fin(x.reduce((s,v)=>s+v,0)/x.length)},
  MIN:a=>{const x=nums(a);if(E(x))return x;return x.length?x.reduce((m,v)=>v<m?v:m):0},
  MAX:a=>{const x=nums(a);if(E(x))return x;return x.length?x.reduce((m,v)=>v>m?v:m):0},
  COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of all(q))if(typeof v==='number')n++;continue}const v=ev(x);if(typeof v==='number')n++;else if(typeof v==='boolean'||(typeof v==='string'&&!E(N(v))))n++}return n},
  IF:a=>{if(a.length<2||a.length>3)return V;const c=B(ev(a[0]));if(E(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false},
  VLOOKUP:a=>{if(a.length<3||a.length>4)return V;const v=ev(a[0]);if(E(v))return v;if(v===null)return A;const q=rc(a[1]);if(!q)return V;const col=W(N(ev(a[2])));if(E(col))return col;const ap=a.length===4?B(ev(a[3])):true;if(E(ap))return ap;if(col<1)return V;if(col>q[2]-q[0]+1)return R;const k=look(v,all([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?A:get(q[0]+col-1,q[1]+k)},
  INDEX:a=>{if(a.length<2||a.length>3)return V;const q=rc(a[0]);if(!q)return V;let r=W(N(ev(a[1])));if(E(r))return r;let c=1;if(a.length===3){c=W(N(ev(a[2])));if(E(c))return c}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;return get(q[0]+c-1,q[1]+r-1)},
  MATCH:a=>{if(a.length<2||a.length>3)return V;const v=ev(a[0]);if(E(v))return v;if(v===null)return A;const q=rc(a[1]);if(!q)return V;let t=1;if(a.length===3){t=W(N(ev(a[2])));if(E(t))return t;t=Math.sign(t)}if(q[1]!==q[3]&&q[0]!==q[2])return A;const k=look(v,all(q),t);return k<0?A:k+1},
  CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?all(q):[ev(x)]){const t=S(v);if(E(t))return t;s+=t}}return s},
  LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
  LEN:a=>{if(a.length!==1)return V;const t=S(ev(a[0]));return E(t)?t:t.length},
  DATE:a=>{if(a.length!==3)return V;const p=[];for(const x of a){const v=W(N(ev(x)));if(E(v))return v;p.push(v)}const[y,m,d]=p;if(y<1900||y>9999)return U;const s=(Date.UTC(y,m-1,d)-D0)/864e5;return s<61||s>2958465?U:s},
  YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)
 };
 function bin(o,a,b){
  if(o==='&'){const s=S(a);if(E(s))return s;const t=S(b);return E(t)?t:s+t}
  if('=<>'.includes(o[0])){if(E(a))return a;if(E(b))return b;const x=ord(a,b);return o==='='?x===0:o==='<>'?x!==0:o==='<'?x<0:o==='>'?x>0:o==='<='?x<=0:x>=0}
  const x=N(a);if(E(x))return x;const y=N(b);if(E(y))return y;
  if(o==='/')return y===0?D:fin(x/y);
  if(o==='^'){if(x===0&&y===0)return U;if(x===0&&y<0)return D;const p=Math.pow(x,y);return p!==p?U:fin(p)}
  return fin(o==='+'?x+y:o==='-'?x-y:x*y);
 }
 function ev(n){
  const k=n[0];
  if(k==='l')return n[1];
  if(k==='g')return n[2]?get(n[1][0],n[1][1]):V;
  if(k==='n'){const v=ev(n[2]);if(n[1]==='+')return v;const x=N(v);return E(x)?x:x===0?0:-x}
  if(k==='p'){const x=N(ev(n[1]));return E(x)?x:x/100}
  if(k==='f')return FN[n[1]]?FN[n[1]](n[2]):M;
  return bin(n[1],ev(n[2]),ev(n[3]));
 }
 const fmt=v=>E(v)?v.e:typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?v?'TRUE':'FALSE':String(v===0?0:v);
 return Q.map(q=>q+'\t'+fmt(get(...at(q)))+'\n').join('');
}
for(const id of f.readdirSync(I).sort()){const p=O+'/'+id;f.mkdirSync(p,{recursive:true});f.writeFileSync(p+'/values.txt',wb(f.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
