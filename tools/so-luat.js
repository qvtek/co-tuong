// So cách xử lặp thế của trang với Pikafish: node tools/so-luat.js <pikafish> [giây]
// Dựng thế ngẫu nhiên, cho hai bên đi qua đi lại 2 vòng (thế cờ lặp 3 lần), rồi hỏi engine điểm của nước cuối.
const {spawn}=require('child_process'),path=require('path'),L=require('./luat.js');
const e=spawn(path.resolve(process.argv[2]),{cwd:path.join(__dirname,'../engine')}), secs=+process.argv[3]||40;
let buf='',score,done; const send=s=>e.stdin.write(s+'\n');
e.stdout.on('data',d=>{buf+=d; const l=buf.split('\n'); buf=l.pop(); for(const s of l){const m=/ score (cp|mate) (-?\d+)/.exec(s); if(m)score=m[1]==='mate'?Math.sign(+m[2]||-1):0; if(s.startsWith('bestmove'))done(score);}});
e.on('exit',c=>{if(c)console.log('engine thoát',c);});
const R=n=>Math.floor(Math.random()*n), pick=a=>a[R(a.length)];
const SPOT={a:[3,5,13,21,23],b:[2,6,18,22,26,38,42]};
function pos(){const b=Array(90).fill('.'), put=(c,f)=>{for(let k=0;k<60;k++){const i=f(); if(b[i]==='.'){b[i]=c; return;}}};
  put('k',()=>R(3)*9+3+R(3)); put('K',()=>(7+R(3))*9+3+R(3));
  for(const c of 'RRCCNNrrccnn')if(Math.random()<.45)put(c,()=>R(90));
  for(const c of 'PPPppp')if(Math.random()<.4){const up=c==='P'; put(c,()=>{const r=R(5); return (up?r:9-r)*9+R(9);});}
  for(const c of 'aabb')if(Math.random()<.5)put(c,()=>pick(SPOT[c])); for(const c of 'AABB')if(Math.random()<.5)put(c,()=>89-pick(SPOT[c.toLowerCase()]));
  let f=''; for(let r=0;r<10;r++)f+=(r?'/':'')+b.slice(r*9,r*9+9).join('').replace(/\.+/g,m=>m.length); return f+' w';}
const quiet=()=>L.legal(L.G.B,L.G.turn).filter(m=>!L.G.B[m&127]);
(async()=>{send('uci'); send('setoption name Hash value 16'); const t0=Date.now(); let n=0; const diff={}, seen={}, ex={};
  while(Date.now()-t0<secs*1000){
    let cyc; try{L.load(pos()); if(L.G.over)continue; const base=L.G.base, ms=[];
      for(let k=0;k<2;k++){const q=quiet(); if(!q.length)throw 0;
        // hay chọn nước tạo đuổi hoặc chiếu cho đáng thử
        let m=pick(q); for(let t=0;t<12;t++){const c=pick(q),B=L.G.B.slice(),col=L.G.turn,o=col==='r'?'b':'r',a=L.threats(L.G.B,col); B[c&127]=B[c>>7]; B[c>>7]=null; if(L.inCheck(B,o)||[...L.threats(B,col)].some(x=>!a.has(x))){m=c; break;}}
        ms.push(L.toUci(m)); L.move(L.toUci(m));}
      cyc=[...ms,...ms.map(u=>u.slice(2)+u.slice(0,2))]; const all=[...cyc,...cyc]; L.load(base); for(const u of all)L.move(u); if(!L.G.over)continue;
      var last=all.pop(), q0=`position fen ${base} moves ${all.join(' ')}`, mover='b', w=L.G.over.winner, msg=L.G.over.msg;
    }catch(x){continue;}
    score=0; const s=await new Promise(r=>{done=r; send(q0); send(`go depth 1 searchmoves ${last}`);});
    const ew=s===0?null:s>0?mover:'r'; n++; const name=x=>x==='r'?'Đỏ thắng':x==='b'?'Đen thắng':'hoà';
    seen[name(ew)]=(seen[name(ew)]||0)+1;
    if(ew!==w){const k=`trang: ${name(w)} (${msg.includes('chiếu')?'chiếu':msg.includes('đuổi')?'đuổi':'lặp'}), engine: ${name(ew)}`; diff[k]=(diff[k]||0)+1; (ex[k]=ex[k]||[]).push(q0+' '+last);}
  }
  send('quit'); console.log(n,'vòng lặp, engine xử:',seen); const k=Object.keys(diff); if(!k.length)console.log('Khớp hết');
  for(const x of k){console.log(diff[x],'x',x); ex[x].slice(0,+process.env.VD||2).forEach(q=>console.log('   ',q));} process.exit(k.length?1:0);})();
