(() => {
  'use strict';
  const slides = [...document.querySelectorAll('.slide')];
  if (slides.length !== 10 || document.querySelector('.visual-panel')) return;
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const palette = {cyan:'#70e7ff',blue:'#779bff',mint:'#7af4bf',red:'#ff8298',amber:'#ffd08d',dark:'#142b43'};
  const W = 680, H = 420;
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let g, time = 0, dx = 0, dy = 0;
  const rgba = (hex, a) => {
    const v = parseInt(hex.slice(1),16);
    return 'rgba('+((v>>16)&255)+','+((v>>8)&255)+','+(v&255)+','+a+')';
  };
  function color(hex, k) {
    const n = parseInt(hex.slice(1),16), c = i => Math.max(0,Math.min(255,Math.round(i*k)));
    return 'rgb('+c((n>>16)&255)+','+c((n>>8)&255)+','+c(n&255)+')';
  }
  function grad(x1,y1,x2,y2,stops){const r=g.createLinearGradient(x1,y1,x2,y2);stops.forEach(([p,c])=>r.addColorStop(p,c));return r}
  function path(points,fill,stroke,width=1){
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
    if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
  }
  function line(points,stroke,width=1,dash=[]){
    g.save();g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=stroke;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.setLineDash(dash);g.stroke();g.restore();
  }
  function circle(x,y,r,fill,stroke,width=1){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
  function ellipse(x,y,rx,ry,fill,stroke,width=1){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
  function round(x,y,w,h,r,fill,stroke,width=1){
    g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
  }
  function glow(x,y,r,c,a=.25){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rgba(c,a));q.addColorStop(1,rgba(c,0));circle(x,y,r,q)}
  function dot(x,y,c,r=3){g.save();g.shadowColor=c;g.shadowBlur=14;circle(x,y,r,c);g.restore()}
  function label(x,y,s,c='#a9c4dc',size=12,align='center'){g.save();g.font='600 '+size+'px "Segoe UI",Arial,sans-serif';g.textAlign=align;g.fillStyle=c;g.fillText(s,x,y);g.restore()}
  function plate(x,y,w=160,d=86,h=14,c=palette.cyan,active=false){
    const a=[x,y-d*.5-h],b=[x+w*.5,y-h],cc=[x,y+d*.5-h],dd=[x-w*.5,y-h],
      br=[b[0],b[1]+h],cr=[cc[0],cc[1]+h],dr=[dd[0],dd[1]+h];
    const edge=rgba(c,active?.80:.36);
    ellipse(x,y+25,w*.58,d*.35,'rgba(0,0,0,.24)');
    path([dd,cc,cr,dr],grad(x-w/2,y-h,x,y+h,[[0,'#152d43'],[1,color(c,.24)]]),edge);
    path([cc,b,br,cr],grad(x,y-h,x+w/2,y+h,[[0,color(c,.34)],[1,'#07131f']]),edge);
    path([a,b,cc,dd],grad(x-w/2,y-d/2-h,x+w/2,y+d/2-h,[[0,active?color(c,.56):'#254359'],[.58,'#183147'],[1,'#0b192c']]),edge);
    path([[x,y-d*.37-h],[x+w*.37,y-h],[x,y+d*.37-h],[x-w*.37,y-h]],rgba(c,.035),rgba(c,active?.48:.17));
    if(active){g.save();g.shadowColor=c;g.shadowBlur=22;line([dd,cc,b],rgba(c,.8),1.7);g.restore()}
  }
  function ground(){
    glow(340,250,280,palette.blue,.12);
    g.save();g.globalAlpha=.32;
    for(let i=-6;i<=6;i++){
      line([[340+i*43-220,180],[340+i*43+220,405]],'#477f9e',.65);
      line([[340+i*43+220,180],[340+i*43-220,405]],'#477f9e',.65);
    }g.restore();
    ellipse(340,320,245,70,'rgba(0,0,0,.18)',rgba(palette.cyan,.12));
    ellipse(340,320,207,53,null,rgba(palette.cyan,.09));
    for(let i=0;i<29;i++){
      let x=30+((i*117.77)%620),y=34+((i*99.13)%320),a=.14+.19*(Math.sin(time*1.5+i)+1)/2;
      circle(x,y,i%5===0?1.8:1,rgba(palette.cyan,a));
    }
  }
  function beam(x1,y1,x2,y2,c,active=false,phase=0){
    line([[x1,y1],[x2,y2]],rgba(c,active?.62:.22),active?2:1.1,[5,6]);
    if(active){const p=((time*.45+phase)%1+1)%1;dot(x1+(x2-x1)*p,y1+(y2-y1)*p,c,4)}
  }
  function pedestal(x,y,c,active=false,size=126){
    glow(x,y+6,85,c,active?.20:.07);plate(x,y,size,size*.53,14,c,active);
  }
  function shield(x,y,s,c=palette.cyan,active=true){
    g.save();g.translate(x,y);g.scale(s,s);
    glow(0,0,76,c,active?.24:.1);
    function drawShield(offX,offY,fill,stroke,w){g.beginPath();g.moveTo(offX,offY-52);g.lineTo(offX+42,offY-35);g.lineTo(offX+36,offY+8);g.quadraticCurveTo(offX+24,offY+32,offX,offY+51);g.quadraticCurveTo(offX-24,offY+32,offX-36,offY+8);g.lineTo(offX-42,offY-35);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
    drawShield(8,5,'#142235',rgba(c,.45),1);
    drawShield(0,0,grad(-48,-60,47,50,[[0,color(c,.91)],[.4,color(c,.44)],[1,'#0b2841']]),rgba(c,active?.95:.6),2);
    g.save();g.shadowColor=c;g.shadowBlur=active?17:4;line([[-21,1],[-5,17],[24,-16]],'#e9fdff',5);g.restore();
    g.restore();
  }
  function server(x,y,s,c=palette.blue,active=true){
    g.save();g.translate(x,y);g.scale(s,s);glow(0,-42,80,c,active?.16:.05);
    path([[-45,-113],[15,-133],[55,-109],[-6,-89]],grad(-45,-133,55,-87,[[0,color(c,.72)],[1,'#203752']]),rgba(c,.65),1.5);
    path([[-45,-113],[-6,-89],[-6,8],[-45,-16]],'#14243b',rgba(c,.45));
    path([[-6,-89],[55,-109],[55,-13],[-6,8]],grad(-7,-95,55,-10,[[0,'#31526e'],[1,'#0a1b2c']]),rgba(c,.5));
    for(let i=0;i<4;i++){let z=i*21;path([[1,-81+z],[47,-96+z],[47,-83+z],[1,-67+z]],'rgba(1,8,17,.6)',rgba(c,.24));line([[7,-76+z],[35,-85+z]],rgba(c,.36),2);dot(43,-86+z,active?c:'#536a7f',2.1)}
    g.restore();
  }
  function cloud(x,y,s,c=palette.cyan,active=true){
    g.save();g.translate(x,y);g.scale(s,s);glow(0,0,110,c,active?.19:.09);
    function shape(ox,oy,fill,stroke,w){g.beginPath();g.moveTo(-58+ox,30+oy);g.bezierCurveTo(-83+ox,30+oy,-96+ox,4+oy,-80+ox,-15+oy);g.bezierCurveTo(-72+ox,-31+oy,-57+ox,-36+oy,-39+ox,-28+oy);g.bezierCurveTo(-32+ox,-76+oy,27+ox,-83+oy,48+ox,-37+oy);g.bezierCurveTo(82+ox,-42+oy,102+ox,-12+oy,90+ox,10+oy);g.bezierCurveTo(85+ox,23+oy,73+ox,30+oy,54+ox,30+oy);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
    shape(8,8,'#0c2039',rgba(c,.35),1);
    shape(0,0,grad(-80,-65,72,34,[[0,color(c,.71)],[.47,color(c,.36)],[1,'#152b47']]),rgba(c,.9),2);
    g.restore();
  }
  function lock(x,y,s,c=palette.cyan,active=true){
    g.save();g.translate(x,y);g.scale(s,s);glow(0,0,76,c,active?.22:.08);
    g.beginPath();g.moveTo(-24,-9);g.lineTo(-24,-30);g.bezierCurveTo(-24,-68,24,-68,24,-30);g.lineTo(24,-9);g.lineWidth=12;g.strokeStyle=grad(-25,-65,25,-10,[[0,'#d8f8ff'],[.4,color(c,.9)],[1,color(c,.5)]]);g.stroke();
    round(-38,-16,81,65,11,'#152a40',rgba(c,.6),1);round(-42,-20,78,65,11,grad(-42,-20,38,48,[[0,color(c,.76)],[1,'#16334c']]),rgba(c,.9),1.8);
    circle(-3,4,8,'#071d2b');round(-6,4,6,18,2,'#071d2b');g.restore();
  }
  function database(x,y,s,c,active=true){
    g.save();g.translate(x,y);g.scale(s,s);glow(0,0,85,c,active?.18:.07);
    const body=grad(-43,0,43,0,[[0,'#112d43'],[.4,color(c,.52)],[1,'#081b2e']]);
    for(let i=3;i>=0;i--){let yy=-48+i*24;g.fillStyle=body;g.fillRect(-43,yy,86,22);ellipse(0,yy+22,43,16,body,rgba(c,.6),1.4);ellipse(0,yy,43,16,grad(-43,yy-16,43,yy+16,[[0,color(c,.69)],[1,'#14283e']]),rgba(c,.75),1.4);dot(27,yy+12,active?c:'#517088',2.5)}
    g.restore();
  }
  function chip(x,y,s,c,active=true){
    g.save();g.translate(x,y);g.scale(s,s);glow(0,0,86,c,active?.2:.08);
    plate(0,25,130,85,13,c,active);
    path([[0,-45],[58,-15],[0,15],[-58,-15]],grad(-60,-46,50,30,[[0,'#31546c'],[1,'#0b2339']]),rgba(c,.7),1.7);
    path([[0,-33],[35,-15],[0,3],[-35,-15]],color(c,.42),rgba(c,.8));
    for(let i=0;i<5;i++){const x0=-44+i*18;line([[x0,-4+Math.abs(x0)*.43],[x0,-4+Math.abs(x0)*.43+17]],rgba(c,.8),2.2);line([[x0,-22-Math.abs(x0)*.38],[x0,-37-Math.abs(x0)*.38]],rgba(c,.65),1.8)}
    circle(0,-15,5,c);g.restore();
  }
  function person(x,y,s,c,active=true){
    g.save();g.translate(x,y);g.scale(s,s);glow(0,-5,80,c,active?.16:.07);
    circle(0,-31,19,grad(-20,-47,20,-16,[[0,color(c,.8)],[1,'#193857']]),rgba(c,.8),1.6);
    g.beginPath();g.moveTo(-37,31);g.lineTo(-33,7);g.quadraticCurveTo(-20,-10,0,-10);g.quadraticCurveTo(20,-10,33,7);g.lineTo(37,31);g.closePath();g.fillStyle=grad(-35,-10,35,30,[[0,color(c,.54)],[1,'#0e253d']]);g.fill();g.strokeStyle=rgba(c,.8);g.lineWidth=1.5;g.stroke();
    g.restore();
  }
  function fingerprint(x,y,s,c,active=true){
    g.save();g.translate(x,y);g.scale(s,s);glow(0,0,80,c,active?.23:.08);
    circle(0,0,57,'#102b3e',rgba(c,.8),2);circle(0,0,50,null,rgba(c,.23));
    g.lineCap='round';g.shadowColor=c;g.shadowBlur=8;
    for(let j=0;j<6;j++){const r=10+j*6;g.beginPath();g.arc(0,5,r,Math.PI*1.03,Math.PI*1.97);g.strokeStyle=rgba(c,.8-j*.06);g.lineWidth=2.2;g.stroke();line([[-r,6],[-r,11+j*3]],rgba(c,.58),2);line([[r,6],[r,11+j*2]],rgba(c,.58),2)}
    g.shadowBlur=0;g.restore();
  }
  function doc(x,y,s,c,active=true){
    g.save();g.translate(x,y);g.scale(s,s);glow(0,0,75,c,active?.18:.06);
    path([[-34,-55],[19,-55],[43,-30],[43,56],[-34,56]],'#0a1c32',rgba(c,.34));
    path([[-42,-60],[13,-60],[37,-35],[37,51],[-42,51]],grad(-42,-60,37,52,[[0,color(c,.75)],[1,'#1c3853']]),rgba(c,.9),1.6);
    path([[13,-60],[13,-35],[37,-35]],rgba(c,.25),rgba(c,.75));
    for(let i=0;i<4;i++){line([[-26,-12+i*13],[17-(i===3?12:0),-12+i*13]],rgba('#ffffff',.6),2.4)}
    g.restore();
  }
  function eye(x,y,s,c,active=true){
    g.save();g.translate(x,y);g.scale(s,s);glow(0,0,76,c,active?.18:.05);
    g.beginPath();g.moveTo(-56,0);g.quadraticCurveTo(0,-70,56,0);g.quadraticCurveTo(0,70,-56,0);g.fillStyle=grad(-56,-42,56,42,[[0,color(c,.7)],[1,'#142b45']]);g.fill();g.strokeStyle=rgba(c,.85);g.lineWidth=2;g.stroke();
    circle(0,0,24,'#0c2235',rgba(c,.85),2);circle(0,0,10,c);circle(-4,-4,3,'#e6fbff');g.restore();
  }
  function backup(x,y,s,c,active=true){
    g.save();g.translate(x,y);g.scale(s,s);database(0,10,.77,c,active);
    g.beginPath();g.arc(19,-8,36,-1.45,.9);g.lineWidth=4;g.strokeStyle=c;g.stroke();path([[48,18],[57,2],[39,4]],c);g.restore();
  }
  function key(x,y,s,c,active=true){
    g.save();g.translate(x,y);g.rotate(-.55);g.scale(s,s);glow(0,0,65,c,active?.2:.08);
    circle(-22,0,23,grad(-45,-23,0,23,[[0,color(c,.9)],[1,'#193856']]),rgba(c,.9),2);circle(-22,0,9,'#071623',rgba(c,.6));
    path([[0,-7],[51,-7],[51,8],[41,8],[41,20],[30,20],[30,8],[19,8],[19,16],[9,16],[9,8],[0,8]],grad(0,-7,50,20,[[0,color(c,.7)],[1,'#1b3954']]),rgba(c,.8),1.5);g.restore();
  }
  function activeNode(x,y,c,i,sel){
    if(i===sel){glow(x,y,72,c,.15);ellipse(x,y,54,23,null,rgba(c,.45),1.4)}
  }
  // Concept artwork: the 3D objects are drawn from original canvas geometry,
  // not static images, so the active stage changes what the illustration shows.
  function responsibility(s){
    const sel=s.active;
    for(let i=0;i<3;i++){const y=308-i*76;plate(340,y,315-i*26,129-i*9,19,[palette.blue,palette.cyan,palette.mint][i],sel===i)}
    server(280,273,.7,palette.blue,sel===0);server(390,265,.7,palette.blue,sel===0);
    chip(340,188,.8,palette.cyan,sel===1);cloud(340,95,.82,palette.mint,sel===2);
    beam(340,125,340,170,palette.mint,sel===2,.2);beam(340,224,340,265,palette.cyan,sel===1,.6);
  }
  function exposure(s){
    const sel=s.active,positions=[[158,188],[520,188],[340,292]],cols=[palette.red,palette.amber,palette.blue];
    for(let i=0;i<3;i++){let [x,y]=positions[i];beam(x,y-30,340,194,cols[i],i===sel,i*.22);pedestal(x,y,cols[i],sel===i,122)}
    glow(340,208,130,palette.cyan,.20);pedestal(340,230,palette.cyan,true,166);shield(340,168,1.05,palette.cyan,true);
    key(158,133,.9,cols[0],sel===0);database(520,135,.73,cols[1],sel===1);chip(340,261,.76,cols[2],sel===2);
  }
  function zeroTrust(s){
    const sel=s.active, xs=[154,340,526], cols=[palette.cyan,palette.mint,palette.blue];
    xs.forEach((x,i)=>{pedestal(x,282,cols[i],i===sel,148);if(i<2)beam(x+55,224,xs[i+1]-55,224,cols[i],i<=sel,.3*i)});
    person(154,203,1,cols[0],sel===0);
    lock(340,202,1,cols[1],sel===1);eye(526,202,1.02,cols[2],sel===2);
    if(sel===2){g.save();g.globalAlpha=.8;ellipse(526,202,82,59,null,rgba(cols[2],.45),1.3);g.restore()}
    label(154,316,'REQUEST',cols[0],11);label(340,316,'CONTROL',cols[1],11);label(526,316,'REASSESS',cols[2],11);
  }
  function lifecycle(s){
    const sel=s.active, xs=[150,340,530],cols=[palette.blue,palette.cyan,palette.mint];
    xs.forEach((x,i)=>pedestal(x,280,cols[i],sel===i,143));
    beam(200,217,290,217,palette.cyan,sel===1);beam(390,217,478,217,palette.cyan,sel!==0,.4);
    database(150,204,1,cols[0],sel===0);lock(340,205,1.1,cols[1],sel===1);chip(530,214,.98,cols[2],sel===2);
    if(sel===1){g.save();g.shadowColor=palette.cyan;g.shadowBlur=15;for(let i=0;i<4;i++){let t=(time*.4+i*.25)%1;dot(211+258*t,248-Math.sin(t*Math.PI)*60,palette.cyan,3.2)}g.restore()}
    label(150,314,'STORAGE',cols[0],11);label(340,314,'TRANSFER',cols[1],11);label(530,314,'PROCESSING',cols[2],11);
  }
  function identity(s){
    const done=s.states;
    glow(340,211,160,palette.mint,.13);
    pedestal(340,300,palette.cyan,done.some(Boolean),190);
    fingerprint(340,185,1.5,palette.cyan,done[0]);
    const a=[155,218], b=[525,218];
    beam(a[0],a[1],285,190,palette.mint,done[1],.2);beam(b[0],b[1],395,190,palette.blue,done[2],.4);
    pedestal(a[0],a[1]+35,palette.mint,done[1],110);lock(a[0],a[1]-26,.82,palette.mint,done[1]);
    pedestal(b[0],b[1]+35,palette.blue,done[2],110);eye(b[0],b[1]-25,.76,palette.blue,done[2]);
    if(done.every(Boolean))shield(340,185,.58,palette.mint,true);
  }
  function governance(s){
    const sel=s.active,p=[[340,119],[164,267],[516,267]],cs=[palette.blue,palette.cyan,palette.mint];
    for(let i=0;i<3;i++){
      let [x,y]=p[i],n=p[(i+1)%3];beam(x,y+16,n[0],n[1]+16,cs[i],sel===i,i*.3);pedestal(x,y+39,cs[i],sel===i,116);
    }
    doc(340,101,.78,cs[0],sel===0);eye(164,242,.78,cs[1],sel===1);shield(516,236,.79,cs[2],sel===2);
    ellipse(340,264,83,36,null,rgba(palette.cyan,.23),1.4);label(340,257,'CONTROL',palette.cyan,13);label(340,275,'EVIDENCE', '#8caec8',11);
  }
  function posture(s){
    const sel=s.active,cs=[palette.red,palette.amber,palette.mint],p=[[245,163],[465,205],[350,295]];
    glow(340,230,195,palette.cyan,.15);
    for(let r=52;r<190;r+=40)ellipse(340,228,r,r*.64,null,rgba(palette.cyan,.19));
    line([[128,228],[552,228]],rgba(palette.cyan,.18));line([[340,98],[340,357]],rgba(palette.cyan,.18));
    g.save();g.translate(340,228);g.scale(1,.64);const theta=time*.8;g.beginPath();g.moveTo(0,0);g.arc(0,0,192,theta-.75,theta);g.closePath();g.fillStyle=rgba(palette.cyan,.10);g.fill();line([[0,0],[192*Math.cos(theta),192*Math.sin(theta)]],rgba(palette.cyan,.72),1.5);g.restore();
    p.forEach(([x,y],i)=>{glow(x,y,sel===i?45:25,cs[i],.30);circle(x,y,sel===i?16:10,rgba(cs[i],.16),rgba(cs[i],.75),1.7);dot(x,y,cs[i],4.5);if(sel===i){let r=16+(time*24%23);circle(x,y,r,null,rgba(cs[i],.5*(1-(r-16)/23)),2)}});
    server(157,317,.52,palette.blue,false);cloud(523,315,.49,palette.cyan,false);
  }
  function recovery(s){
    const sel=s.active,cs=[palette.cyan,palette.amber,palette.mint,palette.blue],p=[[135,238],[273,238],[411,238],[549,238]];
    p.forEach(([x,y],i)=>{pedestal(x,y+40,cs[i],i===sel,113);if(i<3)beam(x+48,y+5,p[i+1][0]-48,y+5,cs[i],i===sel,.25*i)});
    eye(135,196,.72,cs[0],sel===0);shield(273,194,.78,cs[1],sel===1);backup(411,197,.76,cs[2],sel===2);doc(549,194,.68,cs[3],sel===3);
    p.forEach(([x,y],i)=>label(x,y+75,'0'+(i+1),cs[i],13));
  }
  function closing(s){
    const n=s.states.filter(Boolean).length;
    glow(340,214,155,palette.cyan,.16);pedestal(340,311,palette.mint,n===5,256);
    cloud(340,176,1.15,palette.blue,true);
    const colors=[palette.cyan,palette.mint,palette.blue,palette.amber,palette.cyan];
    const p=[[159,230],[246,117],[340,82],[434,117],[521,230]];
    p.forEach(([x,y],i)=>{beam(x,y,340,197,colors[i],s.states[i],i*.16);glow(x,y,30,colors[i],s.states[i]?.23:.07);circle(x,y,19,rgba(colors[i],s.states[i]?.24:.06),rgba(colors[i],s.states[i]?.92:.3),1.7);label(x,y+5,s.states[i]?'✓':String(i+1),s.states[i]?'#eaffff':'#a1b5cb',14)});
    shield(340,189,.83,n===5?palette.mint:palette.cyan,true);
    label(340,345,n+' / 5 CONTROLS SELECTED',n===5?palette.mint:'#a1c8e5',12);
  }
  const specs = {
    1:{title:'Cloud responsibility stack',selector:'[data-service]',mode:'single',draw:responsibility,
      pins:[['IaaS',23,75,'Infrastructure as a service','The provider manages the infrastructure; customers typically manage the operating system, applications, data and access.'],['PaaS',76,50,'Platform as a service','The provider also manages the platform and operating system; customers manage their application and data.'],['SaaS',24,25,'Software as a service','The provider manages the application platform, while customer responsibilities still include data, identity and configuration.']]},
    2:{title:'Cloud exposure map',selector:'[data-risk]',mode:'single',draw:exposure,
      pins:[['Identity',23,43,'Compromised identity','Use phishing-resistant authentication and review unusual access.'],['Configuration',77,43,'Misconfiguration','Restrict exposed storage and verify least-privilege settings.'],['Application',50,81,'Application risk','Manage vulnerabilities and review dependencies before deploying.']]},
    3:{title:'Zero Trust access path',selector:'[data-zt]',mode:'single',draw:zeroTrust,
      pins:[['Verify',23,82,'Verify identity and context','The request must establish identity and trusted device context.'],['Authorize',50,82,'Grant least privilege','The gate grants only the required resource access.'],['Monitor',77,82,'Continuously reassess','The decision can change as the user, device or risk changes.']]},
    4:{title:'Data protection lifecycle',selector:'[data-life]',mode:'single',draw:lifecycle,
      pins:[['At rest',22,82,'At rest','Protect storage and backups with encryption and controlled keys.'],['In transit',50,82,'In transit','Protected connections help safeguard data moving between services.'],['In use',78,82,'In use','Limit access during processing and consider confidential computing.']]},
    5:{title:'Identity control system',selector:'.identity-row',mode:'multi',draw:identity,
      pins:[['MFA',50,24,'Authenticate strongly','Select phishing-resistant authentication as a control.'],['Least privilege',23,76,'Grant less access','Select role-based access and time-limited permissions.'],['Review',77,76,'Review continuously','Select regular access reviews and prompt account removal.']]},
    6:{title:'Continuous compliance cycle',selector:null,mode:'single',draw:governance,
      pins:[['Obligations',50,23,'Know the obligations','Translate legal, contractual and policy requirements into specific cloud controls.'],['Observe',23,83,'Make controls observable','Retain audit evidence, classify data, and assign ownership.'],['Remediate',77,83,'Close the loop','Resolve exceptions and validate controls with the responsible teams.']]},
    7:{title:'Posture management radar',selector:'[data-alert]',mode:'single',draw:posture,
      pins:[['Exposed storage',32,32,'Exposed sensitive storage','Illustrative critical finding: assess the sensitive data and restrict unintended access.'],['IAM access',78,47,'Excessive IAM permission','Illustrative review: reduce unnecessary privileges and verify the business need.'],['Resource tags',51,81,'Missing resource tags','Illustrative routine finding: improve ownership and accountability metadata.']]},
    8:{title:'Incident response and recovery',selector:'[data-step]',mode:'single',draw:recovery,
      pins:[['Detect',20,85,'Detect and triage','Confirm the issue, assess impact and contact the response owner.'],['Contain',40,85,'Contain and preserve evidence','Limit the impact and keep the relevant evidence.'],['Restore',60,85,'Restore verified backups','Validate backups and test recovery against business objectives.'],['Improve',80,85,'Learn and improve','Review lessons, strengthen the controls, and test the updated response plan.']]},
    9:{title:'Critical workload protection',selector:'.checkitem',mode:'multi',draw:closing,
      pins:[['Workloads',23,53,'Critical cloud workloads','Identify the systems that matter to the business.'],['Access',35,25,'Identity and access','Review who and what can reach the workload.'],['Exposure',50,17,'Data exposure','Check unintended access and data protection.'],['Backups',65,25,'Verified backups','Verify the backups and recovery capability.'],['Response',77,53,'Response plans','Review the incident owners and response plans.']]}
  };
  const scenes=[];
  function createPanel(i){
    const spec=specs[i],slide=slides[i],panel=el('div','visual-panel'),scene=el('div','scene');
    const canvas=el('canvas','visual-canvas');canvas.setAttribute('role','img');canvas.setAttribute('aria-label',spec.title+' interactive illustration');
    const caption=el('div','scene-caption'),no=el('span','scene-idx','01'),copy=el('div','scene-copy'),heading=el('strong','',spec.pins[0][3]),desc=el('p','',spec.pins[0][4]);
    caption.setAttribute('aria-live','polite');copy.append(heading,desc);caption.append(no,copy);
    scene.append(canvas,el('span','scene-label',spec.title),el('span','scene-interact','Select a hotspot'));
    panel.append(scene,caption);
    const source=spec.selector?[...slide.querySelectorAll(spec.selector)]:[];
    const state={slide,panel,scene,canvas,ctx:canvas.getContext('2d'),active:0,states:spec.pins.map(()=>false),pointerX:0,pointerY:0,scale:1,ox:0,oy:0,pins:[],signature:'',width:0,height:0,dpr:1};
    if(!state.ctx)return panel;
    function sync(force=false){
      if(spec.selector){
        state.states=source.map(b=>b.getAttribute('aria-pressed')==='true'||b.classList.contains('done'));
        if(spec.mode==='single'){const at=state.states.findIndex(Boolean);if(at>=0)state.active=at;}
      }else{state.states=spec.pins.map((_,j)=>j===state.active);}
      const sig=state.active+':'+state.states.map(Number).join('');
      if(force||sig!==state.signature){
        state.signature=sig;let p=spec.pins[state.active];heading.textContent=p[3];desc.textContent=p[4];no.textContent=String(state.active+1).padStart(2,'0');
        state.pins.forEach((button,j)=>button.setAttribute('aria-pressed',String(spec.mode==='multi'?state.states[j]:state.active===j)));
        if(i===6){const cards=[...slide.querySelectorAll('.grid3 .panel')];cards.forEach((card,j)=>card.classList.toggle('selected',j===state.active))}
        if(!motion&&state.width)render(state,0);
      }
    }
    function activate(j){
      state.active=j;
      if(source[j])source[j].click();
      sync(true);
    }
    spec.pins.forEach((p,j)=>{
      const b=el('button','scene-pin',p[0]);b.type='button';b.setAttribute('aria-label',p[3]+(spec.mode==='multi'?' — toggle control':' — explore'));b.setAttribute('aria-pressed','false');b.title=p[3];
      b.addEventListener('click',()=>activate(j));scene.append(b);state.pins.push(b);
    });
    source.forEach((b,j)=>b.addEventListener('click',()=>{state.active=j;sync(true)}));
    if(source.length){const observe=new MutationObserver(()=>sync());source.forEach(b=>observe.observe(b,{attributes:true,attributeFilter:['class','aria-pressed']}))}
    function resize(){
      const width=scene.clientWidth,height=scene.clientHeight;if(width<1||height<1)return;
      const dpr=Math.min(window.devicePixelRatio||1,2),scale=Math.min(width/W,height/H);
      state.width=width;state.height=height;state.scale=scale;state.ox=(width-W*scale)/2;state.oy=(height-H*scale)/2;state.dpr=dpr;
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      state.pins.forEach((b,j)=>{const p=spec.pins[j];b.style.left=(state.ox+W*p[1]*.01*scale)+'px';b.style.top=(state.oy+H*p[2]*.01*scale)+'px'});
      render(state,motion?performance.now()/1000:0);
    }
    new ResizeObserver(resize).observe(scene);
    scene.addEventListener('pointermove',e=>{if(!motion)return;let r=scene.getBoundingClientRect();state.pointerX=(e.clientX-r.left)/r.width-.5;state.pointerY=(e.clientY-r.top)/r.height-.5});
    scene.addEventListener('pointerleave',()=>{state.pointerX=0;state.pointerY=0});
    canvas.addEventListener('click',e=>{
      const r=scene.getBoundingClientRect();
      if(!r.width||!r.height)return;
      const x=((e.clientX-r.left)*state.width/r.width-state.ox)/state.scale,y=((e.clientY-r.top)*state.height/r.height-state.oy)/state.scale;
      let j=0,best=Infinity;spec.pins.forEach((p,k)=>{let d=(x-W*p[1]/100)**2+(y-H*p[2]/100)**2;if(d<best){best=d;j=k}});
      if(best<140**2)activate(j);
    });
    state.sync=sync;state.resize=resize;state.draw=spec.draw;scenes.push(state);
    // Mount first, then size on the next frame using actual layout measurements.
    requestAnimationFrame(()=>{sync(true);resize()});
    return panel;
  }
  function render(s,t){
    if(!s.ctx||!s.width||!s.height||!s.draw)return;
    g=s.ctx;time=t;dx=s.pointerX;dy=s.pointerY;
    g.setTransform(s.dpr,0,0,s.dpr,0,0);g.clearRect(0,0,s.width,s.height);
    g.save();g.translate(s.ox,s.oy);g.scale(s.scale,s.scale);
    // Soft parallax keeps the visual responsive without moving any controls.
    g.translate(dx*11,dy*9);ground();s.draw(s);g.restore();
  }
  function layout(i,nodes){
    const first=nodes[0],parent=first.parentElement,wrap=el('div','visual-layout reveal'),content=el('div','visual-content'),panel=createPanel(i);
    const delayed=first.style.getPropertyValue('--d');
    if(delayed)wrap.style.setProperty('--d',delayed);
    parent.insertBefore(wrap,first);nodes.forEach(n=>{n.classList.remove('reveal');content.append(n)});wrap.append(content,panel);
  }
  const scope=(i,s)=>slides[i].querySelector(s);
  const nodes=(i,selectors)=>selectors.map(s=>scope(i,s)).filter(Boolean);
  // Retain all original content and the existing interactive controls.
  layout(1,nodes(1,['.split']));
  layout(2,nodes(2,['.grid3','.callout']));
  layout(3,nodes(3,['.flow','.control-row']));
  layout(4,nodes(4,['.grid3','.callout','.footnote']));
  const identityRight=scope(5,'.split').children[1],stat=el('div','identity-stat');
  identityRight.classList.add('identity-visual');
  [...identityRight.children].forEach(n=>stat.append(n));identityRight.append(createPanel(5),stat);
  layout(6,nodes(6,['.grid3','.callout']));
  scope(7,'.radar').replaceWith(createPanel(7));
  layout(8,nodes(8,['.timeline','.timeline-detail','.footnote']));
  const checklist=scope(9,'.checklist'),closingSide=el('div','closing-side reveal');
  checklist.classList.remove('reveal');checklist.parentElement.insertBefore(closingSide,checklist);closingSide.append(createPanel(9),checklist);
  // Cover: the existing animated globe now has functional security-layer hotspots.
  const hero=scope(0,'.hero-visual'),coverDetail=el('div','cover-layer-detail','Core layer: protected data'),coverPins=el('div','cover-pins');
  const coverLayers=[['Data','Core layer: protected data'],['Identity','Access layer: verify every identity'],['Infrastructure','Foundation: protected cloud infrastructure']];
  function selectCover(i){hero.dataset.layer=String(i);coverDetail.textContent=coverLayers[i][1];[...coverPins.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
  coverLayers.forEach(([name],i)=>{const b=el('button','',name);b.type='button';b.addEventListener('click',()=>selectCover(i));coverPins.append(b)});
  coverDetail.setAttribute('aria-live','polite');hero.append(coverDetail,coverPins);selectCover(0);
  hero.querySelector('canvas').addEventListener('click',()=>selectCover((Number(hero.dataset.layer)+1)%3));
  // Responsive fixed-slide fit: the stage never scrolls. Measure unscaled
  // dimensions so the fit remains correct after rotation, resize or fullscreen.
  let fitPending=false;
  function fitSlides(){
    fitPending=false;
    for(const slide of slides){
      const inner=slide.querySelector('.inner');
      if(!inner||!slide.clientWidth||!slide.clientHeight)continue;
      const css=getComputedStyle(slide);
      const verticalGutter=parseFloat(css.getPropertyValue('--fit-gutter-y'))||8;
      const availableHeight=Math.max(1,slide.clientHeight-verticalGutter*2);
      const availableWidth=Math.max(1,slide.clientWidth-12);
      const naturalHeight=Math.max(inner.offsetHeight,inner.scrollHeight,1);
      const naturalWidth=Math.max(inner.offsetWidth,inner.scrollWidth,1);
      const fit=Math.min(1,availableHeight/naturalHeight,availableWidth/naturalWidth);
      inner.style.setProperty('--slide-fit',String(fit));
    }
  }
  function scheduleFit(){
    if(fitPending)return;
    fitPending=true;requestAnimationFrame(fitSlides);
  }
  const fitObserver=new ResizeObserver(scheduleFit);
  fitObserver.observe(document.querySelector('.stage'));
  slides.forEach(slide=>fitObserver.observe(slide.querySelector('.inner')));
  window.addEventListener('resize',scheduleFit,{passive:true});
  document.addEventListener('fullscreenchange',scheduleFit);
  if(window.visualViewport)window.visualViewport.addEventListener('resize',scheduleFit,{passive:true});
  if(document.fonts?.ready)document.fonts.ready.then(scheduleFit);
  scheduleFit();
  let last=0;
  function frame(t){
    if(t-last>33){
      for(const s of scenes){if(s.slide.classList.contains('active')){s.sync();render(s,t/1000)}}
      last=t;
    }
    requestAnimationFrame(frame);
  }
  if(motion)requestAnimationFrame(frame);
  else scenes.forEach(s=>new MutationObserver(()=>{if(s.slide.classList.contains('active'))render(s,0)}).observe(s.slide,{attributes:true,attributeFilter:['class']}));
})();

