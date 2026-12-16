/* The walk: an opt-in, watercolour nature walk. It opens full screen from "Take the walk"
   (or any link with data-walk / #walk...), and scrolling inside it moves a hiker along a trail
   while each part of the homepage unfolds from a signpost. Close it any time (Esc or ×). All scenery is painted at load with layered, deformed
   translucent washes (no image files), so it scales to any screen. */
(function(){
"use strict";
var root=document.getElementById("walk");if(!root)return;
root.hidden=false;
var track=root.querySelector(".wk-track"),isOpen=false,opener=null;
var Q=function(s){return root.querySelector(s)},QA=function(s){return [].slice.call(root.querySelectorAll(s))};
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ---------- seeded randomness ---------- */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var R=rng(7);
function gauss(){return (R()+R()+R()+R()-2)*0.85}
function hexA(hex,a){var n=parseInt(hex.slice(1),16);return "rgba("+(n>>16&255)+","+(n>>8&255)+","+(n&255)+","+a+")"}

/* ---------- watercolour engine: layered, deformed translucent washes ---------- */
function subdivide(pts,maxLen){var out=[];for(var i=0;i<pts.length;i++){var a=pts[i],b=pts[(i+1)%pts.length],d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(d/maxLen));
 for(var k=0;k<n;k++)out.push({x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n,v:a.v==null?0.6+R()*0.9:a.v})}return out}
function deform(pts,depth,v){for(var d=0;d<depth;d++){var nx=[];for(var i=0;i<pts.length;i++){var a=pts[i],b=pts[(i+1)%pts.length],len=Math.hypot(b.x-a.x,b.y-a.y);
 nx.push(a);nx.push({x:(a.x+b.x)/2+gauss()*len*v*a.v,y:(a.y+b.y)/2+gauss()*len*v*a.v,v:a.v*(0.75+R()*0.4)})}pts=nx}return pts}
function fillPoly(ctx,p){ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);for(var i=1;i<p.length;i++)ctx.lineTo(p[i].x,p[i].y);ctx.closePath();ctx.fill()}
function wash(ctx,poly,color,o){o=o||{};var layers=o.layers||18,alpha=o.alpha||.05,v=o.v||.4,seg=o.seg||40;
 var base=deform(subdivide(poly,seg),o.base==null?2:o.base,v);
 ctx.fillStyle=hexA(color,alpha);
 for(var i=0;i<layers;i++){fillPoly(ctx,deform(base,o.depth||2,v*.75))}
 if(o.edge!==false){ctx.strokeStyle=hexA(color,(o.edgeA||.1));ctx.lineWidth=1.2;var e=deform(base,1,v*.5);ctx.beginPath();ctx.moveTo(e[0].x,e[0].y);for(var j=1;j<e.length;j++)ctx.lineTo(e[j].x,e[j].y);ctx.closePath();ctx.stroke()}}
function blob(ctx,cx,cy,r,color,o){var pts=[],n=10;for(var i=0;i<n;i++){var a=i/n*Math.PI*2;pts.push({x:cx+Math.cos(a)*r*(o&&o.sx||1),y:cy+Math.sin(a)*r*(o&&o.sy||1)})}wash(ctx,pts,color,Object.assign({seg:r/2,v:.32},o||{}))}
function mkCanvas(w,h,dpr){var c=document.createElement("canvas");c.width=Math.ceil(w*dpr);c.height=Math.ceil(h*dpr);c.style.width=w+"px";c.style.height=h+"px";var x=c.getContext("2d");x.scale(dpr,dpr);return [c,x]}

/* ridge: smooth random skyline */
function ridgeFn(seed,amp,base,freq,sharp){var r=rng(seed),ph=[r()*9,r()*9,r()*9,r()*9],fr=[1,2.3,4.7,9.1];
 return function(x){var y=0,s=x*freq;y+=Math.sin(s*fr[0]+ph[0])*1;y+=Math.sin(s*fr[1]+ph[1])*.5;y+=Math.sin(s*fr[2]+ph[2])*.22;y+=Math.sin(s*fr[3]+ph[3])*.1;
  if(sharp)y=1-Math.abs(Math.sin(s*1.4+ph[1]))*1.4+y*.6;return base-y*amp}}

