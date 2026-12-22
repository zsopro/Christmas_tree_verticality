(() => {
"use strict";
const $=id=>document.getElementById(id),video=$("camera"),canvas=$("overlay"),ctx=canvas.getContext("2d");
const labels=["ALJ","KÖZÉP","TETŐ"];
const state={stream:null,facing:"environment",sensor:false,roll:0,pitch:0,rawRoll:null,rawPitch:null,zeroRoll:null,zeroPitch:null,lastSensorAt:0,stableSamples:[],timer:null,points:[],saved:null};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function toast(s){const e=$("toast");e.textContent=s;e.classList.add("show");clearTimeout(state.timer);state.timer=setTimeout(()=>e.classList.remove("show"),3000)}
function size(){const r=canvas.getBoundingClientRect();return{w:r.width,h:r.height}}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=r.width*d;canvas.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);draw()}
function draw(){
 const{w,h}=size(),cx=w/2,cy=h/2,L=Math.min(w,h)*.43,a=state.roll*Math.PI/180;
 ctx.clearRect(0,0,w,h);ctx.save();
 ctx.strokeStyle="#ffffff38";ctx.lineWidth=1;ctx.setLineDash([4,8]);ctx.beginPath();ctx.moveTo(cx,12);ctx.lineTo(cx,h-12);ctx.moveTo(12,cy);ctx.lineTo(w-12,cy);ctx.stroke();ctx.setLineDash([]);
 const vx=Math.sin(a),vy=Math.cos(a),hx=Math.cos(a),hy=-Math.sin(a);
 ctx.strokeStyle="#f2d58c";ctx.lineWidth=2.5;ctx.shadowColor="#f2d58c";ctx.shadowBlur=9;ctx.beginPath();ctx.moveTo(cx-vx*L,cy-vy*L);ctx.lineTo(cx+vx*L,cy+vy*L);ctx.stroke();
 ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(cx-hx*L,cy-hy*L);ctx.lineTo(cx+hx*L,cy+hy*L);ctx.stroke();ctx.shadowBlur=0;
 if(state.points.length){
  ctx.strokeStyle="#8ee0ad";ctx.lineWidth=3;ctx.shadowColor="#8ee0ad";ctx.shadowBlur=7;ctx.beginPath();ctx.moveTo(state.points[0].x,state.points[0].y);for(let i=1;i<state.points.length;i++)ctx.lineTo(state.points[i].x,state.points[i].y);ctx.stroke();ctx.shadowBlur=0;
  state.points.forEach((p,i)=>{ctx.fillStyle="#8ee0ad";ctx.beginPath();ctx.arc(p.x,p.y,11,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#09251f";ctx.lineWidth=2;ctx.stroke();ctx.fillStyle="#082019";ctx.font="bold 9px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(["A","K","T"][i],p.x,p.y);ctx.fillStyle="#fff";ctx.font="bold 10px sans-serif";ctx.textAlign="left";ctx.fillText(labels[i],p.x+15,p.y-2)})
 }
 ctx.restore()
}
async function startCamera(){
 if(!navigator.mediaDevices?.getUserMedia){toast("A kamerához HTTPS és támogatott böngésző szükséges.");return}
 stopCamera();try{state.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:state.facing},width:{ideal:1920},height:{ideal:1080}}});video.srcObject=state.stream;await video.play();video.classList.add("active");$("cameraPlaceholder").hidden=true;$("cameraStatus").textContent="ÉLŐ KAMERA";$("cameraHint").textContent="Jelöld ki a törzs alját, közepét, majd tetejét";$("startCamera").textContent="✓ Kamera aktív";$("startCamera").disabled=true;resize()}catch(e){toast("A kamera nem indítható: "+e.message)}
}
function stopCamera(){if(state.stream)state.stream.getTracks().forEach(t=>t.stop());state.stream=null;video.srcObject=null;video.classList.remove("active");$("cameraPlaceholder").hidden=false;$("cameraStatus").textContent="KAMERA KÉSZ";$("startCamera").disabled=false;$("startCamera").innerHTML="<span>▣</span> Kamera indítása"}
function wrapAngle(v){return ((v+180)%360+360)%360-180}
function smoothAngle(previous,next,alpha){if(previous===null)return next;return wrapAngle(previous+wrapAngle(next-previous)*alpha)}
function orientation(e){
 if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
 const b=e.beta*Math.PI/180,g=e.gamma*Math.PI/180,a=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;
 const gx=-Math.sin(g),gy=Math.sin(b)*Math.cos(g),gz=Math.cos(b)*Math.cos(g);
 const sx=gx*Math.cos(a)+gy*Math.sin(a),sy=-gx*Math.sin(a)+gy*Math.cos(a);
 const rawRoll=Math.atan2(sx,sy)*180/Math.PI;
 const rawPitch=Math.atan2(gz,Math.hypot(sx,sy))*180/Math.PI;
 const now=performance.now(),dt=state.lastSensorAt?Math.min((now-state.lastSensorAt)/1000,.25):.1;state.lastSensorAt=now;
 // Időállandós EMA-szűrés: a kézremegés gyors komponenseit tompítja.
 const alpha=1-Math.exp(-dt/.48);
 state.rawRoll=smoothAngle(state.rawRoll,rawRoll,alpha);
 state.rawPitch=smoothAngle(state.rawPitch,rawPitch,alpha);
 state.stableSamples.push({t:now,r:state.rawRoll,p:state.rawPitch});
 state.stableSamples=state.stableSamples.filter(s=>now-s.t<1200);
 if(state.zeroRoll===null||state.zeroPitch===null){
  $("sensorStatus").textContent="◉ Érzékelő aktív · kalibrálás szükséges";
  $("horizontalValue").textContent="Kalibrálás szükséges";$("verticalValue").textContent="Kalibrálás szükséges";
  return;
 }
 let roll=wrapAngle(state.rawRoll-state.zeroRoll),pitch=wrapAngle(state.rawPitch-state.zeroPitch);
 // Kis amplitúdójú maradék szenzorzaj elnyomása.
 if(Math.abs(roll)<.25)roll=0;if(Math.abs(pitch)<.25)pitch=0;
 state.roll=roll;state.pitch=pitch;
 const rs=state.stableSamples.map(s=>wrapAngle(s.r-state.rawRoll));
 const ps=state.stableSamples.map(s=>s.p-state.rawPitch);
 const spread=Math.max(Math.max(...rs)-Math.min(...rs),Math.max(...ps)-Math.min(...ps));
 const stable=state.stableSamples.length>=6&&spread<.9;
 $("sensorStatus").textContent=stable?"◉ Érzékelő aktív · stabil":"◉ Érzékelő aktív · bemozdulás";
 $("horizontalValue").textContent=(roll<0?"Balra ":"Jobbra ")+Math.abs(roll).toFixed(1)+"°";
 $("verticalValue").textContent=(pitch<0?"Előre ":"Hátra ")+Math.abs(pitch).toFixed(1)+"°";
 draw()
}
function calibrateSensors(){
 if(!state.sensor||state.rawRoll===null||state.rawPitch===null){toast("Előbb engedélyezd a dőlésérzékelőt.");return}
 const now=performance.now(),samples=state.stableSamples.filter(s=>now-s.t<900);
 if(samples.length<5){toast("Tartsd mozdulatlanul a telefont, majd próbáld újra.");return}
 const meanAngle=arr=>Math.atan2(arr.reduce((s,v)=>s+Math.sin(v*Math.PI/180),0),arr.reduce((s,v)=>s+Math.cos(v*Math.PI/180),0))*180/Math.PI;
 const rr=meanAngle(samples.map(s=>s.r)),pp=samples.reduce((s,v)=>s+v.p,0)/samples.length;
 const dev=Math.max(...samples.map(s=>Math.abs(wrapAngle(s.r-rr))),...samples.map(s=>Math.abs(s.p-pp)));
 if(dev>1.2){toast("A telefon még mozog. Tartsd stabilan legalább egy másodpercig.");return}
 state.zeroRoll=rr;state.zeroPitch=pp;state.roll=0;state.pitch=0;
 $("sensorStatus").textContent="◉ Kalibrálva · stabil";
 $("horizontalValue").textContent="0.0°";$("verticalValue").textContent="0.0°";
 $("calibrateSensors").textContent="✓ Újrakalibrálás";
 draw();toast("Nullpont rögzítve. A telefont a mérés alatt tartsd függőlegesen.")
}
async function sensors(){
 try{if(typeof DeviceOrientationEvent==="undefined"){toast("Ezen az eszközön nem érhető el a dőlésérzékelő.");return}
 if(typeof DeviceOrientationEvent.requestPermission==="function"&&await DeviceOrientationEvent.requestPermission()!=="granted"){toast("Az érzékelő engedélyezése nem sikerült.");return}
 window.removeEventListener("deviceorientation",orientation,true);window.addEventListener("deviceorientation",orientation,true);state.sensor=true;$("sensorStatus").textContent="◉ Dőlésérzékelő aktív";$("enableSensors").textContent="✓ Érzékelő aktív";toast("Érzékelő aktív. Mozgasd meg óvatosan a telefont mindkét tengelyen.")
 }catch(e){toast("Az érzékelő nem engedélyezhető: "+e.message)}
}
function measure(){
 if(state.points.length!==3)return;
 const [bottom,middle,top]=state.points;
 const dx=top.x-bottom.x,dy=bottom.y-top.y;
 if(Math.abs(dy)<30){toast("Az alsó és felső pont legyen jól elkülöníthető.");return}
 let t=Math.atan2(dx,dy)*180/Math.PI-state.roll;t=((t+180)%360+360)%360-180;if(t>90)t-=180;if(t< -90)t+=180;
 const abs=Math.abs(t),dir=t<-.15?"balra":t>.15?"jobbra":"függőleges";
 const expectedX=bottom.x+(top.x-bottom.x)*((bottom.y-middle.y)/(bottom.y-top.y));
 const bend=Math.abs(middle.x-expectedX);
 $("angleValue").textContent=abs.toFixed(1);$("horizontalValue").textContent=(t<0?"Balra ":"Jobbra ")+abs.toFixed(1)+"°";
 $("directionValue").textContent=abs<1?"✓ Szinte tökéletesen függőleges":dir==="balra"?"← Balra dől":"Jobbra dől →";
 $("resultStatus").textContent=abs<1?"Pontos beállítás":abs<3?"Kis eltérés":"Beállítás szükséges";
 $("meterNeedle").style.left=(50+clamp(t,-12,12)/24*48)+"%";
 $("cameraHint").textContent="3 pontos tengelymérés kész · középeltérés: "+bend.toFixed(1)+" px";
 state.saved={angle:abs,direction:dir,bend};draw()
}
function resetPoints(){state.points=[];state.saved=null;$("angleValue").textContent="—";$("horizontalValue").textContent="—°";$("directionValue").textContent="Még nincs mérés";$("resultStatus").textContent="Várakozás";$("meterNeedle").style.left="50%";$("cameraHint").textContent="Jelöld ki sorrendben a törzs alját, közepét és tetejét";draw()}
canvas.addEventListener("pointerdown",e=>{
 if(!video.classList.contains("active")){toast("Először indítsd el a kamerát.");return}
 if(state.points.length>=3)resetPoints();
 const r=canvas.getBoundingClientRect();state.points.push({x:clamp(e.clientX-r.left,0,r.width),y:clamp(e.clientY-r.top,0,r.height)});
 draw();if(state.points.length===1)$("cameraHint").textContent="Alj kijelölve · most érintsd meg a törzs közepét";else if(state.points.length===2)$("cameraHint").textContent="Közép kijelölve · most érintsd meg a törzs tetejét";else measure()
});
function rateDecoration(){
 if(!video.classList.contains("active")||video.readyState<2){toast("Előbb indítsd el a kamerát, és legyen látható a fa.");return}
 const w=160,h=160,c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d",{willReadFrequently:true});
 try{x.drawImage(video,0,0,w,h);const data=x.getImageData(0,0,w,h).data;let colorful=0,bright=0;const bins=new Set(),quadrants=[0,0,0,0];let total=0;
 for(let y=8;y<h-8;y+=3)for(let xx=8;xx<w-8;xx+=3){const i=(y*w+xx)*4,R=data[i],G=data[i+1],B=data[i+2],max=Math.max(R,G,B),min=Math.min(R,G,B),sat=max?((max-min)/max):0,lum=(R+G+B)/3;total++;
 if(sat>.34&&max>65){colorful++;bins.add(Math.floor(R/64)+":"+Math.floor(G/64)+":"+Math.floor(B/64));quadrants[(y>=h/2?2:0)+(xx>=w/2?1:0)]++}
 if(lum>175)bright++
 }
 const colorRatio=colorful/total,brightRatio=bright/total,coverage=quadrants.filter(v=>v>4).length/4,diversity=Math.min(bins.size/18,1);
 const raw=1+9*(.38*Math.min(colorRatio/.22,1)+.22*Math.min(brightRatio/.18,1)+.22*coverage+.18*diversity);
 const score=clamp(Math.round(raw),1,10);
 $("beautyScore").innerHTML=score+'<small>/10</small>';$("beautyFill").style.width=(score*10)+"%";
 $("beautyLabel").textContent=["Visszafogott","Egyszerű","Letisztult","Kedves","Hangulatos","Ünnepi","Látványos","Gazdagon díszített","Ragyogó","Mesés"][score-1];
 $("beautyDetails").textContent="Színváltozatosság: "+Math.round(colorRatio*100)+"% · fényes képrészletek: "+Math.round(brightRatio*100)+"% · színeloszlás: "+Math.round(coverage*100)+"%. Játékos képelemzési becslés, nem emberi ízlésítélet.";
 }catch(e){toast("A díszítés képe most nem értékelhető: "+e.message)}
}
$("startCamera").addEventListener("click",startCamera);$("enableSensors").addEventListener("click",sensors);$("calibrateSensors").addEventListener("click",calibrateSensors);
$("flipCamera").addEventListener("click",async()=>{state.facing=state.facing==="environment"?"user":"environment";if(state.stream)await startCamera();else toast("A kamera a következő indításkor vált.")});
$("resetPoints").addEventListener("click",resetPoints);
$("saveResult").addEventListener("click",()=>{if(!state.saved){toast("Előbb végezz el egy mérést.");return}const s="Karácsonyfa dőlése: "+state.saved.angle.toFixed(1)+"° ("+state.saved.direction+"), középeltérés: "+state.saved.bend.toFixed(1)+" px";if(navigator.share)navigator.share({title:"FenyőŐr mérés",text:s}).catch(()=>{});else if(navigator.clipboard?.writeText)navigator.clipboard.writeText(s).then(()=>toast("Eredmény a vágólapra került."));else toast(s)});
$("rateDecoration").addEventListener("click",rateDecoration);
window.addEventListener("resize",resize);window.addEventListener("orientationchange",()=>setTimeout(resize,250));window.addEventListener("beforeunload",stopCamera);resize();
})();