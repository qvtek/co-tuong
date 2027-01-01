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

  await move('e0e1'); ok('nước ngoài sách, engine trả nước',await wait(()=>JSON.parse(localStorage.getItem('ct-game')).mv.length===2)&&sent.some(s=>s.startsWith('go')));
  const g1=await game(); await p.reload(); await p.waitForTimeout(500); const g2=await game();
  ok('mở lại ván cũ',g2.mv.join()===g1.mv.join()&&(await txt('#log')).includes('Tg5.1'),g2.mv.join(' '));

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
  await p.click('#scanOk'); await p.waitForSelector('#scan',{state:'hidden'}); await p.waitForTimeout(300); const note=await txt('#toast'); await p.click('#suDone'); await p.waitForTimeout(200);
  ok('quét bàn cờ từ ảnh',(await game()).base.split(' ')[0]===F.split(' ')[0],note+' '+(await game()).base.split(' ')[0]);

  // bàn nằm ngang, chụp hơi xéo: kéo bằng CSS rồi chụp lại
  await fen(F); await p.waitForTimeout(3000); await p.addStyleTag({content:'#board.xeo{transform:perspective(900px) rotateX(18deg) rotate(90deg) scale(.6)}'});
  await p.evaluate(()=>document.querySelector('#board').classList.add('xeo')); const box=await p.locator('#board').boundingBox(), img2=path.join(os.tmpdir(),'ban-co-ngang.png');
  await p.screenshot({path:img2,clip:{x:Math.max(0,box.x-10),y:Math.max(0,box.y-10),width:box.width+20,height:box.height+20}}); await p.evaluate(()=>document.querySelector('#board').classList.remove('xeo'));
  await fen('4k4/9/9/9/9/9/9/9/4R4/4K4 b'); await p.setInputFiles('#scanFile',img2); await p.waitForSelector('#scan:not([hidden])'); await p.click('#scanOk'); await p.waitForSelector('#scan',{state:'hidden'});
  await p.waitForTimeout(300); await p.click('#suDone'); await p.waitForTimeout(200); ok('quét bàn nằm ngang, chụp xéo',(await game()).base.split(' ')[0]===F.split(' ')[0],(await game()).base.split(' ')[0]);

  // nước đã rõ thì máy đi luôn, không nghĩ cho hết giờ (đỡ nóng máy)
  await ai('none'); await p.click('#tbMenu'); await p.selectOption('#level','5'); await p.click('#drawerClose'); await fen('3k5/9/9/9/4r4/9/9/9/4R4/5K3 w'); await p.waitForTimeout(500);
  const tn=Date.now(); await p.click('#tbHint'); ok('nước rõ ràng thì máy đi sớm',await wait(()=>JSON.parse(localStorage.getItem('ct-game')).mv.length>=1)&&Date.now()-tn<14000,(await game()).mv[0]+' '+(Date.now()-tn)+' ms');

  // engine chết giữa lúc nghĩ
  await p.click('#tbMenu'); await p.selectOption('#level','4'); await p.selectOption('#bookSel','0'); await p.click('#drawerClose'); await menu('#mNew'); await ai('b');
  const s0=starts; await move('h2e2'); await wait(()=>document.querySelector('#turnChip').textContent.includes('Máy đang nghĩ')); await p.waitForTimeout(300); e.kill('SIGKILL');
  ok('engine chết thì tự mở lại và đi tiếp',await wait(()=>JSON.parse(localStorage.getItem('ct-game')).mv.length===2)&&starts===s0+1,`mở ${starts-s0} lần`);

  await p.click('#tbAn'); ok('phân tích 3 nước',await wait(()=>[...document.querySelectorAll('#anLines .sc')].filter(e=>e.textContent).length===3)); await p.click('#tbAn');
  sent=[]; await p.click('#tbHint'); await wait(()=>JSON.parse(localStorage.getItem('ct-game')).mv.length>=4);
  ok('đi giùm rồi máy trả nước',(await game()).mv.length>=4,sent.filter(s=>s.startsWith('go')).join(', '));
  await p.click('#undoBtn'); await p.waitForTimeout(100);
  await p.click('#undoBtn'); ok('đi lại',(await game()).mv.length===0);
  await ai('both'); ok('máy tự đánh hai bên',await wait(()=>JSON.parse(localStorage.getItem('ct-game')).mv.length>=4,null,30000)); await ai('none');
  // sách khai cuộc
  await p.click('#tbMenu'); await p.selectOption('#bookSel','1'); await p.click('#drawerClose'); await menu('#mNew'); await ai('b'); sent=[]; await move('h2e2');
  ok('Pháo đầu: máy trả nước theo sách, không hỏi engine',await wait(()=>JSON.parse(localStorage.getItem('ct-game')).mv.length===2,null,3000)&&!sent.some(s=>s.startsWith('go')),(await game()).mv.join(' ')+' | '+await txt('#opening'));
  ok('hiện tên khai cuộc',/^Khai cuộc: /.test(await txt('#opening')));
  // tab Khai cuộc: bấm một hàng là đi nước đó
  await ai('none'); await menu('#mNew'); await p.click('#tabBtnBook'); const row=()=>p.evaluate(()=>[...document.querySelectorAll('.bookRow')].map(b=>b.innerText.replace(/\s+/g,' ')));
  const r0=await row(); ok('tab khai cuộc: thế đầu ván',r0.length>=5&&/^P2-5 Pháo đầu/.test(r0[0]),r0.join(' | '));
  await p.click('.bookRow'); await p.waitForTimeout(100); const r1=await row(); ok('tab khai cuộc: bấm hàng thì đi',(await game()).mv.join()==='h2e2'&&r1.length>1&&await txt('#bookName')==='Pháo đầu',r1.join(' | '));
  await p.click('#navPrev'); await p.click('.bookRow'); ok('tab khai cuộc: đang xem lại thì không đi',(await game()).mv.length===1&&/Chỉ đi được/.test(await txt('#toast'))); await p.click('#navNext');
  await fen('4k4/9/9/9/9/9/9/9/4R4/4K4 b'); ok('tab khai cuộc: thế ngoài sách',/không có trong sách/.test(await txt('#bookBox')));
  await fen('rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C2C4/9/RNBAKABNR b'); await ai('r'); await ai('b'); ok('dán thế đầu ván lệch vẫn đi được',await wait(()=>JSON.parse(localStorage.getItem('ct-game')).mv.length===1,null,8000));
  // chỉ nước đi dở: P5.4 mất Pháo không, Đen trả lại bằng X1.1 rồi bỏ mặc Mã
  await ai('none'); await menu('#mNew'); for(const m of ['h2e2','h9g7','e2e6','g7e6','h0g2','i9h9','i0h0'])await move(m);
  await p.click('#tabBtnLog'); await p.click('#rvBtn'); const dang=await txt('#rvBtn'); await wait(()=>document.querySelector('.rvRow'),null,30000);
  const rv=await p.evaluate(()=>[...document.querySelectorAll('.rvRow')].map(b=>b.innerText.replace(/\s+/g,' '))); ok('chỉ nước đi dở',/^Dừng/.test(dang)&&rv.some(x=>/^2\. Đỏ P5\.4 Hớ nặng mất/.test(x)),rv.join(' | '));
  await p.click('.rvRow'); await p.waitForTimeout(150); ok('bấm nước dở thì hiện 2 mũi tên',await p.evaluate(()=>document.querySelectorAll('#arrows .bad').length===1&&document.querySelectorAll('#arrows line').length===2)&&/hớ nặng/.test(await txt('#log')));
  await p.click('#reviewLive'); await move('c9e7'); ok('đi tiếp thì bỏ kết quả cũ',await p.evaluate(()=>document.getElementById('rvBox').hidden&&!document.querySelector('#log .bad')));
  await p.click('#rvBtn'); await p.waitForTimeout(500); await p.click('#rvBtn'); await p.click('#tbAn'); ok('dừng chấm rồi phân tích vẫn chạy',await wait(()=>[...document.querySelectorAll('#anLines .sc')].filter(e=>e.textContent).length===3)); await p.click('#tbAn');
  // nhập biên bản: 5 kiểu viết của cùng một ván phải ra cùng nước
  await ai('none'); const nhap=async v=>{await menu('#mPasteLog'); await p.fill('#modalText',v); await p.click('#modalOk'); await p.waitForTimeout(80); return (await game()).mv.join(' ');}, V5='h2e2 h9g7 h0g2 i9h9 i0h0 b9c7';
  for(const [n,v] of [['chép của app','Cờ Tướng · 26/12/2026\nKhai cuộc: Pháo đầu, Bình phong mã\n1. P2-5   M8.7\n2. M2.3   X9-8\n3. X1-2   M2.3\nKết quả: Hoà\n1. Đỏ P2-5: dở, nên đi B3.1'],['chữ','1. Pháo 2 bình 5, Mã 8 tiến 7; 2. Mã 2 tiến 3, Xe 9 bình 8; 3. Xe 1 bình 2, Mã 2 tiến 3'],['chữ Hán','炮二平五 馬８進７ 馬二進三 車９平８ 車一平二 馬２進３'],['WXF','1. C2=5 H8+7 2. H2+3 R9=8 3. R1=2 H2+3'],['uci',V5]]){
    await menu('#mNew'); const g=await nhap(v); ok('nhập biên bản: '+n,g===V5,g);}
  await menu('#mPasteLog'); await p.fill('#modalText','P2-5 M8.7 X9-1'); await p.click('#modalOk'); const loi=await txt('#modalErr'); await p.click('#modalOk'); ok('nhập biên bản có nước sai',/thứ 3 "X9-1"/.test(loi)&&(await game()).mv.length===2,loi);
  // chấp quân
  await menu('#mNew'); await p.click('#tbMenu'); await p.selectOption('#hcSel','rh'); await p.selectOption('#hcBy','y'); await p.click('#drawerClose');
  ok('Đỏ chấp Xe và Mã',(await game()).base.startsWith('rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/2BAKABNR w'),(await game()).base);
  await ai('b'); await p.click('#tbMenu'); await p.selectOption('#hcSel','h'); await p.selectOption('#hcBy','m'); await p.click('#drawerClose'); await move('h2e2');
  ok('máy chấp 1 Mã, đánh bình thường',(await game()).base.startsWith('rnbakab1r/')&&await wait(()=>JSON.parse(localStorage.getItem('ct-game')).mv.length===2),(await game()).base);
  await p.click('#tbMenu'); await p.selectOption('#hcSel',''); await p.click('#drawerClose'); await menu('#mNew'); ok('bỏ chấp',(await game()).base.startsWith('rnbakabnr/')); await ai('none');
  // bàn cờ không được nhảy: đo vị trí khi máy tự đánh, có phân tích, từ thế đã mất nhiều quân
  await fen('2bak4/4a4/2n1b4/p3p3p/2p3p2/9/P3P3P/2N1C4/4A4/2BAK1B1R w'); await p.setViewportSize({width:360,height:780}); await p.click('#tbAn'); await p.waitForTimeout(300);
  await p.evaluate(()=>{window._pos=new Set(); const f=()=>{const r=document.getElementById('board').getBoundingClientRect(),n=document.getElementById('navbar').getBoundingClientRect(); _pos.add([r.top+scrollY,r.height,n.height].map(Math.round).join('/')); requestAnimationFrame(f);}; f();});
  await ai('both'); await p.waitForTimeout(9000); await ai('none'); const pos=await p.evaluate(()=>[..._pos]); ok('bàn cờ đứng yên khi đánh',pos.length===1,pos.join(' '));
  e.old=true; e.kill(); await b.close(); fs.unlinkSync(img); console.log(bad?`${bad} mục rớt`:'Đậu hết'); process.exit(bad?1:0);
})().catch(x=>{console.error(x); process.exit(1);});