/* pine and broadleaf trees */
function pine(ctx,x,y,h,col,lay){var w=h*.36,t=4,p=[{x:x,y:y-h}];for(var i=1;i<=t;i++){var yy=y-h+h*i/t*.92,ww=w*(i/t);p.push({x:x+ww,y:yy});if(i<t)p.push({x:x+ww*.45,y:yy-h*.04})}
 p.push({x:x+w*.12,y:y});p.push({x:x-w*.12,y:y});for(var j=t;j>=1;j--){var yy2=y-h+h*j/t*.92,ww2=w*(j/t);if(j<t)p.push({x:x-ww2*.45,y:yy2-h*.04});p.push({x:x-ww2,y:yy2})}
 wash(ctx,p,col,{layers:lay||7,alpha:.13,v:.22,seg:h/6,base:1,depth:1,edgeA:.18})}
function broad(ctx,x,y,h,col,trunk){ctx.strokeStyle=hexA(trunk,.55);ctx.lineWidth=Math.max(2,h*.05);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+gauss()*2,y-h*.6);ctx.stroke();
 blob(ctx,x,y-h*.66,h*.33,col,{layers:8,alpha:.12,sy:1.15});blob(ctx,x+h*.12,y-h*.78,h*.2,col,{layers:5,alpha:.1})}


/* ---------- layout ---------- */
var W,H,mobile,G,A,HX,trailY,signY,camMax,total=0,plateaus=[],stations=[],dpr,layers=[],lastW=0,lastH=0,built=false;
var stage=Q(".wk-stage"),sky=Q(".wk-sky"),sun=Q(".wk-sun"),dusk=Q(".wk-dusk"),stars=Q(".wk-stars"),hiker=Q(".wk-hiker"),intro=Q(".wk-intro"),hint=Q(".wk-hint"),
 signsLayer=Q(".wk-signs"),map=Q(".wk-map"),bar=Q(".wk-bar"),signEls=QA(".wk-sign"),fire=Q(".wk-fire");

function build(){
 W=root.clientWidth||document.documentElement.clientWidth;H=root.clientHeight||innerHeight;mobile=W<700;lastW=W;lastH=H;R=rng(7);
 stage.style.height=H+"px";
 dpr=Math.min(devicePixelRatio||1,W>900?1:1.5);
 G=Math.max(120,Math.min(200,H*.22));
 A=mobile?.5:.6;HX=mobile?.12:.3;
 trailY=H-G*.5;signY=G*.5+10;
 var cardEls=signEls.filter(function(s){return s.dataset.label});
 camMax=+cardEls[cardEls.length-1].dataset.x-A+0.25;
 stations=[{label:"Trailhead",cam:0}].concat(cardEls.map(function(s){return{label:s.dataset.label,cam:+s.dataset.x-A}}));
 /* scroll plateaus: the walk pauses at each signpost so there's time to read */
 var pos=0;plateaus=[];
 stations.forEach(function(st,i){var d=i===0?.35*H:(i===stations.length-1?.6*H:.8*H);plateaus.push({a:pos,b:pos+d,c:st.cam});pos+=d;if(i<stations.length-1)pos+=(stations[i+1].cam-st.cam)*.95*H});
 total=pos;track.style.height=(total+H)+"px";
 QA(".wk-layer").forEach(function(L){L.innerHTML=""});
 paintClouds();paintFar();paintMid();paintHills();paintWorld();paintFront();paintSun();paintPaper();paintStars();
 layers=QA(".wk-layer").map(function(L){return{el:L,f:+L.dataset.f}});
 signsLayer.style.width=((camMax+1.2)*W)+"px";
 signEls.forEach(function(s){s.style.left=(+s.dataset.x*W)+"px";s.style.bottom=signY+"px";s.querySelector(".wk-post").style.height=Math.max(70,Math.min(130,H*.13))+"px"});
 fire.style.left=(+fire.dataset.x*W)+"px";fire.style.bottom=(G*.42)+"px";
 paintWood();paintCards();paintFire();fitCards();paintIntro();
 hiker.style.left=(HX*W-(mobile?23:28))+"px";hiker.style.top=(trailY-(mobile?70:86))+"px";
 buildMap();built=true;update(true);
 if(pending!=null){var g=pending;pending=null;goTo(g,true)}
}
function addLayer(id,f,top,h){var L=Q(id),w=(camMax*f+1.25)*W,c=mkCanvas(w,h,dpr);c[0].style.top=top+"px";L.appendChild(c[0]);L.style.width=w+"px";return{ctx:c[1],w:w,h:h,top:top}}

