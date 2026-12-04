import {DURATION,TOWN,PLAYBACK_RATE,PLAYBACK_DURATION,COPY_EXIT,treeWeights,treeScale,seedOpacity,townProgress,poseOpacity,sampleTimes,characterTimings} from '/grow-create-preview/assets/e300c344ff-hero-motion.mjs';

const root=document.querySelector('.hero--story');
if(root){
 const html=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)'),animations=[];
 let finished=false;
 const finish=(mode='still')=>{
  finished=true;clearTimeout(window.__growStoryFallback36);html.dataset.heroStory=mode;
  if(mode==='complete'){
   root.querySelectorAll('[data-tree-stage]:not([data-tree-stage="mature"]),[data-paper-pose]:not([data-paper-pose="resting"]),.hero-seed').forEach(el=>el.setAttribute('hidden',''));
   return; // Retain the exact final layer instead of cancelling and rerasterizing it.
  }
  animations.forEach(a=>a.cancel());
 };
 reduced.addEventListener('change',event=>{if(event.matches)finish();});
 window.addEventListener('pageshow',event=>{if(event.persisted)finish();});
 async function start(){
  if(html.hasAttribute('data-hero-still')||reduced.matches||html.dataset.heroStory!=='pending')return finish();
  try{
   const urls=[...new Set([...root.querySelectorAll('img,image')].map(img=>img.getAttribute('src')||img.getAttribute('href')))];
   await Promise.all(urls.map(url=>new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src=url;if(img.decode)img.decode().then(resolve,reject);})));
   if(finished||html.dataset.heroStory!=='pending')return;
   clearTimeout(window.__growStoryFallback36);
   const times=sampleTimes(),clock=document.timeline.currentTime;
   const play=(element,frames,options={},rate=PLAYBACK_RATE)=>{const a=element.animate(frames,{duration:DURATION,fill:'both',easing:'linear',...options});a.playbackRate=rate;if(Number.isFinite(clock))a.startTime=clock;animations.push(a);};
   root.querySelectorAll('[data-paper-pose]').forEach(pose=>play(pose,times.map(t=>({offset:t/DURATION,opacity:poseOpacity(pose.dataset.paperPose,t)}))));
   root.querySelectorAll('[data-tree-stage]').forEach((tree,i)=>play(tree,times.map(t=>({offset:t/DURATION,opacity:treeWeights(t)[i],transform:`translate3d(0,0,0) scale(${treeScale(i,t)})`}))));
   play(root.querySelector('.hero-seed'),times.map(t=>({offset:t/DURATION,opacity:seedOpacity(t)})));
   play(root.querySelector('.hero-panorama'),times.map(t=>{const inset=(1-townProgress(t))*50;return{offset:t/DURATION,clipPath:`inset(0 ${inset}% 0 ${inset}%)`};}));
   const revealCopy = (selector, phase, lift) => {
    const characters = [...root.querySelectorAll(selector)];
    const delays = characters.map(character => parseFloat(character.style.getPropertyValue('--char-delay')) || 0);
    const timings = characterTimings(phase, delays);
    characters.forEach((character, index) => {
     const { start, end } = timings[index];
     play(character, [
      { opacity: 0, transform: `translateY(${lift}em)` },
      { opacity: 1, transform: 'none' }
     ], { duration: end - start, delay: start, easing: 'cubic-bezier(.22,.64,.32,1)' });
    });
   };
   const exitCopy = (selector, { start, end }, lift) => {
    play(root.querySelector(selector), [
     { opacity: 1, transform: 'none' },
     { opacity: 0, transform: `translateY(-${lift}em)` }
    ], { duration: end - start, delay: start, easing: 'ease-in-out' });
   };
   revealCopy('.hero-lead .hero-copy-first .hero-char', 'intro', .23);
   revealCopy('.hero-verb .hero-copy-first .hero-char', 'opening', .22);
   exitCopy('.hero-lead .hero-copy-first', COPY_EXIT.lead, .20);
   exitCopy('.hero-verb .hero-copy-first', COPY_EXIT.verb, .14);
   revealCopy('.hero-lead .hero-copy-last .hero-char:not(.hero-copy-particle)', 'closingLead', .23);
   revealCopy('.hero-lead .hero-copy-particle', 'particle', .20);
   revealCopy('.hero-verb .hero-copy-last .hero-char', 'verb', .25);
   play(root.querySelector('.hero-hairline'), [
    { opacity: 0, transform: 'scaleX(0)' },
    { opacity: 1, transform: 'scaleX(1)' }
   ], { delay: TOWN.start, duration: TOWN.end - TOWN.start, easing: 'ease-in-out' });
   html.dataset.heroStoryStarted=String(Date.now());html.dataset.heroStoryDuration=String(PLAYBACK_DURATION);html.dataset.heroStory='playing';
   if(html.hasAttribute('data-hero-review-ms')){const time=Number(html.dataset.heroReviewMs);animations.forEach(a=>{a.pause();a.currentTime=time*a.playbackRate;});html.dataset.heroStory='review';return;}
   if(html.hasAttribute('data-hero-frame-metrics')){
    const gaps=[],boxes=[];let last=performance.now(),frames=0;
    const measure=now=>{
     gaps.push(now-last);last=now;
     if(frames++%8===0){const box=root.querySelector('.hero-art').getBoundingClientRect();boxes.push({width:box.width,left:box.left,top:box.top+scrollY});}
     if(!finished)requestAnimationFrame(measure);else{
      gaps.sort((a,b)=>a-b);const out=document.createElement('output');out.id='hero-frame-metrics';out.hidden=true;
      out.textContent=JSON.stringify({frames:gaps.length,p95:gaps[Math.floor(gaps.length*.95)],over50:gaps.filter(g=>g>50).length,widthRange:[Math.min(...boxes.map(b=>b.width)),Math.max(...boxes.map(b=>b.width))],topRange:[Math.min(...boxes.map(b=>b.top)),Math.max(...boxes.map(b=>b.top))]});document.body.append(out);
     }
    };requestAnimationFrame(measure);
   }
   Promise.all(animations.map(a=>a.finished)).then(()=>{if(!finished)finish('complete');}).catch(()=>{});
  }catch{html.dataset.heroStoryError='asset';finish();}
 }
 start();
}
