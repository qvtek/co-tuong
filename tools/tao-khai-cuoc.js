// Dựng sách khai cuộc bằng Pikafish rồi ghi vào app/web/index.html. Bắt đầu từ các thế có tên trong khai-cuoc.txt,
// thế nào hay gặp thì đào trước; mỗi thế hỏi engine các nước tốt nhất, xong tính ngược từ ngọn về gốc.
// Ba lượt: lượt rộng để đối thủ đi lạ vẫn có bài, lượt sâu đào theo những nước máy hay chọn,
// lượt đường dài đi tiếp từ mỗi thế có tên theo nước hay nhất và nước nhì cho tới nước LONG.
// node tools/tao-khai-cuoc.js <file pikafish> <file nhớ .json> <số thế lượt rộng> <tổng số thế sau lượt sâu> <ms mỗi thế> [số engine]
// Kết quả engine nằm trong file nhớ, dừng giữa chừng chạy lại vẫn tiếp được.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'), T=require('./luat.js');
const [bin,file,N,DEEPN,MS,PAR]=[path.resolve(process.argv[2]),path.resolve(process.argv[3]),+process.argv[4],+process.argv[5],+process.argv[6],+process.argv[7]||4];
const PV=6, WIDE=60, DEEP=30, LONG=24, page=path.join(__dirname,'../app/web/index.html');
const mir=u=>T.toUci(T.mirMove(T.fromUci(u)));
const at=ms=>{T.load(T.START_FEN); for(const m of ms)T.move(m); return T.bookKey(T.G);};
// nước ghi trong sách theo chiều "chuẩn" của thế cờ
const canon=(side,u)=>side===1?mir(u):side===2&&mir(u)<u?mir(u):u;

const names={}, trunk={}, main=new Set(), lines=fs.readFileSync(path.join(__dirname,'khai-cuoc.txt'),'utf8').split('\n').filter(l=>l.trim()&&l[0]!=='#');
for(const l of lines){const i=l.indexOf(':'), ms=l.slice(i+1).trim().split(/\s+/); let k;
  try{ms.forEach((m,j)=>{const a=at(ms.slice(0,j)); main.add(a.k); (trunk[a.k]=trunk[a.k]||new Set()).add(canon(a.side,m));}); k=at(ms).k; main.add(k);}catch(e){throw new Error(l+' -> '+e.message);}
  if(!names[k])names[k]=l.slice(0,i).trim();}