function paintClouds(){var l=addLayer(".wk-L-clouds",.05,0,H*.5),n=Math.ceil(l.w/(W*.45));
 for(var i=0;i<n;i++){var x=(i+R()*.6)*W*.45,y=H*(.1+R()*.22),r=W*(.05+R()*.05);blob(l.ctx,x,y,r,"#FFFFFF",{layers:14,alpha:.07,sx:2.4,sy:.55,edge:false});blob(l.ctx,x+r*.9,y+r*.08,r*.7,"#FFFFFF",{layers:10,alpha:.06,sx:2,sy:.5,edge:false})}}

function paintRidge(id,f,seed,amp,base,freq,sharp,col,tint,lay){var top=H*.18,l=addLayer(id,f,top,H-top),fn=ridgeFn(seed,amp,base,freq,sharp),pts=[];
 for(var x=-40;x<=l.w+40;x+=30)pts.push({x:x,y:fn(x)-top});pts.push({x:l.w+40,y:l.h+40});pts.push({x:-40,y:l.h+40});
 wash(l.ctx,pts,col,{layers:lay||20,alpha:.055,v:.35,seg:30});
 if(tint){/* lighter mist band low on the range */var m=[];for(var x2=-40;x2<=l.w+40;x2+=60)m.push({x:x2,y:fn(x2)-top+amp*.9});m.push({x:l.w+40,y:l.h+40});m.push({x:-40,y:l.h+40});wash(l.ctx,m,tint,{layers:10,alpha:.05,v:.3,seg:60,edge:false})}
 return{l:l,fn:fn,top:top}}
function paintFar(){paintRidge(".wk-L-far",.13,11,H*.09,H*.5,1/W*5.2,true,"#9DB3B8","#C9D6D2",22)}
function paintMid(){var o=paintRidge(".wk-L-mid",.3,23,H*.06,H*.6,1/W*4,false,"#7E9A8E","#A9BDA9",20);
 for(var x=0;x<o.l.w;x+=W*.012+R()*W*.02){if(R()<.55)pine(o.l.ctx,x,o.fn(x)-o.top+4,H*(.025+R()*.025),"#5F7F70",4)}}
function paintHills(){var o=paintRidge(".wk-L-hills",.58,37,H*.045,H-G-H*.05,1/W*3,false,"#6E8C68","#93AA82",20),ctx=o.l.ctx;
 for(var x=0;x<o.l.w;x+=W*.008+R()*W*.02){var y=o.fn(x)-o.top+6;if(R()<.7)pine(ctx,x,y,H*(.05+R()*.05),R()<.5?"#3F5F4B":"#4D6E55",5);else broad(ctx,x,y,H*(.05+R()*.03),R()<.5?"#9AAF5E":"#7F9C5C","#6B5A48")}}
