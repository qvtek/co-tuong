// Lấy phần luật trong app/web/index.html ra chạy trong Node, không cần trình duyệt.
const fs=require('fs'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'../app/web/index.html'),'utf8');
const cut=(a,b)=>{const i=h.indexOf(a),j=h.indexOf(b,i); if(i<0||j<0)throw new Error('Không thấy đoạn "'+a+'" trong index.html'); return h.slice(i,j);};
const src=cut("const NS='http",'/* ---------- sound')+cut('/* ---------- game state','/* ---------- Pikafish')
  +cut('function canStand','function setupClick')+cut('function buildState','function applyState')+cut('/* ---------- FEN','/* ---------- modal')
  +cut('const LEVELS=','const ENG=')+cut('const scoreVal','function stopThinking');
module.exports=new Function('document','localStorage',src+`
return {legal,inCheck,threats,toUci,fromUci,toFen,fromFen,START_FEN,LEVELS,OPEN_PLY,pickMove,bookKey,bookMoves,bookPick,openingName,mirMove,
  load(fen){const r=fromFen(fen); if(r.err)throw new Error(r.err); G=r.S; checkOver(); return G;},
  move(u){const m=fromUci(u); if(G.over)throw new Error('ván đã xong trước '+u); if(!legal(G.B,G.turn).includes(m))throw new Error('nước sai luật '+u); applyMove(m); return G;},
  get G(){return G;}};`)({getElementById:()=>null},{getItem:()=>null,setItem(){}});
