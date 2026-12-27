const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
if(one('.atlas')){
 const atlas=one('.atlas'),pan=one('.pan'),button=one('.zoom');
 const reset=()=>all('.active').forEach(el=>el.classList.remove('active'));
 all('[data-i]').forEach(el=>{
  const on=()=>{reset();const n=el.dataset.i;all('[data-i="'+n+'"],[data-label="'+n+'"]').forEach(t=>t.classList.add('active'))};
  el.addEventListener('pointerenter',on);el.addEventListener('focus',on);
  el.addEventListener('pointerleave',reset);el.addEventListener('blur',reset)
 });
 button.onclick=()=>{
  const big=atlas.classList.toggle('enlarged');
  button.setAttribute('aria-pressed',String(big));button.setAttribute('aria-label',big?'지도 축소':'지도 확대');
  button.querySelector('span').textContent=big?'축소':'확대';
  button.querySelector('path').setAttribute('d','M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6M7 10h6'+(big?'':'m-3-3v6'));
  pan.scrollLeft=(pan.scrollWidth-pan.clientWidth)*.5;pan.scrollTop=(pan.scrollHeight-pan.clientHeight)*.4;
 }
}