function paintWorld(){var top=H*.42,l=addLayer(".wk-L-world",1,top,H-top),ctx=l.ctx,gy=H-G-top,cardXs=signEls.map(function(s){return +s.dataset.x*W});
 /* meadow */
 var m=[];for(var x=-40;x<=l.w+40;x+=40)m.push({x:x,y:gy+Math.sin(x/W*6)*6+gauss()*3});m.push({x:l.w+40,y:l.h+40});m.push({x:-40,y:l.h+40});
 wash(ctx,m,"#8FA36D",{layers:22,alpha:.06,v:.3,seg:40});
 var m2=[];for(var x3=-40;x3<=l.w+40;x3+=60)m2.push({x:x3,y:gy+G*.35+Math.sin(x3/W*4)*8});m2.push({x:l.w+40,y:l.h+40});m2.push({x:-40,y:l.h+40});
 wash(ctx,m2,"#6E8757",{layers:14,alpha:.05,v:.3,seg:60,edge:false});
 /* the trail: a sandy footpath */
 var ty=trailY-top,p=[];for(var x4=-40;x4<=l.w+40;x4+=50)p.push({x:x4,y:ty-G*.07+Math.sin(x4/W*3)*3});for(var x5=l.w+40;x5>=-40;x5-=50)p.push({x:x5,y:ty+G*.09+Math.sin(x5/W*3)*3});
 wash(ctx,p,"#D9C39A",{layers:18,alpha:.09,v:.28,seg:50});
 wash(ctx,p,"#B89A6E",{layers:5,alpha:.05,v:.4,seg:50,edge:false});
 /* trees behind the signs, kept clear of each signpost */
 function clear(x,pad){for(var i=0;i<cardXs.length;i++)if(Math.abs(x-cardXs[i])<pad)return false;return true}
 for(var x6=20;x6<l.w;x6+=W*.03+R()*W*.06){if(!clear(x6,mobile?W*.5:W*.26))continue;var h=H*(.14+R()*.16);if(R()<.62)pine(ctx,x6,gy+4,h,R()<.5?"#2F4A3C":"#3C5A46",8);else broad(ctx,x6,gy+4,h*.8,R()<.4?"#B7B865":"#86A35E","#7A6650")}
 /* wildflower dabs */
 var cols=["#C77E6A","#8E7FB5","#F4EAD2","#D8B65E"];
 for(var k=0;k<l.w/14;k++){var fx=R()*l.w,fy=gy+R()*(G*.9);if(Math.abs(fy-ty)<G*.12)continue;ctx.fillStyle=hexA(cols[k%4],.35+R()*.3);ctx.beginPath();ctx.ellipse(fx,fy,1.5+R()*2.5,1.2+R()*2,R()*3,0,7);ctx.fill()}}
function paintFront(){var top=H-G*.45,l=addLayer(".wk-L-front",1.35,top,G*.45),ctx=l.ctx;ctx.lineCap="round";
 for(var x=0;x<l.w;x+=6+R()*16){var n=3+R()*5|0;for(var j=0;j<n;j++){var h=l.h*(.25+R()*.75);ctx.strokeStyle=hexA(R()<.5?"#3E5A3E":"#56724A",.22+R()*.25);ctx.lineWidth=1.2+R()*2;
  ctx.beginPath();ctx.moveTo(x+j*2,l.h+2);ctx.quadraticCurveTo(x+j*2+gauss()*6,l.h-h*.6,x+j*2+gauss()*14,l.h-h);ctx.stroke()}}}
function paintSun(){var c=sun.getContext("2d");c.clearRect(0,0,160,160);var r=R;R=rng(3);blob(c,80,80,46,"#F2C46B",{layers:16,alpha:.08,v:.22});blob(c,80,80,30,"#F7D98E",{layers:10,alpha:.08,v:.2,edge:false});R=r}
function paintPaper(){var el=Q(".wk-paper");if(el.dataset.done)return;var s=256,t=document.createElement("canvas");t.width=s;t.height=s;var x=t.getContext("2d"),img=x.createImageData(s,s),r=rng(9);
 for(var i=0;i<img.data.length;i+=4){var v=236+r()*19|0;img.data[i]=v;img.data[i+1]=v-2;img.data[i+2]=v-8;img.data[i+3]=255}x.putImageData(img,0,0);
 el.style.backgroundImage="url("+t.toDataURL()+")";el.dataset.done=1}
function paintStars(){stars.innerHTML="";var r=rng(5);for(var i=0;i<70;i++){var e=document.createElement("i");e.style.left=(r()*100)+"%";e.style.top=(r()*100)+"%";e.style.opacity=.3+r()*.7;stars.appendChild(e)}}


