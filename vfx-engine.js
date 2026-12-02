(() => {
  "use strict";
  // Independent landing-VFX layer: each preset has its own motion grammar.
  const names = ["face","top","bottom","left","right","center","spiral","scatter","scan","wave","zoom","curtain","fade","matrix","diagonal"];
  const canvas = document.createElement("canvas");
  canvas.id = "landing-vfx-layer";
  Object.assign(canvas.style, {position:"fixed",inset:"0",width:"100%",height:"100%",pointerEvents:"none",zIndex:"2"});
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  let dpr = 1, w = 0, h = 0, active = "face", started = performance.now(), running = false;
  let particles = [];
  const rand = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function launch(mode) {
    active = names.includes(mode) ? mode : "face";
    started = performance.now(); running = true;
    particles = Array.from({length:100}, (_,i) => ({
      x:rand(i+13)*w, y:rand(i+91)*h, a:rand(i+33)*Math.PI*2,
      s:1+rand(i+77)*3, d:0.3+rand(i+121)*0.7
    }));
  }
  function line(x1,y1,x2,y2,alpha,width=1) {
    ctx.globalAlpha=alpha; ctx.lineWidth=width; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  }
  function draw(now) {
    requestAnimationFrame(draw);
    if (!running) return;
    const t=(now-started)/1000, p=Math.min(1,t/3.2), fade=Math.sin(Math.PI*p);
    if (p>=1) { running=false; ctx.clearRect(0,0,w,h); return; }
    ctx.clearRect(0,0,w,h);
    ctx.save(); ctx.strokeStyle="#d6fa72"; ctx.fillStyle="#d6fa72";
    ctx.lineCap="round"; ctx.lineJoin="round";
    const cx=w*.5, cy=h*.46, ease=1-Math.pow(1-p,3);
    switch(active) {
      case "face": {
        const r= Math.min(w,h)*(.04+.38*ease);
        ctx.globalAlpha=.55*fade; ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke();
        line(cx-r-18,cy,cx-r*.55,cy,.7*fade,2); line(cx+r*.55,cy,cx+r+18,cy,.7*fade,2);
        line(cx,cy-r-18,cx,cy-r*.55,.7*fade,2); line(cx,cy+r*.55,cx,cy+r+18,.7*fade,2);
        break;
      }
      case "top": case "bottom": {
        for(let i=0;i<18;i++){const x=(i+.5)*w/18, y=(active==="top"?-80:h+80)+(active==="top"?1:-1)*(h+160)*ease;
          line(x,y,x,y+(active==="top"?1:-1)*(22+rand(i)*65),fade*.55,1+rand(i+9)*2);}
        break;
      }
      case "left": case "right": {
        const dir=active==="left"?1:-1;
        for(let i=0;i<14;i++){const y=(i+.5)*h/14, x=active==="left"?-w+(w*2*ease):w-(w*2*ease);
          line(x,y,x-dir*(40+rand(i)*180),y,fade*.65,1+rand(i+4)*2);}
        break;
      }
      case "center": {
        for(let i=0;i<42;i++){const a=i*Math.PI*2/42, r=ease*Math.max(w,h)*.62;
          line(cx+Math.cos(a)*r*.12,cy+Math.sin(a)*r*.12,cx+Math.cos(a)*r,cy+Math.sin(a)*r,fade*.65,1+rand(i)*2);}
        break;
      }
      case "spiral": {
        ctx.globalAlpha=.75*fade; ctx.beginPath();
        for(let i=0;i<260;i++){const q=i/259, a=q*Math.PI*5+t*1.2, r=q*Math.min(w,h)*.48*ease;
          const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
          if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
        ctx.stroke(); break;
      }
      case "scatter": {
        particles.forEach((a,i)=>{const rr=(.08+ease*.95)*Math.min(w,h)*.55, x=cx+Math.cos(a.a+i)*rr*a.d, y=cy+Math.sin(a.a+i)*rr*a.d;
          ctx.globalAlpha=fade*.7; ctx.beginPath(); ctx.arc(x,y,a.s*(1-p*.5),0,Math.PI*2); ctx.fill();});
        break;
      }
      case "scan": {
        const y=-30+(h+60)*ease; ctx.globalAlpha=.8*fade;
        ctx.fillRect(0,y-2,w,4); ctx.globalAlpha=.12*fade; ctx.fillRect(0,y-24,w,48);
        for(let k=0;k<12;k++) line(0,y+k*9,w,y+k*9,.12*fade);
        break;
      }
      case "wave": {
        for(let band=0;band<5;band++){ctx.globalAlpha=.55*fade;ctx.beginPath();
          for(let x=0;x<=w;x+=8){const y=cy+(band-2)*34+Math.sin(x*.012+t*3+band)*Math.min(90,h*.12)*ease;
            if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}
        break;
      }
      case "zoom": {
        for(let i=0;i<5;i++){const r=(1-ease)*Math.max(w,h)*.75+i*34;
          ctx.globalAlpha=fade*(.65-i*.09);ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();}
        break;
      }
      case "curtain": {
        const gap=w*.5*ease;
        ctx.globalAlpha=.18*fade; ctx.fillRect(0,0,Math.max(0,w/2-gap),h);ctx.fillRect(w/2+gap,0,Math.max(0,w/2-gap),h);
        line(w/2-gap,0,w/2-gap,h,.8*fade,2);line(w/2+gap,0,w/2+gap,h,.8*fade,2);
        break;
      }
      case "fade": {
        particles.forEach((a,i)=>{const y=a.y-(ease*120*a.d),x=a.x+Math.sin(t+a.a)*20;
          ctx.globalAlpha=fade*.45*a.d;ctx.beginPath();ctx.arc(x,y,a.s*2,0,Math.PI*2);ctx.fill();});
        break;
      }
      case "matrix": {
        for(let c=0;c<Math.ceil(w/22);c++){const x=c*22+11,y=((rand(c+7)*h)+t*(180+rand(c+33)*280))%(h+100)-50;
          ctx.globalAlpha=fade*.65;ctx.font="14px monospace";
          for(let j=0;j<7;j++)ctx.fillText("01アイ"+(j%2),x,y-j*19);}
        break;
      }
      case "diagonal": {
        const span=w+h, shift=-h+span*ease;
        for(let i=-h;i<w;i+=42) line(i+shift,0,i+shift-h,h,fade*.55,2);
        break;
      }
    }
    ctx.restore(); ctx.globalAlpha=1;
  }
  resize(); addEventListener("resize",resize); requestAnimationFrame(draw);
  const original=window.setLandingAnimation;
  window.setLandingAnimation=(mode)=>{if(typeof original==="function")original(mode);launch(mode);};
  // Replay re-runs the currently selected effect, even when its preset is unchanged.
  addEventListener("keydown",e=>{if(e.key.toLowerCase()==="r")launch(active);});
  launch(localStorage.getItem("ascii-landing-animation")||"face");
})();