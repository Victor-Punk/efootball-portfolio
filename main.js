'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const translations = all('[data-pt]').map(node => [node, node.textContent, node.dataset.pt]);
const art = $('.poster img');
const originalAlt = art.alt;
let pt = new URLSearchParams(location.search).get('lang')==='pt';
let phase = 0;
const labels = [
  ['LB','LE','Zambrotta','Zambrotta',[[72,64],[72,106]],1],
  ['DMF','VOL','Rabiot','Rabiot',[[181,135],[83,206]],1],
  ['DMF','VOL','','',[[331,149],[278,187]],0],
  ['CB','ZC','Cannavaro','Cannavaro',[[210,238],[212,266]],0],
  ['CB','ZC','','',[[335,238],[338,266]],0],
  ['RB','LD','Thuram','Thuram',[[466,218],[457,244]],0]
];
const ns='http://www.w3.org/2000/svg';
function svg(tag, attrs, target) {
  const el = document.createElementNS(ns, tag);
  for (const [attr,value] of Object.entries(attrs)) el.setAttribute(attr,value);
  target.append(el); return el;
}
const tokens=labels.map(t=>{
  const g = svg('g',{class:'token'},$('#tokens'));
  svg('circle',{r:23,fill:t[5]?'#c3fb46':'#f5f6f1',stroke:'#073929','stroke-width':2.5},g);
  const role = svg('text',{y:5.7,class:'tag'},g);
  const name = svg('text',{y:46},g);
  return {g,role,name};
});
function drawPlay(){
  $('#pitch').classList.toggle('recovery',phase===1);
  all('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.mode)===phase));
  all('[data-phase]').forEach(el=>el.hidden=Number(el.dataset.phase)!==phase);
  tokens.forEach(({g,role,name},i)=>{
    const row=labels[i], [x,y]=row[4][phase];
    g.style.transform='translate('+x+'px,'+y+'px)';
    role.textContent=row[pt?1:0];
    name.textContent=row[pt?3:2];
  });
}
all('[data-mode]').forEach(b=>b.addEventListener('click',()=>{phase=Number(b.dataset.mode);drawPlay()}));
const slider=$('#remaining');
const dots=Array.from({length:150},()=>{let d=document.createElement('i');$('.dotbox').append(d);return d});
function calculate(){
  const count=Number(slider.value);
  const percent = new Intl.NumberFormat(pt?'pt-BR':'en',{style:'percent',maximumFractionDigits:1}).format(10/count);
  $('#probability').textContent=percent;
  $('#left').textContent=count;
  $('#calculation').textContent='10 ÷ '+count+' = '+percent;
  slider.setAttribute('aria-valuetext',count+(pt?' restantes, chance de ':' left, chance of ')+percent);
  dots.forEach((el,i)=>el.className=i>=count?'empty':i<10?'hit':'');
}
slider.addEventListener('input',calculate);
$('#reset').addEventListener('click',()=>{slider.value=110;calculate()});
const stats=[
  ['Speed','Velocidade',93,94],
  ['Acceleration','Aceleração',91,94],
  ['Lofted Pass','Passe alto',91,83],
  ['Defensive Awareness','Talento defensivo',92,98],
  ['Physical Contact','Contato físico',85,92],
  ['Jumping','Salto',82,92]
];
const builds=[
  ['Passing','Passe',8,4,7,4],
  ['Dribbling','Drible',7,4,5,4],
  ['Dexterity','Destreza',8,8,10,9],
  ['Lower Body Strength','Força nas pernas',10,6,10,9],
  ['Aerial Strength','Jogo aéreo',4,8,5,6],
  ['Defending','Defesa',8,12,7,10]
];
let view=0;
function compare(){
  const header=[
    ['My builds with Fabio Capello (89)','Minhas builds com Fabio Capello (89)'],
    ['My progression points · Shooting 0','Minha progressão · Chute 0'],
    ['Amadeusz’s builds · Shooting 0','Builds do Amadeusz · Chute 0']
  ][view];
  $('#ratings-caption').textContent=header[pt?1:0];
  const body=$('.ratings tbody');
  body.replaceChildren();
  for (const row of view?builds:stats){
    const tr=document.createElement('tr');
    const n=view===2?4:2;
    const l=tr.insertCell();
    const key=document.createElement('th');
    tr.append(key);
    key.scope='row';key.textContent=row[pt?1:0];
    const r=tr.insertCell();
    l.textContent=row[n];r.textContent=row[n+1];
    if(!view && row[n]!==row[n+1]) (row[n]>row[n+1]?l:r).className='higher';
    body.append(tr);
  }
  all('[data-table]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.table)===view));
  all('[data-note]').forEach(n=>n.hidden=Number(n.dataset.note)!==view);
  $('.byline').hidden=view!==0;
}
all('[data-table]').forEach(b=>b.addEventListener('click',()=>{view=Number(b.dataset.table);compare()}));
function language(){
  document.documentElement.lang=pt?'pt-BR':'en';
  document.title=pt?'Victor Araujo | Portfólio de eFootball':'Victor Araujo | eFootball portfolio';
  $('#en').setAttribute('aria-pressed',!pt);$('#pt').setAttribute('aria-pressed',pt);
  translations.forEach(([node,en,br])=>node.textContent=pt?br:en);
  art.alt=pt?art.dataset.ptAlt:originalAlt;
  $('#viewer img').alt=art.alt;
  drawPlay(); calculate(); compare();
}
for(const id of ['en','pt']){
  $('#'+id).addEventListener('click',()=>{
    if(pt===(id==='pt'))return;
    const anchor=all('main article').reverse().find(el=>el.getBoundingClientRect().top<=window.innerHeight*.45);
    const offset=anchor?.getBoundingClientRect().top;
    pt=id==='pt';language();
    const url=new URL(location.href);if(pt)url.searchParams.set('lang','pt');else url.searchParams.delete('lang');
    history.replaceState(null,'',url);
    if(anchor)window.scrollBy({top:anchor.getBoundingClientRect().top-offset,behavior:'instant'});
  });
}
language();
const modal=$('#viewer');
$('#art-link').addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||window.innerWidth<700||!modal.showModal)return;
  e.preventDefault();modal.showModal();
});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
const anchors=all('.navlinks a');
function highlight(){
  const current=all('main article').find(s=>{
    const r=s.getBoundingClientRect();return r.top<=innerHeight*.4 && r.bottom>innerHeight*.4
  });
  anchors.forEach(a=>a.classList.toggle('active',!!current&&a.hash==='#'+current.id));
}
document.addEventListener('scroll',highlight,{passive:true});highlight();