/* signs: painted wood boards, posts and paper cards */
function paintTo(el,draw){var w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;var c=mkCanvas(w+16,h+16,1.5);c[1].translate(8,8);draw(c[1],w,h);el.style.backgroundImage="url("+c[0].toDataURL()+")";el.style.backgroundSize=(w+16)+"px "+(h+16)+"px";el.style.backgroundPosition="-8px -8px";el.style.backgroundRepeat="no-repeat"}
function paintWood(){
 QA(".wk-board").forEach(function(b){paintTo(b,function(x,w,h){var p,cl=b.classList,t=14;
  if(cl.contains("wk-r"))p=[{x:0,y:0},{x:w-t,y:0},{x:w,y:h/2},{x:w-t,y:h},{x:0,y:h}];else if(cl.contains("wk-l"))p=[{x:t,y:0},{x:w,y:0},{x:w,y:h},{x:t,y:h},{x:0,y:h/2}];else p=[{x:0,y:0},{x:w,y:0},{x:w,y:h},{x:0,y:h}];
  wash(x,p,"#8A6642",{layers:9,alpha:.2,v:.06,seg:12,base:1,depth:1,edgeA:.35});
  x.strokeStyle="rgba(90,62,38,.25)";x.lineWidth=1;for(var i=0;i<3;i++){var yy=h*(.25+i*.25)+gauss()*2;x.beginPath();x.moveTo(6,yy);x.bezierCurveTo(w*.3,yy+gauss()*3,w*.6,yy+gauss()*3,w-8,yy);x.stroke()}})});
 QA(".wk-blaze").forEach(function(b){paintTo(b,function(x,w,h){blob(x,w/2,h/2,w*.46,"#AE6E57",{layers:10,alpha:.18,v:.12,edgeA:.3})})});
 QA(".wk-post").forEach(function(p){paintTo(p,function(x,w,h){wash(x,[{x:1,y:0},{x:w-1,y:0},{x:w,y:h},{x:0,y:h}],"#6B4D33",{layers:8,alpha:.22,v:.05,seg:10,base:1,depth:1})})})}
function paintCards(){
 QA(".wk-card").forEach(function(c){var was=c.style.transition;c.style.transition="none";c.style.transform="none";
  paintTo(c,function(x,w,h){wash(x,[{x:0,y:0},{x:w,y:0},{x:w,y:h},{x:0,y:h}],"#FBF7EC",{layers:7,alpha:.4,v:.025,seg:20,base:1,depth:1,edgeA:0});
   wash(x,[{x:0,y:0},{x:w,y:0},{x:w,y:h},{x:0,y:h}],"#D9C9A6",{layers:3,alpha:.06,v:.03,seg:20,base:1,depth:1,edgeA:.22})});
  c.style.transform="";c.offsetWidth;c.style.transition=was})}
function paintFire(){[].forEach.call(fire.querySelectorAll("canvas"),function(c){c.remove()});
 var logs=mkCanvas(90,22,1.5);wash(logs[1],[{x:6,y:6},{x:84,y:14},{x:82,y:20},{x:4,y:12}],"#5A3E2A",{layers:6,alpha:.3,v:.05,seg:10,base:1,depth:1});wash(logs[1],[{x:84,y:6},{x:6,y:14},{x:8,y:20},{x:86,y:12}],"#6B4D33",{layers:6,alpha:.3,v:.05,seg:10,base:1,depth:1});
 logs[0].style.animation="none";logs[0].style.transform="translateX(-50%)";
 [["#E9A24B",56,74],["#F6D27A",36,50]].forEach(function(f){var c=mkCanvas(f[1],f[2],1.5),x=c[1],w=f[1],h=f[2];wash(x,[{x:w/2,y:0},{x:w*.82,y:h*.55},{x:w*.7,y:h},{x:w*.3,y:h},{x:w*.18,y:h*.55}],f[0],{layers:10,alpha:.14,v:.15,seg:8,edgeA:.2});c[0].style.bottom="10px";fire.appendChild(c[0])});
 fire.appendChild(logs[0])}
function fitCards(){var head=bar.offsetHeight;signEls.forEach(function(sg){var c=sg.querySelector(".wk-card");if(!c)return;c.style.removeProperty("--fit");
 var below=sg.offsetHeight-c.offsetHeight-14,room=H-signY-below-head-24-14;if(c.offsetHeight>room)c.style.setProperty("--fit",Math.max(.6,room/c.offsetHeight).toFixed(3))})}
