// Cho hai mức khó đánh với nhau, đổi bên sau mỗi ván, dùng đúng LEVELS và pickMove của trang.
// Thử thông số khác mà chưa sửa trang: MUC='{"4":{"time":300}}'. In cả biên bản: GHI=1.
// Sách khai cuộc: mặc định cả hai dùng; SACH=4 thì chỉ mức 4 dùng, SACH=0 thì không ai dùng.
// node tools/dau-muc.js <mức A> <mức B> <số ván> <số ván chạy cùng lúc> <file pikafish> (pikafish.nnue nằm trong engine/)
const {spawn}=require('child_process'),path=require('path'),fs=require('fs');
const [a,b,n,par,bin]=[+process.argv[2],+process.argv[3],+process.argv[4]||20,+process.argv[5]||2,path.resolve(process.argv[6])];
const book=l=>process.env.SACH==null||process.env.SACH.split(',').includes(String(l));
const load=()=>{delete require.cache[require.resolve('./luat.js')]; return require('./luat.js');}; // mỗi ván một bàn riêng
function engine(){
  const p=spawn(bin,{cwd:path.join(__dirname,'../engine')}); let buf='',cur=null,ready;
  const ok=new Promise(r=>ready=r); const send=s=>p.stdin.write(s+'\n');
  p.stdout.on('data',d=>{buf+=d; const l=buf.split('\n'); buf=l.pop(); for(const s of l){
    if(s==='readyok')ready();
    const m=/ depth (\d+)(?: seldepth \d+)?(?: multipv (\d+))? score (cp|mate) (-?\d+)( lowerbound| upperbound)?.*? nps (\d+).*? pv (.+)$/.exec(s);
    if(cur&&m&&!m[5]){const k=+(m[2]||1); cur.lines[k-1]={cp:m[3]==='cp'?+m[4]:null,mate:m[3]==='mate'?+m[4]:null,pvs:m[7].trim().split(' ')};}
    if(s.startsWith('bestmove')){const c=cur; cur=null; c.done(s.split(' ')[1]);}}});
  p.on('exit',c=>{if(cur){console.error('engine chết',c); process.exit(1);}});
  send('uci'); send('setoption name Threads value 1'); send('setoption name Hash value 64'); send('isready');
  return {ok,send,quit:()=>send('quit'),go:(pv,pos,go)=>new Promise(r=>{cur={lines:[],done:best=>r({best,lines:c.lines})}; const c=cur; send('setoption name MultiPV value '+pv); send(pos); send('go '+go);})};
}
async function game(i){
  const T=load(), side={r:i%2?b:a,b:i%2?a:b}, E={r:engine(),b:engine()}; await E.r.ok; await E.b.ok; T.load(T.START_FEN); Object.assign(T.LEVELS,JSON.parse(process.env.MUC||'{}'));
  const base=T.G.base;
  while(!T.G.over&&T.G.log.length<400){
    const G=T.G, ply=G.log.length, L=T.LEVELS[side[G.turn]], open=ply<T.OPEN_PLY;
    const bk=book(side[G.turn])?T.bookPick(G,side[G.turn]):-1; if(bk>=0){T.move(T.toUci(bk)); continue;}
    const j=await E[G.turn].go(L.pv||(open?4:1),`position fen ${base}${G.mv.length?' moves '+G.mv.join(' '):''}`,L.go||'movetime '+L.time);
    j.lines=j.lines.map(l=>l&&{...l,pv:l.pvs.map(T.fromUci)}); T.move(T.toUci(T.pickMove(T.fromUci(j.best),j,L,ply)));
  }
  E.r.quit(); E.b.quit(); const o=T.G.over, w=o&&o.winner?side[o.winner]:0;
  console.log(`ván ${i+1}: Đỏ mức ${side.r}, Đen mức ${side.b}: ${w?'mức '+w+' thắng':'hoà'}, ${T.G.log.length} nước, ${o?o.msg:'quá dài'}${process.env.GHI?' # '+T.G.mv.join(' '):''}`); return w;
}
(async()=>{let next=0; const res={[a]:0,[b]:0,0:0};
  await Promise.all(Array.from({length:par},async()=>{while(next<n)res[await game(next++)]++;}));
  console.log(`KẾT QUẢ mức ${a} gặp mức ${b}: ${res[a]} thắng, ${res[0]} hoà, ${res[b]} thua`);})();
