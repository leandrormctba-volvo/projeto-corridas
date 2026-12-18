const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const D=DADOS, P=D.portes, raiz=document.documentElement, telas=$$('.tela');
// Cabeçalho igual em todas as telas de conteúdo
telas.forEach((t,i)=>{if(t.dataset.secao)t.querySelector('.palco').insertAdjacentHTML('afterbegin',`<p class="topo"><b>${t.dataset.secao}</b><span>Projeto Corridas</span><i>${i+1}</i></p>`)});
const rs=(v,c=0)=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:c,maximumFractionDigits:c});
const rsT=v=>`<span class="rs">R$ </span>${Math.round(v).toLocaleString('pt-BR')}`; // no celular o "R$" some da tabela
const pc=v=>Math.round(v*100)+'%';
const est={i:0,modo:'ind',tela:0};

/* ---------- Contas (mesma lógica da planilha) ---------- */
const valor=(it,i,m)=>it.v[i]*(it.tipo==='pessoa'?P[i]:1)*(m==='circ'?1-it.circ:1);
function conta(i,m){
  const grupos=D.grupos.map(g=>g.itens.reduce((s,it)=>s+valor(it,i,m),0));
  const comum=m==='circ'?D.circuito.custoComum/D.circuito.etapas:0;
  const sub=grupos.reduce((a,b)=>a+b,0)+comum, reserva=sub*D.reserva, gestao=(sub+reserva)*D.gestao;
  return {grupos,comum,reserva,gestao,total:sub+reserva+gestao};
}