function paintIntro(){if(!intro.offsetWidth)return;var ow=intro.querySelector(".wk-iwash");if(ow)ow.remove();var w=intro.offsetWidth,h=intro.offsetHeight,m=90,c=mkCanvas(w+m*2,h+m*2,1),x=c[1],r=R,big=Math.max(w,h)/2;R=rng(21);
 blob(x,m+w/2,m+h/2,big,"#FBF7EC",{layers:26,alpha:.055,v:.3,sx:(w/2+50)/big,sy:(h/2+40)/big,edge:false});
 blob(x,m+w*.45,m+h*.5,big,"#FFFDF6",{layers:12,alpha:.05,v:.25,sx:(w/2+10)/big,sy:(h/2)/big,edge:false});R=r;
 c[0].className="wk-iwash";c[0].style.cssText+=";position:absolute;left:"+(-m)+"px;top:"+(-m)+"px;z-index:-1;pointer-events:none";intro.insertBefore(c[0],intro.firstChild)}

/* trail map */
function buildMap(){QA(".wk-map button").forEach(function(b){b.remove()});
 stations.forEach(function(st,i){var b=document.createElement("button");b.type="button";b.dataset.go=i;b.innerHTML="<i></i><span>"+st.label+"</span>";b.setAttribute("aria-label","Walk to "+st.label);map.appendChild(b)});
 var w=map.clientWidth-12,n=stations.length-1;stations.forEach(function(st,i){var b=map.querySelector('[data-go="'+i+'"]');b.style.left=(6+st.cam/camMax*w)+"px";
  if(i===0){b.style.transform="translateX(-8.5px)";b.style.alignItems="flex-start"}if(i===n){b.style.transform="translateX(calc(-100% + 8.5px))";b.style.alignItems="flex-end"}})}

/* ---------- per frame ---------- */
var skyStops=[[0,"#C7D6DB","#F3DEB7"],[.3,"#A9C6D3","#EAF0E6"],[.6,"#C6CFC4","#F5E6C6"],[.8,"#E3A877","#F4D3A6"],[.92,"#4B4F6E","#D99A72"],[1,"#232C3D","#4A4E62"]];
function mix(a,b,t){var x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);function c(s){return Math.round((x>>s&255)+((y>>s&255)-(x>>s&255))*t)}return"rgb("+c(16)+","+c(8)+","+c(0)+")"}
function skyAt(f){for(var i=0;i<skyStops.length-1;i++){var a=skyStops[i],b=skyStops[i+1];if(f<=b[0]){var t=(f-a[0])/(b[0]-a[0]);return[mix(a[1],b[1],t),mix(a[2],b[2],t)]}}var l=skyStops[skyStops.length-1];return[l[1],l[2]]}
function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
function camAt(s){for(var i=0;i<plateaus.length;i++){var p=plateaus[i];if(s<p.a){var q=plateaus[i-1];return q.c+(p.c-q.c)*ease((s-q.b)/(p.a-q.b))}if(s<=p.b)return p.c}return plateaus[plateaus.length-1].c}
var lastCam=-1,walkT=0,ticking=false;
function update(force){ticking=false;if(!built)return;
 var s=Math.max(0,Math.min(total,root.scrollTop)),cam=camAt(s),f=Math.max(0,Math.min(1,cam/camMax)),moving=Math.abs(cam-lastCam)>.0004;
 if(!moving&&!force)return;
 if(moving&&!force){hiker.classList.add("walking");hiker.classList.toggle("back",cam<lastCam);clearTimeout(walkT);walkT=setTimeout(function(){hiker.classList.remove("walking")},160)}
 lastCam=cam;
 layers.forEach(function(L){L.el.style.transform="translate3d("+(-cam*W*L.f)+"px,0,0)"});
 signsLayer.style.transform="translate3d("+(-cam*W)+"px,0,0)";
 var sk=skyAt(f);sky.style.background="linear-gradient(180deg,"+sk[0]+" 0%,"+sk[1]+" 70%)";
 var sf=Math.min(1,f*1.06),sx=W*(.12+.72*f),sy=H*.62-Math.sin(Math.PI*sf)*H*.48;sun.style.transform="translate3d("+(sx-80)+"px,"+(sy-80)+"px,0)";sun.style.opacity=f>.97?0:1;
 sun.style.filter="hue-rotate("+(-f*18)+"deg) saturate("+(1+f*.4)+")";
 dusk.style.opacity=f<.7?0:Math.min(.5,(f-.7)/.3*.5);
 stars.style.opacity=f<.86?0:Math.min(1,(f-.86)/.12);Q(".wk-L-clouds").style.opacity=f<.72?1:Math.max(0,1-(f-.72)/.16);
 Q(".wk-glow").style.opacity=f>.82?1:0;
 var io=Math.max(0,1-cam/.35);intro.style.opacity=io;intro.style.transform="translate3d("+(-cam*W*.35)+"px,0,0)";hint.style.opacity=Math.max(0,1-cam/.15);
 signEls.forEach(function(el){if(!el.dataset.label)return;el.classList.toggle("open",Math.abs(cam-(+el.dataset.x-A))<.3)});
 var w=map.clientWidth-12;Q(".wk-walked").style.width=(cam/camMax*w)+"px";Q(".wk-me").style.left=(6+cam/camMax*w)+"px";
 var here=0;stations.forEach(function(st,i){if(cam>=st.cam-.3)here=i});
 stations.forEach(function(st,i){var b=map.querySelector('[data-go="'+i+'"]');b.classList.toggle("passed",cam>=st.cam-.02);b.classList.toggle("here",i===here)});
}
root.addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(function(){update()})}},{passive:true});
/* walking to a signpost: the trail map, and links anywhere on the page such as the menu's #walk-how */
/* opening, closing and walking to a signpost */
var STOPS={"walk":0,"walk-what":1,"walk-who":2,"walk-how":3,"walk-why":8,"walk-camp":9},pending=null;
function open(i){if(!isOpen){isOpen=true;opener=document.activeElement;root.removeAttribute("inert");root.setAttribute("aria-hidden","false");root.classList.add("on");
 document.documentElement.style.overflow="hidden";if(!built){pending=i;start()}else goTo(i,true);setTimeout(function(){Q(".wk-close").focus({preventScroll:true})},50);return}goTo(i)}
