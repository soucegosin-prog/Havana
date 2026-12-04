(() => {
  'use strict';
  const root=document.documentElement, motion=matchMedia('(prefers-reduced-motion: reduce)');
  const stage=document.querySelector('.hero-stage'), meter=document.querySelector('.scroll-meter i');
  const studio=document.getElementById('studio-display');
  const range=document.getElementById('light-range'), zoom=document.getElementById('zoom-button');
  const form=document.getElementById('kit-form'), summary=document.querySelector('.kit-summary'), sticky=document.getElementById('sticky');
  let frame=0, stageVisible=true, lineVisible=true;
  const active=()=>!motion.matches;
  const syncMotion=()=>{
    root.classList.toggle('motion-off',!active());
    if(!active()){stage.style.setProperty('--mx',0);stage.style.setProperty('--my',0);stage.style.setProperty('--sy','0px');}
    schedule();
  };
  const systemChange=()=>{syncMotion();};
  motion.addEventListener?.('change',systemChange);
  // Stable decorative particle positions, no canvas or remote libraries.
  const sparks=stage.querySelector('.sparkles');
  for(let i=0;i<15;i++){
    const el=document.createElement('i');
    el.style.setProperty('--x',`${(i*37+9)%94+3}%`);
    el.style.setProperty('--y',`${(i*29+14)%85+5}%`);
    el.style.setProperty('--size',`${1+i%3}px`);
    el.style.setProperty('--duration',`${4+i%5}s`);
    el.style.setProperty('--delay',`${-(i*.63)}s`);sparks.append(el);
  }
  stage.addEventListener('pointermove',e=>{if(!active()||e.pointerType!=='mouse')return;const r=stage.getBoundingClientRect();stage.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*2);stage.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*2);});
  stage.addEventListener('pointerleave',()=>{stage.style.setProperty('--mx',0);stage.style.setProperty('--my',0);});
  function update(){frame=0;const h=Math.max(1,root.scrollHeight-innerHeight);meter.style.transform=`scaleX(${Math.max(0,Math.min(1,scrollY/h))})`;if(active()&&stageVisible){const r=stage.getBoundingClientRect();const offset=Math.max(-17,Math.min(17,(innerHeight*.5-(r.top+r.height*.5))*.035));stage.style.setProperty('--sy',`${offset}px`);}if(lineVisible){const line=document.querySelector('.steps-line');const r=line.parentElement.getBoundingClientRect();line.firstElementChild.style.transform=`scaleX(${active()?Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight*.65))):1})`;}}
  function schedule(){if(!frame)frame=requestAnimationFrame(update);}
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
  if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{entries.forEach(e=>{e.target.classList.toggle('motion-idle',!e.isIntersecting);if(e.target===stage)stageVisible=e.isIntersecting;if(e.target.classList.contains('steps'))lineVisible=e.isIntersecting;});schedule();},{rootMargin:'70px'});[stage,document.querySelector('.editorial-ribbon'),studio,document.querySelector('.video-shell'),document.querySelector('.steps')].forEach(el=>io.observe(el));}
  document.querySelectorAll('.steps .reveal,.offer-grid .reveal').forEach((el,i)=>el.style.setProperty('--stagger',`${(i%3)*90}ms`));
  const changeLight=()=>{studio.style.setProperty('--light',`${range.value}%`);document.getElementById('light-value').textContent=`${range.value}%`;};
  range.addEventListener('input',changeLight);
  const setZoom=value=>{studio.classList.toggle('zoomed',value);zoom.setAttribute('aria-pressed',String(value));zoom.innerHTML=value?'Reduzir rótulo <span aria-hidden="true">−</span>':'Ampliar rótulo <span aria-hidden="true">+</span>';};
  zoom.addEventListener('click',()=>setZoom(!studio.classList.contains('zoomed')));
  document.getElementById('reset-studio').addEventListener('click',()=>{range.value=50;changeLight();setZoom(false);});
  const updateKit=(animate=false)=>{const key=form.querySelector('input[name="kit"]:checked').value;const offer=window.HAVANA_PREVIEW.offers[key];summary.querySelector('.kit-summary-visual').dataset.count=({one:1,two:2})[key];document.getElementById('kit-summary-label').textContent=offer.label;document.getElementById('kit-summary-total').textContent=offer.price.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});if(animate&&active()){[summary,sticky].forEach(el=>{el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');});}};
  form.addEventListener('change',()=>updateKit(true));updateKit();changeLight();systemChange();
  document.addEventListener('visibilitychange',()=>{if(document.hidden){document.body.classList.add('motion-idle');}else{document.body.classList.remove('motion-idle');schedule();}});
})();
