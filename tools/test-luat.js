// Test luật: node tools/test-luat.js
const L=require('./luat.js'); let bad=0;
const play=(fen,moves)=>{L.load(fen); for(const u of moves)L.move(u); return L.G;};
const rep=(m,n)=>[].concat(...Array(n).fill(m));
function t(name,fen,moves,winner,re,warn){
  let got; try{const g=play(fen,moves); got=g.over?`${g.over.winner||'hoà'}: ${g.over.msg}`:'chưa xong '+g.warn;
    const ok=winner===undefined?!g.over&&(!warn||warn.test(g.warn)):!!g.over&&g.over.winner===winner&&re.test(g.over.msg);
    if(!ok)bad++; console.log(ok?'ĐẬU':'RỚT',name,'|',got);}catch(e){bad++; console.log('RỚT',name,'|',e.message);}
}
const chk='4k4/9/R8/9/9/9/9/9/9/3K5 w', C=['a7a9','e9e8','a9a8','e8e9','a8a9','e9e8','a9a8','e8e9','a8a9'];
t('Chiếu mãi, lặp 3 lần: bên chiếu thua',chk,C,'b',/Đỏ chiếu mãi/);
t('Chiếu mãi, mới lặp 2 lần: chỉ cảnh báo',chk,C.slice(0,5),undefined,null,/Đỏ đang chiếu mãi/);
t('Đen chiếu mãi','3k5/9/9/9/9/9/9/r8/9/4K4 b',['a2a0','e0e1','a0a1','e1e0','a1a0','e0e1','a0a1','e1e0','a1a0'],'r',/Đen chiếu mãi/);
const ch='4k4/9/9/9/2c6/R8/9/9/9/3K5 w', D=['a4a5','c5c4','a5a4','c4c5'];
t('Đuổi mãi một quân: bên đuổi thua',ch,rep(D,2),'b',/Đỏ đuổi mãi/);
t('Đuổi quân có quân giữ: không tính đuổi, hoà','2r1k4/9/9/9/2c6/R8/9/9/9/3K5 w',rep(D,2),null,/lặp lại 3 lần/);
t('Đuổi mãi nhưng bên kia có chiếu xen vào: hoà','4k4/4aR3/2P2a3/9/9/6n2/9/B4N3/3K4r/3C2p1N w',rep(['d1d2','i1i2','d2d1','i2i1'],2),null,/lặp lại 3 lần/);
t('Lặp thường: hoà','4k4/9/9/9/9/9/9/9/R8/3K5 w',rep(['a1b1','e9e8','b1a1','e8e9'],2),null,/lặp lại 3 lần/);
for(const [i,f,m]of[[1,'5rr2/4k4/4c4/8c/9/4N4/9/9/5K3/4C3R w','e4f6 e7f7 f6e4 f7e7'],[2,'1r7/5k3/9/8c/9/9/4c4/4r4/5C3/3RKR3 w','f1e1 e2f2 e1f1 f2e2']])
  t('Hai bên cùng chiếu mãi: hoà ('+i+')',f,rep(m.split(' '),2),null,/lặp lại 3 lần/);
t('Hết nước đi, không bị chiếu: thua','3k5/9/9/9/9/9/9/9/8R/4K4 w',['i1i8'],'r',/Đen bị hết nước đi/);
t('Chiếu bí','4k4/8R/9/9/9/9/9/9/R8/3K5 w',['a1a9'],'r',/Đen bị chiếu bí/);
{ // 120 nước không ăn quân: hai Xe đi rải các ô để không lặp thế 3 lần
  L.load('3k5/9/9/9/8r/9/9/R8/9/4K4 w'); let n=0,last;
  while(!L.G.over&&n<200){const S=L.G, seen=new Map(); for(const p of S.pos)seen.set(p.k,(seen.get(p.k)||0)+1);
    const ok=L.legal(S.B,S.turn).filter(m=>{const p=S.B[m>>7],q=S.B[m&127]; if(q||p.t!=='r')return false;
      const B=S.B.slice(); B[m&127]=B[m>>7]; B[m>>7]=null; const o=S.turn==='r'?'b':'r';
      if(L.inCheck(B,o)||L.legal(B,o).some(x=>B[x&127]))return false;
      return !seen.has(B.map(p=>p?p.c==='r'?p.t.toUpperCase():p.t:'.').join('')+o);});
    if(!ok.length)break; L.move(L.toUci(ok[(n*7)%ok.length])); n++; last=L.G.over;}
  const ok=n===120&&last&&last.winner===null&&/120 nước/.test(last.msg); if(!ok)bad++; console.log(ok?'ĐẬU':'RỚT','120 nước không ăn quân: hoà |',n,last&&last.msg);
}
{ // sách khai cuộc: soi gương ra cùng một thế, nước nào cũng hợp luật, máy đi theo sách được cả hai bên
  const chk=(n,c,x)=>{if(!c)bad++; console.log(c?'ĐẬU':'RỚT',n,'|',x);};
  const at=ms=>{L.load(L.START_FEN); ms.forEach(m=>L.move(m)); return L.G;}, mir=u=>L.toUci(L.mirMove(L.fromUci(u)));
  const a=['h2e2','h9g7','h0g2','i9h9'], S1=at(a), k1=L.bookKey(S1).k, m1=L.bookMoves(S1).map(x=>mir(L.toUci(x[0]))+x[1]).sort().join(), n1=L.openingName(S1), S2=at(a.map(mir)), m2=L.bookMoves(S2).map(x=>L.toUci(x[0])+x[1]).sort().join();
  chk('sách: soi gương',k1===L.bookKey(S2).k&&m1&&m1===m2&&n1===L.openingName(S2),m2+' '+n1);
  let min=99,sum=0,names=new Set(),first=new Set(); for(let g=0;g<300;g++){const S=at([]); let n=0; for(;;){const m=L.bookPick(S,5); if(m<0)break; if(!n)first.add(L.toUci(m)); L.move(L.toUci(m)); n++;} min=Math.min(min,n); sum+=n; names.add(L.openingName(L.G));}
  chk('sách: 300 ván tự đi',min>=3&&sum/300>=9&&first.size>=8,`ngắn nhất ${min} nước, trung bình ${(sum/300).toFixed(1)}; nước đầu: ${[...first].join(' ')}; ${names.size} khai cuộc: ${[...names].join(' / ')}`);
  for(const [lv,mx] of [[1,6],[2,12]]){let n=0; const S=at([]); for(;;){const m=L.bookPick(S,lv); if(m<0)break; L.move(L.toUci(m)); n++;} chk('sách: mức '+lv+' rời sách sớm',n<=mx,n+' nước');}
}
console.log(bad?`${bad} mục rớt`:'Đậu hết'); process.exit(bad?1:0);