function engine(){
  const p=spawn(bin,{cwd:path.join(__dirname,'../engine')}); let buf='',cur=null,ready; const ok=new Promise(r=>ready=r), send=s=>p.stdin.write(s+'\n');
  p.stdout.on('data',d=>{buf+=d; const l=buf.split('\n'); buf=l.pop(); for(const s of l){ if(s==='readyok')ready();
    const m=/ depth (\d+)(?: seldepth \d+)?(?: multipv (\d+))? score (cp|mate) (-?\d+)( lowerbound| upperbound)?.*? pv (\S+)/.exec(s);
    if(cur&&m&&!m[5]){const k=+(m[2]||1); cur.l[k-1]=[m[6],m[3]==='cp'?+m[4]:m[4]>0?9999:-9999];}
    if(s.startsWith('bestmove')){const c=cur; cur=null; c.r(c.l.filter(Boolean));}}});
  send('uci'); send('setoption name Threads value 1'); send('setoption name Hash value 64'); send('isready');
  return {ok,quit:()=>send('quit'),go:(ms,pv,t,only)=>new Promise(r=>{cur={l:[],r}; send('setoption name MultiPV value '+pv); send(`position fen ${T.START_FEN} moves ${ms.join(' ')}`); send(`go movetime ${t}${only?' searchmoves '+only.join(' '):''}`);})};
}
const order=[];
(async()=>{
  const db=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{}; // khoá -> {n: số nước đã đi, m: {nước: điểm}}
  const all=new Set(), t0=Date.now(); let done=0, pend, used, deep;
  // chia xác suất gặp cho các nước con
  function spread(k,ms,side,p){const e=db[k]; if(ms.length>=DEEP)return;
    const best=Math.max(...Object.values(e.m)), tr=trunk[k]||new Set();
    const c=Object.entries(e.m).filter(([u,s])=>best-s<=WIDE||tr.has(u)).map(([u,s])=>[u,Math.max(Math.exp((s-best)/(!deep?20:ms.length<6?8:4)),tr.has(u)?(ms.length<6?.3:.15):0)]).sort((x,y)=>y[1]-x[1]).filter((x,i)=>!deep||ms.length<4||i<4||tr.has(x[0])), sum=c.reduce((a,x)=>a+x[1],0);
    for(const [u,w] of c){const n=[...ms,side===1?mir(u):u], a=at(n); if(used.has(a.k)||T.G.over)continue; const q=pend.get(a.k); const pr=p*w/sum; if(q)q.p+=pr; else pend.set(a.k,{k:a.k,side:a.side,ms:n,p:pr,main:main.has(a.k)});}}
  const take=()=>{let b=null; for(const x of pend.values())if(!b||(x.main?1:0)>(b.main?1:0)||(x.main===b.main&&x.p>b.p))b=x; if(b){pend.delete(b.k); used.add(b.k);} return b;};
  let busy=0; const E=Array.from({length:PAR},engine); await Promise.all(E.map(e=>e.ok));
  for(deep of [false,true]){pend=new Map(); used=new Set(); const a=at([]); pend.set(a.k,{k:a.k,side:a.side,ms:[],p:1,main:true});
  await Promise.all(E.map(async e=>{while(deep?all.size<DEEPN:used.size<N){const x=take(); if(!x){if(!busy)break; await new Promise(r=>setTimeout(r,50)); continue;}
    const old=db[x.k], m=old?old.m:{}, miss=()=>[...(trunk[x.k]||[])].filter(u=>m[u]==null);
    if(!old||miss().length){busy++; const put=l=>{for(const [u,s] of l){const c=canon(x.side,u); if(m[c]==null||s>m[c])m[c]=s;}};
      if(!old)put(await e.go(x.ms,x.side===2?PV*2:PV,x.side===2?MS*2:MS));
      for(const u of miss())put(await e.go(x.ms,1,Math.ceil(MS/3),[x.side===1?mir(u):u]));
      db[x.k]={n:x.ms.length,m}; busy--; if(++done%200===0){fs.writeFileSync(file,JSON.stringify(db)); console.log(`${all.size} thế, sâu ${x.ms.length}, ${Math.round((Date.now()-t0)/1000)} giây`);}}
    spread(x.k,x.ms,x.side,x.p); if(!all.has(x.k)){all.add(x.k); order.push(x);}}}));
  console.log(`${deep?'Lượt sâu':'Lượt rộng'} xong: ${all.size} thế, hỏi engine ${done}, ${Math.round((Date.now()-t0)/1000)} giây`);}
  const long=lines.flatMap(l=>{const ms=l.slice(l.indexOf(':')+1).trim().split(/\s+/); return [[ms,0],[ms,1]];});
  await Promise.all(E.map(async e=>{for(let j; j=long.shift();){let [ms,alt]=j; const seen=new Set();
    while(ms.length<LONG){const a=at(ms); if(T.G.over||seen.has(a.k))break; seen.add(a.k);
      if(!db[a.k]){const m={}; for(const [u,s] of await e.go(ms,PV,MS)){const c=canon(a.side,u); if(m[c]==null||s>m[c])m[c]=s;} db[a.k]={n:ms.length,m}; if(++done%200===0){fs.writeFileSync(file,JSON.stringify(db)); console.log(`đường dài, còn ${long.length}, ${Math.round((Date.now()-t0)/1000)} giây`);}}
      if(!all.has(a.k)){all.add(a.k); order.push({k:a.k,side:a.side,ms});}
      const c=Object.entries(db[a.k].m).sort((x,y)=>y[1]-x[1]); if(!c.length)break; const u=alt&&c[1]&&c[0][1]-c[1][1]<=12?c[1][0]:c[0][0]; alt=0; ms=[...ms,a.side===1?mir(u):u];}}}));
  console.log(`Lượt đường dài xong: ${all.size} thế, hỏi engine ${done}, ${Math.round((Date.now()-t0)/1000)} giây`);
  E.forEach(e=>e.quit()); fs.writeFileSync(file,JSON.stringify(db));

  // tính ngược: điểm một nước = âm điểm thế sau nó nếu thế đó có trong sách
  const kids=new Map(); for(const x of order)for(const u of Object.keys(db[x.k].m)){let k=null; try{k=at([...x.ms,x.side===1?mir(u):u]).k;}catch(e){} if(k&&all.has(k)){let o=kids.get(x.k); if(!o)kids.set(x.k,o={}); o[u]=k;}}
  const val={}; for(const x of order)val[x.k]=Math.max(...Object.values(db[x.k].m));
  const score=(k,u)=>{const c=kids.get(k); return c&&c[u]?-val[c[u]]:db[k].m[u];};
  const byDeep=order.slice().sort((x,y)=>y.ms.length-x.ms.length); for(let i=0;i<4;i++)for(const x of byDeep)val[x.k]=Math.max(...Object.keys(db[x.k].m).map(u=>score(x.k,u)));
  let nm=0; const out=byDeep.reverse().map(x=>{const ms=Object.keys(db[x.k].m).map(u=>[u,Math.round(val[x.k]-score(x.k,u))]).filter(m=>m[1]<=25).sort((a,b)=>a[1]-b[1]); nm+=ms.length; return x.k+','+Math.round(val[x.k])+','+ms.map(m=>m[0]+m[1]).join(',');});
  let h=fs.readFileSync(page,'utf8'); const put=(a,b,s)=>{const i=h.indexOf(a)+a.length,j=h.indexOf(b); if(j<i)throw new Error('không thấy '+a); h=h.slice(0,i)+s+h.slice(j);};
  put('/*BOOK*/','/*ENDBOOK*/',"'"+out.join(';')+"'"); put('/*NAMES*/','/*ENDNAMES*/',"'"+Object.entries(names).map(([k,n])=>k+'='+n).join(';')+"'"); fs.writeFileSync(page,h);
  console.log(`Xong: ${out.length} thế, ${nm} nước, ${(out.join(';').length/1024).toFixed(0)} KB`);
  for(const l of lines){const i=l.indexOf(':'), ms=l.slice(i+1).trim().split(/\s+/); let w=[]; ms.forEach((m,j)=>{const a=at(ms.slice(0,j)); if(!all.has(a.k)){w.push('ngoài sách từ nước '+(j+1)); return;} const d=val[a.k]-score(a.k,canon(a.side,m)); if(d>12)w.push(`${m} kém ${Math.round(d)}`);}); console.log('  '+l.slice(0,i)+(w.length?': '+[...new Set(w)].slice(0,3).join(', '):': ổn'));}
})();
