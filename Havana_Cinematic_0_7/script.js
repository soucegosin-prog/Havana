(() => {
  'use strict';
  const config = window.HAVANA_PREVIEW;
  const offers = config.offers;
  const form = document.getElementById('kit-form');
  const dialog = document.getElementById('order-dialog');
  const money = n => n.toLocaleString('pt-BR', {style:'currency',currency:'BRL'});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastFocus;
  const selection = () => offers[form.querySelector('input[name="kit"]:checked').value];
  const refresh = () => {
    const o=selection();
    document.getElementById('sticky-label').textContent=o.label;
    document.getElementById('sticky-price').textContent=money(o.price);
  };
  form.addEventListener('change',refresh);
  const previewOrder = () => {
    const o=selection(); lastFocus=document.activeElement;
    dialog.querySelector('input[name="dialog-kit"][value="'+form.querySelector('input[name="kit"]:checked').value+'"]').checked=true;
    document.getElementById('dialog-quantity').textContent=o.label;
    document.getElementById('dialog-total').textContent=money(o.price);
    dialog.showModal();
    // Evento local de teste, não envia dados a plataformas de publicidade.
    window.dispatchEvent(new CustomEvent('havana:preview_checkout',{detail:{offer:o.label,value:o.price,currency:'BRL'}}));
  };
  form.addEventListener('submit',e=>{e.preventDefault();previewOrder();});
  document.getElementById('sticky-btn').addEventListener('click',()=>{
    previewOrder();
  });
  document.querySelectorAll('[data-quick]').forEach(btn=>btn.addEventListener('click',()=>{
    const input=form.querySelector('input[name="kit"][value="'+btn.dataset.quick+'"]');
    if(input){input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}));}
    previewOrder();
  }));
  dialog.querySelectorAll('input[name="dialog-kit"]').forEach(input=>input.addEventListener('change',()=>{
    if(!input.checked)return;
    const main=form.querySelector('input[name="kit"][value="'+input.value+'"]');
    main.checked=true;main.dispatchEvent(new Event('change',{bubbles:true}));
    const o=selection();document.getElementById('dialog-quantity').textContent=o.label;document.getElementById('dialog-total').textContent=money(o.price);
  }));
  ['close-dialog','return-button'].forEach(id=>document.getElementById(id).addEventListener('click',()=>dialog.close()));
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>lastFocus?.focus());
  // Preserva UTMs em memória para o futuro fluxo autorizado. Não coleta CPF,
  // e-mail, telefone, cookies ou outras informações de clientes nesta prévia.
  const allowed=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id'];
  const incoming=new URLSearchParams(location.search);
  window.havanaPreviewUTM=Object.freeze(Object.fromEntries(allowed.filter(k=>incoming.has(k)).map(k=>[k,incoming.get(k).slice(0,200)])));
  if(!reduced && 'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('pending');observer.unobserve(e.target);}}),{threshold:.08});
    document.documentElement.classList.add('js');
    document.querySelectorAll('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('pending');observer.observe(el);}});
    // Never leave sections hidden if a browser fails to dispatch intersection events.
    window.addEventListener('beforeprint',()=>document.querySelectorAll('.pending').forEach(el=>el.classList.remove('pending')));
  }
  refresh();
})();
