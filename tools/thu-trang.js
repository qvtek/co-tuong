// Thử trang cờ bằng Playwright, nối với Pikafish bản Linux: node tools/thu-trang.js <file pikafish>
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path'),fs=require('fs'),os=require('os');
const bin=path.resolve(process.argv[2]), root=path.join(__dirname,'..'); let bad=0;
const ok=(name,c,x)=>{if(!c)bad++; console.log(c?'ĐẬU':'RỚT',name,x===undefined?'':'| '+x);};
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:390,height:844}}); let e, starts=0, sent=[];
  p.on('pageerror',x=>ok('lỗi trang',false,x.message));
  await p.exposeFunction('_start',()=>{if(e){e.old=true; e.kill();} starts++; const q=e=spawn(bin,{cwd:path.join(root,'engine')}); let r='';
    q.stdin.on('error',()=>{}); q.stdout.on('data',d=>{r+=d; const l=r.split('\n'); r=l.pop(); if(!q.old)p.evaluate(a=>window.__uci(a),l).catch(()=>{});});
    q.on('exit',()=>{if(!q.old)p.evaluate(()=>window.__uciExit()).catch(()=>{});});});
  await p.exposeFunction('_send',s=>{sent.push(s); e.stdin.write(s+'\n');});
  await p.addInitScript(()=>{window.CtAndroid={start:()=>_start(),send:s=>_send(s),threads:()=>2,speak(){},build:()=>0,open(){}};});
  await p.goto('file://'+path.join(root,'app/web/index.html'));
  const wait=(f,a,t=15000)=>p.waitForFunction(f,a,{timeout:t}).then(()=>true,()=>false);
  const tap=async u=>{const c='abcdefghi'.indexOf(u[0]), r=9-u[1]; const [x,y]=await p.evaluate(([r,c])=>{const s=document.getElementById('board'),q=s.createSVGPoint(); q.x=40+c*60; q.y=40+r*60; const t=q.matrixTransform(s.getScreenCTM()); return [t.x,t.y];},[r,c]); await p.mouse.click(x,y);};
  const move=async m=>{await tap(m.slice(0,2)); await tap(m.slice(2)); await p.waitForTimeout(60);};
  const game=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ct-game')));
  const menu=async id=>{await p.click('#tbMenu'); await p.click(id);};
  const ai=async v=>{await p.click('#tbMenu'); await p.selectOption('#aiSel',v); await p.click('#drawerClose');};
  const fen=async f=>{await menu('#mPasteFen'); await p.fill('#modalText',f); await p.click('#modalOk'); await p.waitForTimeout(100);};
  const txt=s=>p.textContent(s);

  await move('e3e4'); ok('máy trả nước',await wait(()=>JSON.parse(localStorage.getItem('ct-game')).mv.length===2));
  const g1=await game(); await p.reload(); await p.waitForTimeout(500); const g2=await game();
  ok('mở lại ván cũ',g2.mv.join()===g1.mv.join()&&(await txt('#log')).includes('B5.1'),g2.mv.join(' '));

  await ai('none');
  await fen('4k4/9/R8/9/9/9/9/9/9/3K5 w'); for(const m of ['a7a9','e9e8','a9a8','e8e9','a8a9','e9e8','a9a8','e8e9','a8a9'])await move(m);
  ok('chiếu mãi trên trang',/Đỏ chiếu mãi/.test(await txt('#overSub')),await txt('#overSub'));
  await fen('4k4/9/9/9/2c6/R8/9/9/9/3K5 w'); for(const m of ['a4a5','c5c4','a5a4','c4c5','a4a5','c5c4','a5a4','c4c5'])await move(m);
  ok('đuổi mãi trên trang',/đuổi mãi/.test(await txt('#overSub')),await txt('#overSub'));

  for(const [f,re] of [['abc',/10 hàng/],['rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBA1ABNR w',/đúng một Tướng/],['4k4/9/9/9/9/9/9/9/9/K8 w',/sai chỗ/]]){
    await menu('#mPasteFen'); await p.fill('#modalText',f); await p.click('#modalOk'); ok('dán FEN sai bị chặn',re.test(await txt('#modalErr')),await txt('#modalErr')); await p.click('#modalCancel');}
  await fen('4k4/4a4/4b4/9/9/9/9/9/4R4/4K4 b - - 0 1'); ok('dán FEN đúng',(await game()).base.startsWith('4k4/4a4/4b4/9/9/9/9/9/4R4/4K4 b'),(await game()).base);

  await menu('#mSetup'); await p.click('#suClear'); await p.click('.palBtn[title="Xe Đỏ"]'); await tap('a5'); await p.click('.palBtn[title="Tượng Đen"]'); await tap('e4');
  ok('sắp quân: Tượng qua sông bị chặn',/không đứng ở ô này/.test(await txt('#toast')),await txt('#toast'));
  await tap('e7'); await p.selectOption('#suTurn','b'); await p.click('#suDone'); await p.waitForTimeout(150);
  ok('sắp quân',(await game()).base.startsWith('4k4/9/4b4/9/R8/9/9/9/9/4K4 b'),(await game()).base);

  // quét: chụp chính bàn cờ rồi đưa ảnh vào nút Quét
  const F='r1bakab1r/9/1cn4c1/p1p1p1p1p/9/9/P1P1P1P1P/1C2C1N2/9/RNBAKAB1R w'; await fen(F); await p.waitForTimeout(3000); // đợi thông báo trên bàn cờ tắt
 
  const img=path.join(os.tmpdir(),'ban-co-thu.png'); await p.locator('#board').screenshot({path:img});
  await fen('4k4/9/9/9/9/9/9/9/4R4/4K4 b'); await p.setInputFiles('#scanFile',img); await p.waitForSelector('#scan:not([hidden])'); await p.waitForTimeout(300);
  await p.click('#scanOk'); await p.waitForTimeout(300); const note=await txt('#toast'); await p.click('#suDone'); await p.waitForTimeout(200);
  ok('quét bàn cờ từ ảnh',(await game()).base.split(' ')[0]===F.split(' ')[0],note+' '+(await game()).base.split(' ')[0]);

  // engine chết giữa lúc nghĩ
  await p.click('#tbMenu'); await p.selectOption('#level','4'); await p.click('#drawerClose'); await menu('#mNew'); await ai('b');
  const s0=starts; await move('h2e2'); await wait(()=>document.querySelector('#turnChip').textContent.includes('máy đang nghĩ')); await p.waitForTimeout(300); e.kill('SIGKILL');
  ok('engine chết thì tự mở lại và đi tiếp',await wait(()=>JSON.parse(localStorage.getItem('ct-game')).mv.length===2)&&starts===s0+1,`mở ${starts-s0} lần`);

  await p.click('#tbAn'); ok('phân tích 3 nước',await wait(()=>document.querySelectorAll('#anLines li').length===3)); await p.click('#tbAn');
  sent=[]; await p.click('#tbHint'); await wait(()=>JSON.parse(localStorage.getItem('ct-game')).mv.length>=4);
  ok('đi giùm rồi máy trả nước',(await game()).mv.length>=4,sent.filter(s=>s.startsWith('go')).join(', '));
  await p.click('#undoBtn'); await p.waitForTimeout(100);
  await p.click('#undoBtn'); ok('đi lại',(await game()).mv.length===0);
  await ai('both'); ok('máy tự đánh hai bên',await wait(()=>JSON.parse(localStorage.getItem('ct-game')).mv.length>=4,null,30000)); await ai('none');
  e.old=true; e.kill(); await b.close(); fs.unlinkSync(img); console.log(bad?`${bad} mục rớt`:'Đậu hết'); process.exit(bad?1:0);
})().catch(x=>{console.error(x); process.exit(1);});
