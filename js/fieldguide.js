/* Field guide: two playable "specimens" on the homepage (#built).
   1. Writing revision tool: the tool's sample paragraph climbs from 16/24 as you pick the best revision for each next step.
      The scoring here is scripted for the demo; the real tool scores any draft.
   2. Number Birds: split 6 seeds between two nests. Each new way hatches a watercolour bird on the branch.
   Without JavaScript the demos stay hidden and the plates show screenshots of the real tools. */
(function(){
"use strict";
var root=document.getElementById("built");if(!root)return;
var RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
function $(s,el){return (el||root).querySelector(s)}
function h(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

/* watercolour: two offset washes through wobble filters plus a darker pigment edge */
function wc(d,fill,op){op=op||.6;
 return '<path d="'+d+'" fill="'+fill+'" opacity="'+op+'" filter="url(#fgw1)"/>'+
  '<path d="'+d+'" fill="'+fill+'" opacity="'+(op*.6).toFixed(2)+'" filter="url(#fgw2)" transform="translate(.8 .5)"/>'+
  '<path d="'+d+'" fill="none" stroke="'+fill+'" stroke-width="1.2" opacity=".5" filter="url(#fgw2)"/>'}
function circ(cx,cy,r){return "M"+(cx-r)+" "+cy+"a"+r+" "+r+" 0 1 0 "+2*r+" 0a"+r+" "+r+" 0 1 0 "+(-2*r)+" 0Z"}

/* ---------- Writing revision tool ---------- */
(function(){
 var demo=$('[data-demo="write"]');if(!demo)return;
 var SK=[["Ideas & Evidence",1,"#D49B33"],["Organization",3,"#4A988A"],["Sentence Power-Ups",2,"#CC5D48"],["Sentence Fluency",4,"#4D80B4"],["Word Choice",2,"#77A23F"],["Conventions",4,"#DB8735"]];
 var START=[
  "Rivers shape the land around them.",
  "Over millions of years, the San Juan River carved deep canyons into the red rock of southern Utah.",
  "Water carries sand and small rocks, and they scrape the riverbed like sandpaper.",
  "Floods move even more sediment because the water is faster and stronger.",
  "This is why the canyon walls show many layers of rock.",
  "Scientists study these layers to learn how old the land is and how the climate has changed."];
 var STEPS=[
  {skill:0,gain:2,title:"Add text evidence",q:"Which sentence adds evidence from the article?",spot:{after:2,label:"evidence?"},
   opts:[["Rivers are really cool and interesting.","That's an opinion. Evidence is a fact or a quote from what you read."],
         ['According to the article, “The San Juan carries tons of mud every year.” This shows how much the river changes the land.',null],
         ["I went to the San Juan River last summer with my family.","A good memory, but it isn't from the article. Look for a fact or a quote."]],
   good:"That's evidence: a quote, plus a sentence that explains it. Ideas & Evidence climbs from 1 to 3."},
  {skill:2,gain:1,title:"Power up a sentence",q:"Which version powers up the underlined sentence?",spot:{sentence:2},
   opts:[["As the water rushes downstream, it drags sand and small rocks that scrape the riverbed like sandpaper.",null],
         ["Water carries sand. Water carries small rocks. They scrape the riverbed.","That chops it into shorter sentences. A power-up joins ideas so they flow."],
         ["Water carries sand and small rocks and they scrape and scrape the riverbed.","Longer, but “and… and…” doesn't add power. Try an opener like As, When or Because."]],
   good:"Power-up! It opens with As and shows cause and effect. Sentence Power-Ups climbs to 3."},
  {skill:4,gain:1,title:"Choose sharper words",q:"Which words help a reader picture “many layers of rock”?",spot:{phrase:[4,"many layers of rock"]},
   opts:[["lots of layers of rock","Still general. Pick words that help the reader see it."],
         ["a bunch of rock layers","Still general. Pick words that help the reader see it."],
         ["dozens of red and tan layers, stacked like pages in a book",null]],
   good:"Now we can see it. Word Choice climbs to 3."}];
 var para=$(".fw-para",demo),ring=$(".fw-ring",demo),num=$(".fw-num",demo),rows=$(".fw-rows",demo),
     skill=$(".fw-skill",demo),q=$(".fw-q",demo),opts=$(".fw-opts",demo),fb=$(".fw-fb",demo);
 var sent,marks,scores,step,shown;
 // score rows
 SK.forEach(function(s,i){var r=h("div","fw-row");r.style.setProperty("--c",s[2]);
  r.innerHTML='<span class="fw-l">'+esc(s[0])+'</span><span class="fw-v"></span><span class="fw-segs"><i></i><i></i><i></i><i></i></span><span class="fw-grow">Your next step grows this</span>';rows.appendChild(r)});
 var C=2*Math.PI*48;ring.setAttribute("stroke-dasharray","0 "+C);
 function total(){return scores.reduce(function(a,b){return a+b},0)}
 function drawScore(){var t=total();
  [].forEach.call(rows.children,function(r,i){r.querySelector(".fw-v").textContent=scores[i]+"/4";
   [].forEach.call(r.querySelectorAll("i"),function(seg,k){seg.className=k<scores[i]?"on":""});
   r.classList.toggle("next",step<STEPS.length&&STEPS[step].skill===i)});
  ring.setAttribute("stroke-dasharray",(C*t/24).toFixed(1)+" "+C);
  var from=shown,to=t;shown=t;if(RM||from===to){num.textContent=to;return}
  var t0=performance.now();(function tick(now){var k=Math.min(1,(now-t0)/700);num.textContent=Math.round(from+(to-from)*k);if(k<1)requestAnimationFrame(tick)})(t0)}
 function drawPara(){var st=STEPS[step]||{},sp=st.spot||{},out=[];
  sent.forEach(function(s,i){var t=esc(s);
   if(marks[i]){var m=marks[i];t=m===true?'<mark class="fw-new">'+t+'</mark>':t.replace(esc(m),'<mark class="fw-new">'+esc(m)+'</mark>')}
   if(sp.sentence===i)t='<span class="fw-target">'+t+'</span>';
   if(sp.phrase&&sp.phrase[0]===i)t=t.replace(esc(sp.phrase[1]),'<span class="fw-target">'+esc(sp.phrase[1])+'</span>');
   out.push(t);if(sp.after===i)out.push('<span class="fw-spot">+ '+esc(sp.label)+'</span>')});
  para.innerHTML=out.join(" ")}
 function drawStep(){opts.innerHTML="";fb.textContent="";fb.className="fw-fb";
  if(step>=STEPS.length){skill.textContent="Climb so far: "+total()+" of 24";
   q.textContent="Three revisions, one clear next step at a time.";
   var p=h("p","fw-done","In the real tool, students paste their own writing, revise and check again until they reach 24. Then the Field Journal turns each next step into an I do, we do, you do challenge built from their own sentences.");
   var again=h("button","fg-btn ghost","Start over");again.type="button";again.onclick=reset;opts.appendChild(p);opts.appendChild(again);return}
  var st=STEPS[step];skill.textContent="Next step "+(step+1)+" of "+STEPS.length+" · "+SK[st.skill][0];q.textContent=st.q;
  st.opts.forEach(function(o){var b=h("button","fw-opt",esc(o[0]));b.type="button";b.onclick=function(){pick(b,o)};opts.appendChild(b)})}
 function pick(b,o){var st=STEPS[step];
  if(o[1]){b.classList.remove("wrong");void b.offsetWidth;b.classList.add("wrong");fb.textContent=o[1];fb.className="fw-fb no";return}
  [].forEach.call(opts.children,function(x){x.disabled=true});b.classList.add("right");fb.textContent=st.good;fb.className="fw-fb yes";
  var sp=st.spot;
  if(sp.after!=null){sent.splice(sp.after+1,0,o[0]);marks.splice(sp.after+1,0,true)}
  else if(sp.sentence!=null){sent[sp.sentence]=o[0];marks[sp.sentence]=true}
  else if(sp.phrase){var i=sp.phrase[0];sent[i]=sent[i].replace(sp.phrase[1],o[0]);marks[i]=o[0];
   // later steps point at sentence numbers; shift is already handled because steps are written for the updated paragraph
  }
  scores[st.skill]+=st.gain;step++;
  // the evidence went in after sentence 2, so sentence 4 ("This is why...") is now sentence 5
  if(step===2)STEPS[2].spot.phrase[0]=5;
  drawScore();drawPara();
  var next=h("button","fg-btn",step<STEPS.length?"Next step →":"See the climb →");next.type="button";next.onclick=drawStep;opts.appendChild(next);next.focus({preventScroll:true})}
 function reset(){sent=START.slice();marks=[];scores=SK.map(function(s){return s[1]});step=0;STEPS[2].spot.phrase[0]=4;drawPara();drawScore();drawStep()}
 shown=SK.reduce(function(a,x){return a+x[1]},0);demo.hidden=false;reset();
 // count the score up the first time the demo comes into view
 if(!RM&&"IntersectionObserver" in window){num.textContent="0";ring.setAttribute("stroke-dasharray","0 "+C);
  new IntersectionObserver(function(en,o){if(en[0].isIntersecting){o.disconnect();shown=0;drawScore()}},{threshold:.4}).observe(demo)}
})();

/* ---------- Number Birds ---------- */
(function(){
 var demo=$('[data-demo="birds"]');if(!demo)return;
 var N=6,WAYS=4;
 var BIRDS=[
  {n:"Mountain Bluebird",body:"#7AAFDB",head:"#5E9AD0",wing:"#3A72AF",belly:"#D3E5EF",tail:"#3A72AF"},
  {n:"American Robin",body:"#7B746C",head:"#3D3936",wing:"#5A544D",belly:"#D9773A",tail:"#3D3936"},
  {n:"American Goldfinch",body:"#EDC63A",head:"#EDC63A",cap:"#2A2A2A",wing:"#2E2E2E",belly:"#F5DE72",tail:"#2E2E2E"},
  {n:"Western Tanager",body:"#EECB47",head:"#D6503A",wing:"#2E2E2E",belly:"#F5DE72",tail:"#2E2E2E"}];
 var PERCH=[105,240,375,510],BY=100;
 var svg=$(".nb-branch",demo),yard=$(".nb-yard",demo),nests=yard.querySelectorAll(".nb-nest"),
     eq=$(".nb-eq",demo),log=$(".nb-log",demo),count=$(".nb-count",demo),fb=$(".nb-fb",demo),more=$(".nb-more",demo);
 function bird(b){
  return wc("M33 48 L5 58 L8 66 L37 56 Z",b.tail)+
   wc("M28 50 C26 36 44 29 60 33 C73 36 77 50 67 60 C57 68 36 66 28 50 Z",b.body)+
   wc("M42 60 C52 67 65 62 70 50 C66 47 60 54 50 56 C46 57 43 58 42 60 Z",b.belly,.7)+
   wc("M34 45 C42 35 60 38 63 48 C56 57 42 56 34 45 Z",b.wing,.62)+
   wc(circ(66,28,12),b.head)+(b.cap?wc("M55 24 C57 14 72 13 77 22 C70 20 61 21 55 24 Z",b.cap,.75):"")+
   '<path d="M77 24.5 L89 28.5 L77 32.5 Z" fill="#C88A3C" filter="url(#fgw3)"/>'+
   '<circle cx="70" cy="25.5" r="2.1" fill="#1E1E1E"/><circle cx="70.7" cy="24.8" r=".65" fill="#fff"/>'+
   '<path d="M49 64 L47 75 M56 64 L57 75 M43 75.5 L51 75.5 M53 75.5 L61 75.5" stroke="#6B5A45" stroke-width="1.7" stroke-linecap="round" fill="none"/>'}
 // branch, leaves and the four empty eggs waiting to hatch
 var s=wc("M-10 104 C110 94 250 108 380 98 S560 92 610 96 L610 104 C560 101 400 108 380 106 C250 116 110 103 -10 112 Z","#8A6A48",.75)+
  wc("M420 101 C450 80 470 74 500 66 L503 70 C474 79 456 86 428 104 Z","#8A6A48",.6)+
  wc("M160 104 C150 86 138 78 118 72 L116 76 C134 82 144 90 152 106 Z","#8A6A48",.6);
 [[505,62,-20],[128,70,25],[300,96,-12],[45,104,15],[580,92,-28],[455,78,30]].forEach(function(l){
  s+='<g transform="translate('+l[0]+' '+l[1]+') rotate('+l[2]+')">'+wc("M0 0 C10 -10 28 -10 36 0 C28 8 10 8 0 0 Z","#7FA55A",.55)+'</g>'});
 PERCH.forEach(function(x,i){s+='<g class="nb-slot" data-i="'+i+'"><ellipse cx="'+x+'" cy="'+(BY-13)+'" rx="10" ry="13" fill="none" stroke="#B9AC90" stroke-width="1.6" stroke-dasharray="3 3"/></g>'});
 svg.innerHTML=s;
 // nests
 [].forEach.call(nests,function(n){n.insertAdjacentHTML("afterbegin",'<svg viewBox="0 0 170 80" aria-hidden="true">'+
  wc("M8 30 C14 84 156 84 162 30 C132 46 38 46 8 30 Z","#9B7A52",.7)+
  wc("M14 30 C40 20 130 20 156 30 C130 42 40 42 14 30 Z","#E9DBC0",.85)+
  '<path d="M20 44 C60 56 110 56 150 44 M26 56 C60 66 110 66 144 56 M40 66 C70 72 100 72 130 66" stroke="#6E5236" stroke-width="1.4" fill="none" opacity=".55" filter="url(#fgw3)"/></svg>')});
 // seeds
 var SEED='<svg viewBox="0 0 20 28" aria-hidden="true"><path d="M10 2 C17 8 17.5 18 10 26 C2.5 18 3 8 10 2 Z" fill="#4E3D2C" filter="url(#fgw3)"/><path d="M10 5 L10 23 M6.5 9 C6 14 6.5 18 8 21 M13.5 9 C14 14 13.5 18 12 21" stroke="#E6D8B8" stroke-width="1.3" fill="none" opacity=".8" stroke-linecap="round"/></svg>';
 var side=[],btns=[];
 for(var i=0;i<N;i++){side.push(0);var b=h("button","nb-seed",'<span>'+SEED+'</span>');b.type="button";
  (function(k){b.onclick=function(){side[k]=1-side[k];b.classList.remove("hop");void b.offsetWidth;if(!RM)b.classList.add("hop");place();fb.textContent="";fb.className="nb-fb"}})(i);
  yard.appendChild(b);btns.push(b)}
 var SLOT=[[-13,0],[13,0],[-39,0],[39,0],[-13,-19],[13,-19]];
 function place(){var yr=yard.getBoundingClientRect(),k=[0,0];
  var geo=[].map.call(nests,function(n){var r=n.getBoundingClientRect();var nb=n.querySelector("svg").getBoundingClientRect();return {cx:nb.left-yr.left+nb.width/2,y:nb.top-yr.top+nb.height*.36,s:nb.width/170}});
  yard.style.setProperty("--s",Math.max(.75,Math.min(1.1,geo[0].s)).toFixed(3));
  btns.forEach(function(b,i){var g=geo[side[i]],sl=SLOT[k[side[i]]++];var ss=Math.max(.75,Math.min(1.1,g.s));b.style.left=(g.cx+sl[0]*ss)+"px";b.style.top=(g.y+sl[1]*ss)+"px";
   b.setAttribute("aria-label","Seed in the "+(side[i]?"right":"left")+" nest. Move it to the "+(side[i]?"left":"right")+" nest.")});
  var a=N-k[1],c=k[1];eq.innerHTML='<b class="a">'+a+'</b> + <b class="c">'+c+'</b> = '+N;return [a,c]}
 var found,order;
 function drawCount(){count.innerHTML='<span class="nb-eggs">'+PERCH.map(function(x,i){return '<i class="'+(i<order.length?"on":"")+'"></i>'}).join("")+'</span>Ways found: '+order.length+' of '+WAYS}
 log.onclick=function(){var ac=place(),key=Math.max(ac[0],ac[1])+"|"+Math.min(ac[0],ac[1]),said=ac[0]+" + "+ac[1];
  if(found[key]){fb.className="nb-fb no";
   fb.textContent=found[key]===said?"You found "+said+" already. Try a new split.":said+" is "+found[key]+" turned around. Same way! Can you find a new split?";return}
  var n=order.length;found[key]=said;order.push(key);var bd=BIRDS[n],x=PERCH[n];
  var slot=svg.querySelector('.nb-slot[data-i="'+n+'"]');
  slot.innerHTML='<g class="nb-egg"><ellipse cx="'+x+'" cy="'+(BY-13)+'" rx="10" ry="13" fill="#CFE3EA" stroke="#9DBFCC" stroke-width="1.2" filter="url(#fgw3)"/></g>'+
   '<g transform="translate('+(x-55)+' '+(BY-76)+') scale(1.05)"><g class="nb-b">'+bird(bd)+'</g></g>';
  var an=/^[AEIOU]/.test(bd.n)?"An ":"A ";fb.className="nb-fb yes";fb.textContent="New way! "+said+" = "+N+". "+an+bd.n+" hatched.";drawCount();
  if(order.length===WAYS){fb.textContent="All "+WAYS+" ways! "+said+" = "+N+" hatched "+an.toLowerCase()+bd.n+". In the full game, kids log their ways in a class field guide, and every new way a kid invents hatches a bird.";
   log.hidden=true;more.hidden=false}};
 $(".nb-again",demo).onclick=reset;
 function reset(){found={};order=[];for(var i=0;i<N;i++)side[i]=0;
  [].forEach.call(svg.querySelectorAll(".nb-slot"),function(sl){var x=PERCH[+sl.dataset.i];sl.innerHTML='<ellipse cx="'+x+'" cy="'+(BY-13)+'" rx="10" ry="13" fill="none" stroke="#B9AC90" stroke-width="1.6" stroke-dasharray="3 3"/>'});
  log.hidden=false;more.hidden=true;fb.textContent="";fb.className="nb-fb";drawCount();place()}
 demo.hidden=false;reset();
 if("ResizeObserver" in window)new ResizeObserver(function(){place()}).observe(yard);else addEventListener("resize",place);
})();
})();
