const $=selector=>document.querySelector(selector);
const paths={
  panel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  menu:'M3 6h18M3 12h18M3 18h18',
  book:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
  bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z',
  moon:'M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10Z',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  keyboard:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01m4 0h.01m4 0h.01m4 0h.01M6 12h.01m4 0h.01m4 0h.01m4 0h.01M8 15h8"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  restart:'M3 4v6h6M3.4 10a8.5 8.5 0 1 1 1.2 7',
  expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  shrink:'M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5',
  play:'M6.5 4.5A1 1 0 0 1 8 3.7l12 7.5a1 1 0 0 1 0 1.6L8 20.3a1 1 0 0 1-1.5-.8Z',
  pause:'M6 5h4v14H6zM14 5h4v14h-4z',left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
  motion:'<rect x="4" y="5" width="17" height="14" rx="3"/><path d="M1 9v6M11 9l4 3-4 3Z"/>',
  check:'m5 12 5 5 10-10',close:'M6 6l12 12M6 18 18 6',
  sliders:'<path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h3m4 0h11"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  bulb:'M9 18h6m-5 4h4m-5-7c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z',
  quiz:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.8c-1 .4-1 1-1 2M12 17h.01"/>'
};
function icon(key){
  const s=paths[key];
  return `<svg class="icon ${key}-glyph" viewBox="0 0 24 24" aria-hidden="true">${s.startsWith('<')?s:`<path d="${s}"/>`}</svg>`;
}
function nameButton(button,label){button.setAttribute('aria-label',label);button.title=label;}
document.querySelectorAll('[data-icon]').forEach(el=>{
  el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));
  if(el.hasAttribute('aria-label'))el.title=el.getAttribute('aria-label');
});
const glossary={
  'Attention':'How the model blends clues. A word can draw more information from one earlier word than from another.',
  'Autoregressive':'Writing one piece at a time. Each new piece becomes part of the text used to choose the next one.',
  'BPE':'Byte-pair encoding. A way to build a vocabulary by joining pieces that often appear together. For example, “ca” and “t” can become “cat.”',
  'Causal mask':'A rule against peeking ahead. When guessing the next piece, the model can only use what it has read so far.',
  'Context':'The surrounding text the model can use. In “river bank,” the word “river” helps us understand “bank.”',
  'Cross-attention':'Attention whose queries come from one sequence and whose keys and values come from another, such as an encoder’s output.',
  'Cross-entropy':'A loss that measures how much probability a model gives the correct targets. For one true token y, it is −ln p(y).',
  'Decoder':'A stack of transformer blocks that can generate a sequence using causal attention. Some decoders also attend to a separate encoder.',
  'Dot product':'Multiply corresponding vector entries and sum the products. For example, [1, 2] · [3, 4] = 11.',
  'Embedding':'A starting profile for a piece of text. It’s a list of numbers the model learns from examples of how that piece is used.',
  'Encoder':'A part of some models that can read a whole sentence at once and work out how each piece relates to the others.',
  'Feed-forward network (FFN)':'The part of a block that works on the clues gathered at each place separately. It uses the same rules at every place.',
  'FlashAttention':'A way to calculate attention in small batches. The chip keeps running totals so it can avoid writing out a huge table of comparisons.',
  'GQA':'Grouped-query attention. Several searches can use the same labels and notes, so fewer copies need to be stored.',
  'Gradient':'A set of numbers that tells us how the penalty would change if we nudged the model’s settings. It helps guide those adjustments.',
  'Head':'One search for useful clues. Several heads can look for different patterns in the same text at once.',
  'KV cache':'Temporary notes about earlier pieces of text. They save the model from having to prepare the same keys and values again.',
  'Language model (LLM)':'A language model learns patterns from text and can use them to predict what comes next. LLM stands for large language model.',
  'Loss':'A penalty for giving too little chance to the actual next piece of text. Training tries to reduce this penalty.',
  'Logit':'An unnormalized score. Applying softmax across vocabulary logits gives next-token probabilities.',
  'Matrix':'A rectangular array of numbers. An m × n matrix has m rows and n columns. A superscript T denotes the transpose, which swaps them.',
  'Multi-head attention':'Several searches for clues that happen at once. The model combines what each search finds.',
  'Positional encoding':'Information that helps a model tell where a piece is in a sentence. It helps distinguish “Cats chase dogs” from “Dogs chase cats.”',
  'Probability':'How likely something is. A 25% chance is like drawing one winning ticket from four equally likely tickets.',
  'Projection':'A way of turning one list of numbers into another by multiplying and adding entries. The model learns the multipliers.',
  'Q, K, V':'Query, key, and value. A query matches against keys to determine how much of each value is mixed into the output.',
  'Residual connection':'A shortcut that adds a block’s input to an update, preserving a direct path for information and gradients.',
  'RMSNorm':'Root mean square normalization. Divides by a row’s root mean square with a small stabilizer, then applies learned gains.',
  'RoPE':'Rotary position embeddings. Rotate pairs of query and key coordinates by position-dependent angles to encode relative position.',
  'Self-attention':'Attention in which queries, keys, and values are projections of the same sequence.',
  'Softmax':'Converts scores into nonnegative weights that sum to 1 by exponentiating and dividing by the sum of exponentials.',
  'SwiGLU':'A feed-forward layer that multiplies an SiLU-activated branch with another linear branch before projecting back down.',
  'Temperature':'A positive number that divides the logits before sampling. Larger values flatten the distribution.',
  'Token':'A unit from a tokenizer’s vocabulary, such as a word, subword, byte, or punctuation mark.',
  'Tokenizer':'The program that divides text into familiar pieces and looks up the number for each piece.',
  'Training':'Practice with examples. The model predicts hidden text, measures its mistakes and adjusts its settings.',
  'Transformer':'A design for a model that connects clues in text through repeated rounds of attention and updates.',
  'Transformer block':'One round of gathering clues across the text and working on them at each place. The next round gets the updated information.',
  'Vector':'An ordered list of numbers. Its width is the number of coordinates.'
};
const memoryKey='transformer-lab-v1';
let stored;
try{stored=JSON.parse(localStorage.getItem(memoryKey));}catch{}
const saved=new Set(lessons.filter(l=>stored?.saved?.includes?.(l.id)).map(l=>l.id));
// Existing records are from the original, math-based course. Keep the two
// sets of answers separate so either reading path can be completed on its own.
const restore=values=>lessons.map((l,i)=>[0,1,2].includes(values?.[i])?values[i]:0);
const mathProgress=restore(stored?.progress),plainProgress=restore(stored?.plainProgress);
const simpleCourse=lessons.map(({id,links})=>({id,links,...plainLessons[id]}));
let dark=stored?.dark===true,mathMode=false,course=simpleCourse,progress=plainProgress;
function persist(){
  try{localStorage.setItem(memoryKey,JSON.stringify({saved:[...saved],progress:mathProgress,plainProgress,dark}));}catch{}
}
function setMode(math){
  if(math===mathMode)return;
  mathMode=math;course=math?lessons:simpleCourse;progress=math?mathProgress:plainProgress;
  $('#plain-mode').setAttribute('aria-pressed',!math);
  $('#math-mode').setAttribute('aria-pressed',math);
  showChapter(current);
  $('#intro h1').focus({preventScroll:true});
}
$('#plain-mode').onclick=()=>setMode(false);
$('#math-mode').onclick=()=>setMode(true);
$('#other-mode').onclick=()=>setMode(!mathMode);
function applyTheme(){
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('#theme').innerHTML=icon(dark?'sun':'moon');nameButton($('#theme'),`Switch to ${dark?'light':'dark'} mode`);
}
$('#theme').onclick=()=>{dark=!dark;applyTheme();persist();};applyTheme();
const narrow=matchMedia('(max-width:1000px)'),compact=matchMedia('(max-width:560px)');
let current=0,step=0,timer=null,quizIndex=0;
const theater=$('#theater'),overlay=$('#overlay');
function toggleMenu(open){
  document.body.classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open);
  nameButton($('#menu'),open?'Close chapter menu':'Open chapter menu');
  $('#main').inert=open;
  if(open)$('#chapters [aria-current]').focus({preventScroll:true});
}
function toggleSidebar(){
  if(narrow.matches)toggleMenu(!document.body.classList.contains('open'));
  else{
    const collapsed=document.body.classList.toggle('collapsed');
    nameButton($('#collapse'),`${collapsed?'Show':'Collapse'} sidebar`);$('#collapse').setAttribute('aria-expanded',!collapsed);
  }
}
$('#collapse').onclick=$('#menu').onclick=toggleSidebar;
$('#scrim').onclick=()=>toggleMenu(false);
narrow.onchange=()=>toggleMenu(false);
compact.onchange=draw;
function updateProgress(){
  const count=progress.filter(p=>p===2).length;
  $('#progress').value=count;$('#percentage').textContent=Math.round(count*100/lessons.length)+'%';
  const parts=mathMode?{0:'Foundations',4:'Inside the model',8:'Efficient inference'}:{0:'Reading words',4:'Connecting ideas',8:'Saving work'};
  $('#chapters').innerHTML=course.map((l,i)=>(parts[i]?`<h3>${parts[i]}</h3>`:'')+`<button class="chapter ${progress[i]===2?'done':''}" ${i===current?'aria-current="page"':''} data-chapter="${i}"><span class="number">${String(i+1).padStart(2,'0')}</span>${l.name}${progress[i]===2?icon('check')+'<span class="sr-only"> (completed)</span>':''}</button>`).join('');
}
function bookmark(){
  const btn=$('#save'),active=saved.has(lessons[current].id);
  btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',active);nameButton(btn,active?'Remove bookmark':'Bookmark chapter');
}
function toggleBookmark(id){if(saved.has(id))saved.delete(id);else saved.add(id);persist();bookmark();}
function framesForChapter(){return mathMode?diagrams[current]:course[current].steps;}
function draw(){
  const panel=$('#illustration');
  panel.innerHTML=mathMode?renderDiagram(current,step,compact.matches):framesForChapter()[step][2](compact.matches);
  panel.firstElementChild.classList.add('figure-in');
}
function renderStep(){
  const frames=framesForChapter(),last=step===frames.length-1;
  const title=frames[step][0],caption=frames[step][mathMode?4:1];
  $('#figure-no').textContent=`Fig. ${current+1}.${step+1}`;
  $('#figure-title').textContent=title;
  $('#narration').innerHTML=caption;
  $('#step-name').textContent=`Step ${step+1} of ${frames.length}`;
  if(last)stop();
  $('#prev').disabled=step===0;
  $('#next').innerHTML=(last?(mathMode?'Read lesson':'Try it'):'Next step')+icon('right');
  $('#steps').innerHTML=frames.map((d,i)=>`<button aria-label="Step ${i+1}: ${d?d[0]:'Overview'}" ${i===step?'aria-current="step"':''} class="${i<=step?'filled':''}" title="${d?d[0]:'Overview'}" data-step="${i}"></button>`).join('');
  draw();
}
function changeStep(to){stop();step=Math.max(0,Math.min(framesForChapter().length-1,to));renderStep();}
function stop(){
  clearInterval(timer);timer=null;$('#play').innerHTML=icon('play');nameButton($('#play'),'Play walkthrough');
}
function togglePlay(){
  if(timer){stop();return;}
  if(step===framesForChapter().length-1)changeStep(0);
  timer=setInterval(()=>{step++;renderStep();},9500);
  $('#play').innerHTML=icon('pause');nameButton($('#play'),'Pause walkthrough');
}
$('#play').onclick=togglePlay;
$('#restart').onclick=()=>changeStep(0);
$('#prev').onclick=()=>changeStep(step-1);
$('#next').onclick=()=>{
  if(step<framesForChapter().length-1)changeStep(step+1);
  else{closeTheater();$('#content').scrollIntoView();$('#content h2').focus({preventScroll:true});}
};
$('#steps').onclick=e=>{const b=e.target.closest('[data-step]');if(b){changeStep(Number(b.dataset.step));$('#steps [aria-current]').focus({preventScroll:true});}};
function closeTheater(){
  if(!theater.open)return;
  theater.close();$('#stage-home').append($('#stage'));$('#expand').innerHTML=icon('expand');nameButton($('#expand'),'Expand walkthrough');$('#expand').focus({preventScroll:true});
}
function expand(){
  if(theater.open)return closeTheater();
  theater.append($('#stage'));theater.showModal();$('#expand').innerHTML=icon('shrink');nameButton($('#expand'),'Exit expanded walkthrough');$('#expand').focus();
}
$('#expand').onclick=expand;
theater.oncancel=e=>{e.preventDefault();closeTheater();};
theater.onclick=e=>{if(e.target===theater)closeTheater();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
function renderContent(lesson){
  const body=mathMode?lesson.body:lesson.text;
  $('#content').innerHTML=body.trim().split('\n').map(line=>{
    if(line==='@work')return workedExample(lesson.id);
    if(line==='@lab')return createExperiment(current);
    if(line==='@decoder')return decoderLab();
    if(line.startsWith('## '))return `<h2 tabindex="-1">${line.slice(3)}</h2>`;
    if(line.startsWith('!')){const [title,text]=line.slice(1).split('||');return `<aside class="note">${icon('bulb')}<p><strong>${title}</strong> ${text}</p></aside>`;}
    if(line.startsWith('=')){const [formula,text]=line.slice(1).split('||');return mathBox(formula+(text?`<small>${text}</small>`:''));}
    return `<p>${line}</p>`;
  }).join('');
  if(mathMode){
    bindExperiment(current);
    bindWorking(lesson.id);
  }else{
    $('#content').insertAdjacentHTML('afterbegin',`<section class="lab everyday"><h2 tabindex="-1">${lesson.heading}</h2><p>${lesson.prompt}</p><div class="lab-controls">${choices(lesson.options)}</div><div class="lab-results" aria-live="polite">${lesson.result(0)}</div></section>`);
    const buttons=document.querySelectorAll('.everyday .choice');
    buttons.forEach((button,i)=>button.onclick=()=>{
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
      $('.everyday .lab-results').innerHTML=lesson.result(i);
    });
  }
  $('#other-mode').innerHTML=(mathMode?'Read the plain English version':`See the math: ${lessons[current].name}`)+icon('right');
  $('#further').innerHTML=`<details><summary>Sources &amp; further reading</summary>${lesson.links.map(([title,href])=>`<p><a href="${href}" rel="noopener noreferrer" target="_blank">${title} ↗</a></p>`).join('')}</details>`;
}
function lessonNav(){
  const next=course[current+1];
  const nextLink=next?`<button data-chapter="${current+1}" class="button primary">${next.name}${icon('right')}</button>`:`<button class="button primary" id="review">Course summary ${icon('right')}</button>`;
  $('#lesson-nav').innerHTML=(current?`<button class="button outline prev-chapter" aria-label="Previous chapter" data-chapter="${current-1}">${icon('left')}<span>Previous chapter</span></button>`:'<span>Chapter 1 of 10</span>')+nextLink;
  if(!next)$('#review').onclick=()=>showModal('review');
}
function renderQuiz(){
  const [question,options,key,reason,hints]=course[current].checks[quizIndex];
  const quiz=$('#quiz');
  quiz.innerHTML=`<div class="quiz-top"><div class="overline">${icon('quiz')}Knowledge check</div><span class="duration">${quizIndex+1} of 2</span></div><h2 tabindex="-1">${question}</h2>`+options.map((s,i)=>`<button class="answer"><span class="letter">${'ABC'[i]}</span>${s}</button>`).join('')+`<div id="feedback" role="status"></div><div id="quiz-action"></div>`;
  function answer(i){
    const correct=i===key;
    quiz.querySelectorAll('.answer').forEach((btn,j)=>{
      btn.classList.remove('wrong');btn.querySelector('.icon')?.remove();
      if(i===j){btn.classList.add(correct?'correct':'wrong');btn.insertAdjacentHTML('beforeend',icon(correct?'check':'close'));}
      btn.disabled=correct;
    });
    $('#feedback').innerHTML=`<p class="feedback ${correct?'good':'retry'}"><strong>${correct?'Correct!':'Try again.'}</strong> ${correct?reason:hints[i]}</p>`;
    if(!correct)return;
    progress[current]=Math.max(progress[current],quizIndex+1);persist();updateProgress();
    $('#quiz-action').innerHTML=`<div class="quiz-next"><button class="${quizIndex?'text-button':'button primary'}">${quizIndex?icon('restart')+'Practice again':'Next question'+icon('right')}</button></div>`;
    $('#quiz-action button').onclick=()=>{
      quizIndex=1-quizIndex;renderQuiz();quiz.scrollIntoView({block:'nearest'});$('#quiz h2').focus({preventScroll:true});
    };
    if(quizIndex)$('#quiz-action .quiz-next').insertAdjacentHTML('afterbegin',`<strong class="complete">${icon('check')} Chapter complete</strong>`);
  }
  quiz.querySelectorAll('.answer').forEach((btn,i)=>btn.onclick=()=>answer(i));
  if(progress[current]===2&&quizIndex===1&&quiz.dataset.review==='true')answer(key);
  quiz.dataset.review='false';
}
function showChapter(index){
  stop();closeTheater();overlay.close();toggleMenu(false);
  current=index;
  step=0;quizIndex=progress[current]===0?0:1;
  const l=course[current];document.title=l.title+' · Transformer Lab';
  updateProgress();
  $('#intro').innerHTML=`<div class="meta"><span class="eyebrow">Chapter ${String(current+1).padStart(2,'0')}</span><span class="duration">${mathMode?`${l.minutes} min read`:'3 min read'}</span></div><h1 tabindex="-1">${l.title}</h1><button id="save" class="icon-btn">${icon('bookmark')}</button><p>${l.intro}</p>`;
  $('#save').onclick=()=>toggleBookmark(l.id);bookmark();
  renderStep();renderContent(l);$('#quiz').dataset.review='true';renderQuiz();lessonNav();
  window.scrollTo(0,0);
  const active=$('.chapter[aria-current]');
  if(!narrow.matches&&active.getBoundingClientRect().bottom>innerHeight)active.scrollIntoView({block:'nearest'});
}
function modalResults(type){
  const results=$('#results');
  if(type==='glossary'){
    const term=$('#search').value.toLowerCase().trim();
    const found=Object.entries(glossary).filter(([k,v])=>(k+' '+v).toLowerCase().includes(term));
    results.innerHTML=found.length?`<dl>${found.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`:'<p>No matching terms. Try “token” or “attention.”</p>';
  }else if(type==='keys'){
    results.innerHTML=[['Previous / next step','← →'],['Play / pause walkthrough','Space'],['Expand / shrink walkthrough','F'],['Bookmark chapter','B'],['Open glossary','G'],['Show keyboard shortcuts','?'],['Close panel','Esc']].map(([t,k])=>`<div class="row">${t}<span>${k.split(' ').map(key=>`<kbd>${key}</kbd>`).join(' ')}</span></div>`).join('');
  }else if(type==='bookmarks'){
    results.innerHTML=saved.size?course.map((l,i)=>saved.has(l.id)?`<div class="row"><button class="text-button" data-chapter="${i}">${i+1}. ${l.name}</button><button data-remove="${l.id}" class="icon-btn" aria-label="Remove ${l.name}">${icon('close')}</button></div>`:'').join(''):'<p>No bookmarks yet. Use the bookmark beside any chapter title to save it here.</p>';
    results.querySelectorAll('[data-remove]').forEach(btn=>btn.onclick=()=>{toggleBookmark(btn.dataset.remove);modalResults(type);});
  }else{
    const total=progress.filter(p=>p===2).length;
    results.innerHTML=`<p><strong>${mathMode?'With the math':'Plain English'}: ${total} of 10 chapters complete.</strong> ${total===10?'You followed a sentence from its first pieces to the next prediction. Revisit any chapter to practice again.':'Answer both questions in each chapter to complete it.'} Progress is separate for each version.</p>`+course.map((l,i)=>`<div class="row"><button class="text-button" data-chapter="${i}">${i+1}. ${l.name}</button>${progress[i]===2?icon('check'):`${progress[i]}/2`}</div>`).join('');
  }
}
function showModal(type){
  stop();closeTheater();toggleMenu(false);
  const title={glossary:'Glossary',bookmarks:'Bookmarks',keys:'Keyboard shortcuts',review:'Course summary'}[type];
  overlay.innerHTML=`<header><h2 id="dialog-title">${title}</h2><button class="icon-btn" aria-label="Close">${icon('close')}</button></header>${type==='glossary'?'<input id="search" placeholder="Search terms and definitions" aria-label="Search glossary" type="search" autofocus>':''}<div id="results"></div>`;
  modalResults(type);overlay.querySelector('header button').onclick=()=>overlay.close();
  if(type==='glossary')$('#search').oninput=()=>{modalResults(type);$('#results').scrollTop=0;};
  overlay.showModal();
}
overlay.onclick=e=>{if(e.target===overlay)overlay.close();};
overlay.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();overlay.close();}};
document.querySelectorAll('[data-modal]').forEach(btn=>btn.onclick=()=>showModal(btn.dataset.modal));
// Book readers and embedded file previews may suppress fragment navigation.
// Render on the click itself; the URL is only an optional history entry.
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-chapter]');
  if(!button)return;
  const index=Number(button.dataset.chapter);
  const hash='#'+lessons[index].id;
  showChapter(index);
  $('#intro h1').focus({preventScroll:true});
  if(hash!==location.hash){
    try{history.pushState(null,'',hash);}catch{/* Some viewers disallow URL changes. */}
  }
});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,select,textarea')||overlay.open)return;
  if(e.key==='Escape'&&document.body.classList.contains('open')){toggleMenu(false);$('#menu').focus();return;}
  if(document.body.classList.contains('open'))return;
  const key=e.key.toLowerCase();
  if(key==='?')showModal('keys');
  if(key==='g')showModal('glossary');
  if(key==='b')$('#save').click();
  if(key==='f')expand();
  const box=$('#stage').getBoundingClientRect();
  if(box.bottom<100||box.top>innerHeight)return;
  if(key==='arrowleft')changeStep(step-1);
  if(key==='arrowright')changeStep(step+1);
  if(key===' '&&!e.target.closest('button,a,summary')){e.preventDefault();togglePlay();}
});
function fromLocation(){
  const index=Math.max(0,lessons.findIndex(l=>l.id===location.hash.slice(1)));
  if(index!==current||!$('#intro h1'))showChapter(index);
}
window.addEventListener('hashchange',fromLocation);
window.addEventListener('popstate',fromLocation);
fromLocation();