/* ---------- Conteúdo ---------- */
const linha=(nome,f,cls='',t='td')=>`<tr class="${cls}"><${t}>${nome}</${t}>${P.map((_,i)=>`<${t} class="n">${f(i)}</${t}>`).join('')}</tr>`;
const porPessoa=(it,m)=>{const a=rs(valor(it,0,m)/P[0],2), b=rs(valor(it,2,m)/P[2],2);return a===b?a:`${a} a ${b}`};
function orcamento(){
  const m=est.modo, c=P.map((_,i)=>conta(i,m)), max=Math.max(...P.map((_,i)=>conta(i,'ind').total));
  $('#raias').innerHTML=P.map((p,i)=>`<div class="raia"><b>${p}<small>participantes</small></b><div class="rastro"><i style="width:${c[i].total/max*66}%"></i><strong>${rs(c[i].total)}<small>${rs(c[i].total/p)} por pessoa</small></strong></div></div>`).join('');
  $('#porPessoa').innerHTML=P.map((p,i)=>`<div><dt>${p} pessoas</dt><dd>${rs(c[i].total/p)}</dd></div>`).join('');
  const ast=P.map((_,i)=>D.grupos.flatMap(g=>g.itens).filter(x=>x.ast).reduce((s,x)=>s+valor(x,i,m),0));
  $('#notaEst').textContent=`Os itens com asterisco somam de ${rs(ast[0])} a ${rs(ast[ast.length-1])}. Se a empresa já tiver infraestrutura adequada, esse valor sai da conta. Gerador de energia é orçado à parte, caso necessário.`;
  $$('[data-grupos]').forEach(t=>{
    let h=`<thead>${linha('Valores em reais',i=>P[i],'','th')}</thead><tbody>`;
    t.dataset.grupos.split(',').forEach(k=>{
      const g=D.grupos[k];
      h+=linha(g.nome,i=>rsT(c[i].grupos[k]),'grupo');
      g.itens.forEach(it=>h+=linha(it.nome+(it.ast?' *':'')+(it.tipo==='pessoa'?` <small>${porPessoa(it,m)} por pessoa</small>`:''),i=>rsT(valor(it,i,m))));
    });
    if('total' in t.dataset){
      h+=linha('Fechamento',()=>'','grupo');
      if(m==='circ')h+=linha('Parte nos custos comuns do circuito',i=>rsT(c[i].comum));
      h+=linha(`Reserva para imprevistos (${pc(D.reserva)})`,i=>rsT(c[i].reserva))+linha(`Gestão do projeto (${pc(D.gestao)})`,i=>rsT(c[i].gestao))+linha('Total da prova',i=>rsT(c[i].total),'total');
    }
    t.innerHTML=h+'</tbody>';
  });
}
function simulador(){
  const t=conta(est.i,est.modo).total, n=P[est.i], preco=+$('#r1').value, pag=$('#r2').value/100, pat=+$('#r3').value;
  const ins=n*pag*preco, emp=t-ins-pat, base=Math.max(t,ins+pat);
  $('#o1').textContent=preco?rs(preco):'Gratuita';
  $('#o2').textContent=pc(pag);
  $('#o3').textContent=rs(pat);
  $('#rotulo').textContent=emp>=0?'A empresa investe':'A prova se paga e sobram';
  $('#inv').textContent=rs(Math.abs(emp));
  $('#porp').textContent=`Custo total de ${rs(t)} para ${n} pessoas, ${est.modo==='circ'?'em uma etapa do circuito':'em corrida da empresa'}.`;
  [ins,pat,Math.max(emp,0)].forEach((v,k)=>{$('#b'+(k+1)).style.width=v/base*100+'%';$('#k'+(k+1)).textContent=rs(v)});
  $('#equi').textContent=pag?`Para a prova se pagar sozinha, a inscrição precisaria custar ${rs(Math.ceil(Math.max(t-pat,0)/(n*pag)))}.`:'Sem pagantes, todo o custo fica com a empresa e os patrocinadores.';
}
function circuito(){
  const N=D.circuito.etapas, a=P.map((_,i)=>conta(i,'ind').total), b=P.map((_,i)=>conta(i,'circ').total), e=a.map((x,i)=>(x-b[i])/x);
  const lo=pc(Math.min(...e)), hi=pc(Math.max(...e));
  $('#tEco').textContent=`Dividindo custos, cada empresa economiza ${lo===hi?lo:`de ${lo} a ${hi}`}`;
  $('#circ').innerHTML=`<thead>${linha('Participantes',i=>P[i],'','th')}</thead><tbody>`+linha('Empresa sozinha',i=>rsT(a[i]))+linha('No circuito',i=>rsT(b[i]),'destaca')+linha('Economia',i=>rsT(a[i]-b[i]))+linha(`As ${N} etapas`,i=>rsT(b[i]*N))+'</tbody>';
  const C=D.circuito, itens=D.grupos.flatMap(g=>g.itens).filter(x=>x.circ).sort((x,y)=>y.circ-x.circ), top=itens.slice(0,3), resto=itens.slice(3);
  $('#comum').textContent=`Ranking, identidade do circuito e premiação final: ${rs(C.custoComum)} no ano, ${rs(C.custoComum/N)} por empresa.`;
  $('#menos').innerHTML=top.map(x=>`<li>${x.nome}<b>${pc(x.circ)}</b></li>`).join('')+`<li>Camisetas, medalhas, chip e estrutura<b>${pc(Math.min(...resto.map(x=>x.circ)))} a ${pc(resto[0].circ)}</b></li>`;
  $('#pinos').innerHTML=[[250,350],[800,290],[650,128],[110,180]].map(([x,y],k)=>`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-66}"/><circle cx="${x}" cy="${y-82}" r="27"/><text x="${x}" y="${y-82}" dy=".35em">${k+1}</text>`).join('');
}
function tudo(){
  $$('#peitos button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===est.i));
  $$('[data-modo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.modo===est.modo));
  orcamento();simulador();
}
$('#peitos').innerHTML=P.map((p,i)=>`<button type="button" data-i="${i}"><b>${p}</b>pessoas</button>`).join('');
$$('[data-modos]').forEach(m=>m.innerHTML='<button type="button" data-modo="ind">Corrida da empresa</button><button type="button" data-modo="circ">Etapa do circuito</button>');
$('#r2').value=D.pagantes*100;
$$('input[type=range]').forEach(r=>r.addEventListener('input',simulador));

/* ---------- Encaixe na janela ---------- */
const pdf=new URLSearchParams(location.search).get('pdf'); // ?pdf=paisagem ou ?pdf=retrato
const px=(k,v)=>raiz.style.setProperty(k,v);
function carrega(todas){
  telas.forEach((t,i)=>{
    if(todas||Math.abs(i-est.tela)<2)t.querySelectorAll('img[data-src]').forEach(m=>{m.src=m.dataset.src;m.removeAttribute('data-src')});
  });
}
function folha(retrato){
  raiz.classList.add('folha');
  raiz.classList.toggle('retrato',retrato);
  const w=retrato?430:1600, h=retrato?764:900;
  px('--H',(retrato?h:840)+'px');px('--FH',h+'px');px('--e',1);
  let s=$('#pagina');
  if(!s){s=document.createElement('style');s.id='pagina';document.head.append(s)}
  s.textContent=`@page{size:${w}px ${h}px;margin:0}`;
  telas.forEach(t=>t.inert=false);
  carrega(true);
}
function encaixa(){
  if(pdf)return folha(pdf==='retrato');
  if(raiz.classList.contains('folha'))raiz.classList.remove('folha')
  const w=innerWidth, retrato=w/innerHeight<.85;
  raiz.classList.toggle('retrato',retrato);
  const h=innerHeight-(retrato?56:60), W=retrato?430:1600, H=retrato?Math.min(Math.max(670,W*h/w),860):840;
  px('--H',H+'px');px('--e',Math.min(w/W,h/H));
  $$('[data-pdf]').forEach(a=>a.href=retrato?'Projeto-Corridas-celular.pdf':'Projeto-Corridas.pdf');
  vai(est.tela,true);
}

/* ---------- Navegação ---------- */
const trilho=$('#trilho');
$('#pontos').innerHTML=telas.map((t,i)=>`<button type="button" data-ir="${i}" aria-label="${t.getAttribute('aria-label')}" title="${t.getAttribute('aria-label')}"></button>`).join('');
function vai(n,seco){
  est.tela=Math.max(0,Math.min(telas.length-1,n));
  if(seco){trilho.style.transition='none';requestAnimationFrame(()=>requestAnimationFrame(()=>trilho.style.transition=''))}
  trilho.style.transform=`translateX(${-100*est.tela}vw)`;
  telas.forEach((t,i)=>t.inert=i!==est.tela);
  $$('#pontos button').forEach((b,i)=>{b.classList.toggle('foi',i<=est.tela);b.setAttribute('aria-current',i===est.tela)});
  $('#conta').textContent=`${est.tela+1} de ${telas.length}`;
  $('#ant').disabled=!est.tela;
  $('#prox').disabled=est.tela===telas.length-1;
  history.replaceState(null,'','#'+(est.tela+1));
  carrega();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.ir)vai(+b.dataset.ir);
  if(b.dataset.i)est.i=+b.dataset.i;
  if(b.dataset.modo)est.modo=b.dataset.modo;
  if(b.dataset.i||b.dataset.modo)tudo();
});
$('#ant').onclick=()=>vai(est.tela-1);
$('#prox').onclick=()=>vai(est.tela+1);
$('#tcheia').onclick=()=>document.fullscreenElement?document.exitFullscreen():raiz.requestFullscreen();
document.addEventListener('fullscreenchange',()=>$('#tcheia').textContent=document.fullscreenElement?'Sair da tela cheia':'Tela cheia');
addEventListener('keydown',e=>{
  if(e.target.matches('input')||e.ctrlKey||e.altKey||e.metaKey)return;
  const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key];
  if(d){e.preventDefault();vai(est.tela+d)}
  else if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();vai(est.tela+1)}
  else if(e.key==='Home')vai(0);
  else if(e.key==='End')vai(telas.length-1);
});
let toque=null;
trilho.addEventListener('touchstart',e=>{
  toque=e.touches.length===1&&!e.target.matches('input')?[e.touches[0].clientX,e.touches[0].clientY]:null;
},{passive:true});
trilho.addEventListener('touchend',e=>{
  if(!toque)return;
  const x=e.changedTouches[0].clientX-toque[0], y=e.changedTouches[0].clientY-toque[1];
  toque=null;
  if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.3)vai(est.tela+(x<0?1:-1));
},{passive:true});
let pausa=0;
addEventListener('wheel',e=>{
  if(pdf||e.ctrlKey)return;
  const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  if(Math.abs(d)<12||Date.now()<pausa)return;
  pausa=Date.now()+850;
  vai(est.tela+(d>0?1:-1));
},{passive:true});
addEventListener('resize',()=>{if(!matchMedia('print').matches)encaixa()});
addEventListener('beforeprint',()=>{if(!pdf)folha(false)});
addEventListener('afterprint',encaixa);
addEventListener('hashchange',()=>vai((parseInt(location.hash.slice(1))||1)-1));

est.tela=(parseInt(location.hash.slice(1))||1)-1;
$('#resInv').innerHTML=P.map((p,i)=>`<div><dt>${p} pessoas</dt><dd>${rs(conta(i,'ind').total)}</dd></div>`).join('');
circuito();tudo();encaixa();