function close(){if(!isOpen)return;isOpen=false;root.classList.remove("on");root.setAttribute("inert","");root.setAttribute("aria-hidden","true");document.documentElement.style.overflow="";
 hiker.classList.remove("walking");if(opener&&opener.focus)opener.focus({preventScroll:true})}
function goTo(i,instant){if(!built){pending=i;start();return}var p=plateaus[Math.min(i||0,plateaus.length-1)];
 root.scrollTo({top:i?p.a+(p.b-p.a)*.35:0,behavior:reduce||instant?"auto":"smooth"})}
root.addEventListener("click",function(e){var t=e.target.closest("[data-go]");if(t){e.preventDefault();goTo(+t.dataset.go);return}
 if(e.target.closest(".wk-close")){e.preventDefault();close();return}
 var a=e.target.closest('a[href^="#"]');if(a&&!/^#walk/.test(a.getAttribute("href")))close()});
document.addEventListener("click",function(e){var a=e.target.closest("[data-walk],a[href^='#walk']");if(!a||root.contains(a))return;
 var k=a.hasAttribute("data-walk")?+a.getAttribute("data-walk"):STOPS[a.getAttribute("href").slice(1)];if(k==null||isNaN(k))return;e.preventDefault();open(k)});
document.addEventListener("keydown",function(e){if(isOpen&&e.key==="Escape")close()});
root.setAttribute("inert","");root.setAttribute("aria-hidden","true");
[].forEach.call(document.querySelectorAll("[data-walk-show]"),function(el){el.hidden=false});
function fromHash(){var k=STOPS[location.hash.slice(1)];if(k!=null)open(k)}
if(STOPS[location.hash.slice(1)]!=null)addEventListener("load",fromHash);
addEventListener("hashchange",fromHash);
var rt;addEventListener("resize",function(){if(!built||(root.clientWidth===lastW&&Math.abs(root.clientHeight-lastH)<140))return;clearTimeout(rt);rt=setTimeout(function(){if(root.offsetWidth)build()},250)});

/* paint once the page has settled, or sooner if the visitor is heading for the walk */
var started=false;
function start(){if(started)return;started=true;var go=function(){build();setTimeout(function(){Q(".wk-loader").classList.add("done")},60)};
 if(document.fonts&&document.fonts.ready)Promise.race([document.fonts.ready,new Promise(function(r){setTimeout(r,2000)})]).then(go);else go()}
/* size the section straight away so the page below doesn't jump when the painting finishes */
addEventListener("load",function(){(window.requestIdleCallback||setTimeout)(start,{timeout:1500})});
})();
