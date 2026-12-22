(()=>{"use strict";
const $=id=>document.getElementById(id),video=$("camera"),canvas=$("overlay"),ctx=canvas.getContext("2d");
const state={stream:null,facing:"environment",sensor:false,roll:0,pitch:0,filteredRoll:null,filteredPitch:null,lastAt:0,points:[],result:null,beauty:null,timer:null};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=v=>((v+180)%360+360)%360-180;
function toast(s){const e=$("toast");e.textContent=s;e.classList.add("show");clearTimeout(state.timer);state.timer=setTimeout(()=>e.classList.remove("show"),2600)}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,r.width*d);canvas.height=Math.max(1,r.height*d);ctx.setTransform(d,0,0,d,0,0);draw()}
function draw(){
 const r=canvas.getBoundingClientRect(),w=r.width,h=r.height,cx=w/2,cy=h/2,L=Math.min(w,h)*.43;
 ctx.clearRect(0,0,w,h);
 // Thin fixed plumb reference and perpendicular level line.
 ctx.save();ctx.strokeStyle="#f1d78d";ctx.lineWidth=1.6;ctx.shadowColor="#f1d78d";ctx.shadowBlur=6;ctx.beginPath();ctx.moveTo(cx,cy-L);ctx.lineTo(cx,cy+L);ctx.moveTo(cx-L,cy);ctx.lineTo(cx+L,cy);ctx.stroke();ctx.restore();
 if(state.points.length){ctx.save();ctx.strokeStyle="#8ee0ad";ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(state.points[0].x,state.points[0].y);for(let i=1;i<state.points.length;i++)ctx.lineTo(state.points[i].x,state.points[i].y);ctx.stroke();state.points.forEach((p,i)=>{ctx.fillStyle="#8ee0ad";ctx.beginPath();ctx.arc(p.x,p.y,10,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#09251f";ctx.lineWidth=2;ctx.stroke();ctx.fillStyle="#09251f";ctx.font="bold 9px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(["A","K","T"][i],p.x,p.y)});ctx.restore()}
}
function updateGauge(v){
 const angle=clamp(v,-15,15),rotation=angle*3;
 $("gaugeNeedle").style.transform="rotate("+rotation+"deg)";
 const circumference=214,portion=(angle+15)/30;
 $("gaugeActive").style.strokeDashoffset=String(circumference*(1-portion));
 $("angleValue").textContent=Math.abs(v).toFixed(1)+"°";
 $("directionValue").textContent=Math.abs(v)<.35?"Függőleges":v<0?"Balra dől":"Jobbra dől";
}
async function startCamera(){
 if(!navigator.mediaDevices?.getUserMedia){toast("Kamerához HTTPS és támogatott böngésző szükséges.");return}
 stopCamera();try{state.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:state.facing},width:{ideal:1920},height:{ideal:1080}}});video.srcObject=state.stream;await video.play();video.classList.add("active");$("cameraPlaceholder").hidden=true;$("cameraStatus").textContent="ÉLŐ KAMERA";$("startCamera").textContent="✓ Kamera aktív";$("startCamera").disabled=true;$("captureResult").disabled=false;resize();enableSensors()}catch(e){toast("A kamera nem indítható: "+e.message)}
}
function stopCamera(){if(state.stream)state.stream.getTracks().forEach(t=>t.stop());state.stream=null;video.srcObject=null;video.classList.remove("active")}
function enableSensors(){
 if(typeof DeviceOrientationEvent==="undefined"){toast("A készülék nem szolgáltat tájolási adatot.");return}
 const request=typeof DeviceOrientationEvent.requestPermission==="function"?DeviceOrientationEvent.requestPermission():Promise.resolve("granted");
 request.then(permission=>{if(permission!=="granted"){toast("A mozgásérzékelő engedélyezése szükséges.");return}window.addEventListener("deviceorientation",orientation,true);state.sensor=true;$("sensorStatus").textContent="◉ DŐLÉSSZENZOR AKTÍV"}).catch(()=>toast("A mozgásérzékelő nem engedélyezett."))
}
function orientation(e){
 if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
 const b=e.beta*Math.PI/180,g=e.gamma*Math.PI/180,screenAngle=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;
 const gx=-Math.sin(g),gy=Math.sin(b)*Math.cos(g),gz=Math.cos(b)*Math.cos(g);
 const sx=gx*Math.cos(screenAngle)+gy*Math.sin(screenAngle),sy=-gx*Math.sin(screenAngle)+gy*Math.cos(screenAngle);
 const rawRoll=Math.atan2(sx,Math.max(1e-6,Math.abs(sy)))*180/Math.PI;
 const rawPitch=Math.atan2(gz,Math.hypot(sx,sy))*180/Math.PI;
 const now=performance.now(),dt=state.lastAt?Math.min((now-state.lastAt)/1000,.2):.05;state.lastAt=now;
 // Adaptive low-pass: stronger smoothing while still, quicker response to deliberate movement.
 const movement=state.filteredRoll===null?0:Math.abs(wrap(rawRoll-state.filteredRoll))+Math.abs(rawPitch-(state.filteredPitch??rawPitch));
 const tau=movement<1.2?.42:.20,alpha=1-Math.exp(-dt/tau);
 state.filteredRoll=state.filteredRoll===null?rawRoll:state.filteredRoll+wrap(rawRoll-state.filteredRoll)*alpha;
 state.filteredPitch=state.filteredPitch===null?rawPitch:state.filteredPitch+(rawPitch-state.filteredPitch)*alpha;
 state.roll=Math.abs(state.filteredRoll)<.2?0:state.filteredRoll;state.pitch=Math.abs(state.filteredPitch)<.2?0:state.filteredPitch;
 updateGauge(state.roll);$("horizontalValue").textContent=(state.roll<0?"Balra ":"Jobbra ")+Math.abs(state.roll).toFixed(1)+"°";$("verticalValue").textContent=(state.pitch<0?"Előre ":"Hátra ")+Math.abs(state.pitch).toFixed(1)+"°";
 $("sensorStatus").textContent="◉ DŐLÉSSZENZOR AKTÍV"
}
function resetPoints(){state.points=[];state.result=null;$("cameraHint").textContent="Érintsd meg a törzs alját, közepét és tetejét";draw()}
canvas.addEventListener("pointerdown",e=>{if(!video.classList.contains("active"))return;if(state.points.length===3)resetPoints();const r=canvas.getBoundingClientRect();state.points.push({x:clamp(e.clientX-r.left,0,r.width),y:clamp(e.clientY-r.top,0,r.height)});draw();if(state.points.length===1)$("cameraHint").textContent="Alj kijelölve · most a törzs közepe";else if(state.points.length===2)$("cameraHint").textContent="Közép kijelölve · most a törzs teteje";else{const [a,m,t]=state.points,dy=a.y-t.y,dx=t.x-a.x;if(Math.abs(dy)<20){toast("Jelöld ki távolabb egymástól az alját és a tetejét.");resetPoints();return}let tree=wrap(Math.atan2(dx,dy)*180/Math.PI-state.roll);if(tree>90)tree-=180;if(tree< -90)tree+=180;const expected=a.x+(t.x-a.x)*((a.y-m.y)/(a.y-t.y)),bend=Math.abs(m.x-expected);state.result={angle:Math.abs(tree),signed:tree,direction:tree<-.25?"Balra":tree>.25?"Jobbra":"Függőleges",bend};$("cameraHint").textContent="A törzs tengelye kijelölve · "+Math.abs(tree).toFixed(1)+"°"}});
function rateDecoration(){
 const w=160,h=160,c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(video,0,0,w,h);const data=x.getImageData(0,0,w,h).data;let colorful=0,bright=0,total=0;const bins=new Set(),q=[0,0,0,0];
 for(let y=8;y<h-8;y+=3)for(let xx=8;xx<w-8;xx+=3){const i=(y*w+xx)*4,R=data[i],G=data[i+1],B=data[i+2],mx=Math.max(R,G,B),mn=Math.min(R,G,B),sat=mx?(mx-mn)/mx:0;total++;if(sat>.34&&mx>65){colorful++;bins.add((R>>6)+":"+(G>>6)+":"+(B>>6));q[(y>=h/2?2:0)+(xx>=w/2?1:0)]++}if((R+G+B)/3>175)bright++}
 const cr=colorful/total,br=bright/total,cov=q.filter(v=>v>4).length/4,div=Math.min(bins.size/18,1),score=clamp(Math.round(1+9*(.38*Math.min(cr/.22,1)+.22*Math.min(br/.18,1)+.22*cov+.18*div)),1,10);
 const reasons=[];reasons.push(cr>.12?"változatos színek":"visszafogott színvilág");reasons.push(br>.1?"fényes részletek":"kevés világos dísz");reasons.push(cov>.5?"kiegyensúlyozott képi eloszlás":"a színek egyenetlenül oszlanak el");
 state.beauty={score,reason:reasons.join(" · ")};$("beautyScore").textContent=score;$("beautyLabel").textContent=["Visszafogott","Egyszerű","Letisztult","Kedves","Hangulatos","Ünnepi","Látványos","Gazdagon díszített","Ragyogó","Mesés"][score-1];$("beautyDetails").textContent=state.beauty.reason;return state.beauty
}
async function drawShareImage(){
 const out=document.createElement("canvas");out.width=1080;out.height=1350;const g=out.getContext("2d");
 g.fillStyle="#08251d";g.fillRect(0,0,1080,1350);
 const photoY=90,photoH=850,photoW=980;g.save();g.beginPath();g.roundRect(50,photoY,photoW,photoH,30);g.clip();
 const vw=video.videoWidth,vh=video.videoHeight,scale=Math.max(photoW/vw,photoH/vh),sw=photoW/scale,sh=photoH/scale;g.drawImage(video,(vw-sw)/2,(vh-sh)/2,sw,sh,50,photoY,photoW,photoH);g.restore();
 g.strokeStyle="#e6c77b";g.lineWidth=5;g.beginPath();g.roundRect(50,photoY,photoW,photoH,30);g.stroke();
 const pts=state.points;if(pts.length===3){const rect=canvas.getBoundingClientRect(),sx=photoW/rect.width,sy=photoH/rect.height;g.strokeStyle="#a6e6b4";g.lineWidth=7;g.beginPath();g.moveTo(50+pts[0].x*sx,photoY+pts[0].y*sy);g.lineTo(50+pts[1].x*sx,photoY+pts[1].y*sy);g.lineTo(50+pts[2].x*sx,photoY+pts[2].y*sy);g.stroke()}
 const logo=new Image();logo.src="assets/fenyoor-emblem.svg";try{await new Promise((resolve,reject)=>{logo.onload=resolve;logo.onerror=reject}) ;g.drawImage(logo,55,25,70,70)}catch(_){}g.fillStyle="#f7f1df";g.font="bold 54px system-ui";g.fillText("FENYŐŐR",145,65);g.fillStyle="#e6c77b";g.font="bold 32px system-ui";g.fillText("KARÁCSONYFA-MINŐSÍTÉS",55,1010);
 g.fillStyle="#f7f1df";g.font="bold 100px system-ui";g.fillText(state.result?state.result.angle.toFixed(1)+"°":"—",60,1140);
 g.font="bold 38px system-ui";g.fillText(state.result?state.result.direction+" dőlés":"Dőlés nem mérhető",420,1120);
 g.fillStyle="#e6c77b";g.font="bold 88px system-ui";g.fillText((state.beauty?.score??"—")+"/10",60,1260);
 g.fillStyle="#f7f1df";g.font="28px system-ui";g.fillText("DÍSZÍTÉS SZÉPSÉGE",360,1220);
 g.fillStyle="#b7c9bd";g.font="22px system-ui";g.fillText(state.beauty?.reason??"Nincs értékelés",360,1265,{maxWidth:650});
 g.fillStyle="#b7c9bd";g.font="20px system-ui";g.fillText("FenyőŐr · Játékos ünnepi értékelés",55,1320);
 return new Promise(resolve=>out.toBlob(resolve,"image/png"))
}
async function capture(){
 if(!video.classList.contains("active")||video.readyState<2){toast("Előbb indítsd el a kamerát.");return}
 try{rateDecoration();if(state.points.length!==3){toast("A kép előtt jelöld ki a törzs alját, közepét és tetejét.");return}
 const blob=await drawShareImage();if(!blob){toast("A kép nem készíthető el.");return}
 const file=new File([blob],"fenyoor-eredmeny.png",{type:"image/png"});
 if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:"FenyőŐr – karácsonyfa értékelés",text:"A mi karácsonyfánk FenyőŐr értékelése."});}
 else{const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="fenyoor-eredmeny.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);toast("Az eredménykép letöltése elindult.")}
 }catch(e){if(e.name!=="AbortError")toast("A megosztás nem sikerült: "+e.message)}
}
$("startCamera").addEventListener("click",startCamera);$("captureResult").addEventListener("click",capture);
$("flipCamera").addEventListener("click",async()=>{state.facing=state.facing==="environment"?"user":"environment";if(state.stream)await startCamera()});
window.addEventListener("resize",resize);window.addEventListener("orientationchange",()=>setTimeout(resize,200));window.addEventListener("beforeunload",stopCamera);
function initGauge(){const ticks=$("gaugeTicks");for(let i=0;i<=30;i+=5){const angle=(-90+i*6)*Math.PI/180,x1=90+Math.cos(angle)*58,y1=91+Math.sin(angle)*58,x2=90+Math.cos(angle)*65,y2=91+Math.sin(angle)*65;const line=document.createElementNS("http://www.w3.org/2000/svg","line");line.setAttribute("x1",x1);line.setAttribute("y1",y1);line.setAttribute("x2",x2);line.setAttribute("y2",y2);line.setAttribute("stroke","#e6c77b");line.setAttribute("stroke-width",i%10===0?2:1);ticks.appendChild(line)}}
initGauge();resize();updateGauge(0)
})();