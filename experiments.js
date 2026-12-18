function softmax(scores){
  const max=Math.max(...scores);
  const e=scores.map(x=>Math.exp(x-max));
  const sum=e.reduce((a,b)=>a+b,0);
  return e.map(x=>x/sum);
}
function dot(a,b){return a.reduce((sum,x,i)=>sum+x*b[i],0);}
const fixed=(n,d=3)=>Number(n.toFixed(d)).toString().replace('-','−');
function bars(labels,weights,colors=[3,2,4]){
  return labels.map((s,i)=>`<div class="bar-row">${s}<i><span style="width:${weights[i]*100}%;background:${tones[colors[i]??1][2]}"></span></i><b>${fixed(100*weights[i],2)}%</b></div>`).join('');
}
const mathBox=(s)=>`<div class="mathbox">${s}</div>`;
const tiles=(labels,highlight,off=()=>false)=>`<div class="tiles">${labels.map((s,i)=>highlight(i)?`<b>${s}</b>`:`<span class="${off(i)?'off':''}">${s}</span>`).join('')}</div>`;
const table=(headers,rows,active=-1)=>`<table class="mini-table"><thead><tr>${headers.map(s=>`<th>${s}</th>`).join('')}</tr></thead><tbody>${rows.map((row,i)=>`<tr ${active===i?'class="active"':''}>${row.map(s=>`<td>${s}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const choices=(options,selected=0)=>options.map((s,i)=>`<button class="choice" data-choice="${i}" aria-pressed="${i===selected}">${s}</button>`).join('');
const range=(label,min,max,step,value)=>`<label class="range-control">${label} <input type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output>${value}</output></label>`;
const toyLogits=[72,18,10].map(Math.log);
const toyLabels=['mat','sofa','rug'];
const tokens=['The','cat','sat'];
const embeds=[[1,0],[0,1],[1,1]];
function connections(i,weights){
  const x=j=>80+148*j;
  const links=weights.map((w,j)=>{
    if(!w)return '';
    const end=x(j);
    return pen(`M${x(i)} 53C${x(i)} 115 ${end} 76 ${end} 137`,'#527af0',1+7*w)+
      pen(`M${end-6} 132l6 8 6-8`,'#527af0',2.7);
  }).join('');
  const nodes=tokens.map((t,j)=>chip(t,x(j),32,96,39,j)+
    (i>=j?chip(t,x(j),167,96,39,j):svgText(x(j),174,'masked',18,'soft'))).join('');
  return frame(456,198,links+nodes,`The ${tokens[i]} query matches ${tokens.slice(0,i+1).join(' and ')}. Thicker lines mean larger attention weights.`);
}
const examples=[
  {
    title:'What would you predict?',prompt:'Choose a possible ending to “The cat sat on the …” and compare it with our tiny model’s prediction.',
    controls:choices(toyLabels,-1),initial:-1,
    show(i){return i<0?'<p>Our example has just three possible endings. Which sounds most likely to you?</p>':
      `<p><strong>The cat sat on the ${toyLabels[i]}.</strong> ${['You picked the highest-probability ending.','That works, too. The model gives it an 18% chance.','A perfectly possible ending, even at 10%.'][i]}</p>`+bars(toyLabels,[.72,.18,.1])+`<p>These are illustrative probabilities. The three bars add up to 100%. The model could sample any of the three, but greedy decoding would always choose “mat.”</p>`;}
  },
  {
    title:'Try a tiny vocabulary',prompt:'Change the word and watch the token count. Our example knows “cat,” “s,” “sit,” “ting,” “ca,” and “r,” among other pieces.',
    controls:choices(['cat','cats','sitting','car']),
    show(i){
      const bits=[['cat'],['cat','s'],['sit','ting'],['ca','r']][i], ids={cat:12,s:6,sit:18,ting:22,ca:4,r:17};
      return `<strong>${bits.length} token${bits.length===1?'':'s'}</strong>`+tiles(bits,()=>true)+`<p>IDs: <span class="mono">[${bits.map(t=>ids[t]).join(', ')}]</span>. ${['A familiar piece needs one lookup.','One extra character adds a whole position here.','The split follows the vocabulary, not a spelling rule.','Without a “car” entry, we reuse “ca” and “r.”'][i]}</p>`;
    }
  },
  {
    title:'Follow a lookup',prompt:'Select an input token. The highlighted row is copied into the model’s input for that position.',
    controls:choices(tokens,1),initial:1,
    show(i){const id=[7,12,5][i];return table(['ID','Token','x₁','x₂'],tokens.map((t,j)=>[[7,12,5][j],t,...embeds[j]]),i)+mathBox(`E[${id}, :] = [${embeds[i].join(', ')}]`)+`<p>The table above shows just the three rows used in this phrase. Repeating “${tokens[i]}” would reuse the same row.</p>`;}
  },
  {
    title:'Turn a position into an angle',prompt:'Start with [1, 0]. Each step turns it 30° counterclockwise. Move the slider to change the position.',
    controls:range('Position p',0,12,1,3),
    show(_,p){const angle=p*30,rad=angle*Math.PI/180;
      return frame(320,196,group(160,101,plot(angle)),`Vector at ${angle} degrees`)+mathBox(`[cos ${angle}°, sin ${angle}°] ≈ [${fixed(Math.cos(rad))}, ${fixed(Math.sin(rad))}]`)+`<p>${p===12?'One pair has wrapped around to the start. Multiple frequencies help distinguish positions over longer distances.':'The squared coordinates still add up to 1 before rounding. Only the direction changes.'}</p>`;}
  },
  {
    title:'Move the query',prompt:'Choose which token is asking the question. Watch the future disappear and the remaining weights rebalance.',
    controls:choices(tokens,2),initial:2,
    show(i){
      const q=embeds[i],s=embeds.map((k,j)=>j>i?-Infinity:dot(q,k)/Math.SQRT2),a=softmax(s),out=[dot(a,[1,0,1]),dot(a,[0,2,2])];
      return connections(i,a)+mathBox(`q = [${q.join(', ')}]<br>Scores = [${s.map(x=>isFinite(x)?fixed(x):'−∞').join(', ')}]`)+bars(tokens,a,[0,1,2])+mathBox(`Weighted value = [${out.map(n=>fixed(n)).join(', ')}]`)+`<p>${['The first position has just one unmasked key. It receives all the weight.','The “sat” key is masked. Even a strong match there can’t affect this output.','Every position is visible. “sat” receives just over half the weight.'][i]}</p>`;
    }
  },
  {
    title:'Split a width of 64',prompt:'Change the head count at a fixed model width. Assume standard multi-head attention and a 5-token prompt.',
    controls:choices(['1 head','2 heads','4 heads','8 heads','16 heads'],2),initial:2,
    show(i){const h=2**i,d=64/h;return tiles(Array(h).fill(d),j=>j%2===0)+mathBox(`${h} × ${d} = 64 features<br>${h} × 5 × 5 = ${h*25} score entries`)+`<p>Each tile is a head labeled with its value width. The feature count stays fixed while the number of separate score matrices changes.</p>`;}
  },
  {
    title:'Trace a residual connection',prompt:'Scale an example attention update [1, −2] before adding it to the running state [3, 4].',
    controls:range('Update scale',0,2,.25,1),
    show(_,scale){const a=3+scale,b=4-2*scale,rms=Math.sqrt((a*a+b*b)/2);
      return mathBox(`H = [3, 4] + ${scale} × [1, −2]<br>H = [${a}, ${b}] &nbsp; RMS ≈ ${fixed(rms)}<br>RMSNorm(H) ≈ [${fixed(a/rms)}, ${fixed(b/rms)}]`)+`<p>${scale===0?'With no update, the state passes through unchanged.':'The FFN sees the normalized version of H, while the residual path keeps H itself.'} Gains are 1 and ε is omitted here.</p>`;}
  },
  {
    title:'Change the temperature',prompt:'Keep the logits fixed. Watch what happens to the chances of “mat,” “sofa,” and “rug.”',
    controls:range('Temperature T',.1,3,.1,1),
    show(_,t){const a=softmax(toyLogits.map(x=>x/t));return bars(toyLabels,a)+`<p>${t===1?'At T = 1 we recover the original probabilities.':t<1?'The top token gains probability as temperature falls.':'The lower-ranked tokens gain probability as temperature rises.'} The ranking stays the same. Percentages are rounded.</p>`;}
  },
  {
    title:'Size the KV cache',prompt:'For one sequence, use 32 layers, 32 query heads, width 128 per head, and 2 bytes per element. Change how many KV heads they share.',
    controls:choices(['32 KV · MHA','8 KV · GQA','1 KV · MQA'],1)+range('Tokens',1024,32768,1024,8192),initial:1,
    show(i,n){const h=[32,8,1][i],mib=2*32*n*h*128*2/2**20;
      return mathBox(`2 × 32 × ${n} × ${h} × 128 × 2 bytes<br>= ${mib.toLocaleString('en-US')} MiB = ${fixed(mib/1024,5)} GiB`)+`<p>${h===32?'Each query has its own KV head.':`${32/h} query heads share each KV head. That’s ${32/h}× less cache storage than standard multi-head attention.`} This omits allocator overhead and model weights.</p>`;}
  },
  {
    title:'Compute one row, two tiles',prompt:'Advance through the tiles. Keep the running maximum, denominator, and numerator, then compare with a single full softmax.',
    controls:choices(['1 · First tile','2 · Rescale & add','3 · Compare']),
    show(i){
      const s=[1,2,3,0],v=[2,4,6,8];
      let m=-Infinity,l=0,u=0,detail='',rows=[];
      for(let k=0;k<=(i===0?0:1);k++){
        const scores=s.slice(k*2,k*2+2),values=v.slice(k*2,k*2+2),next=Math.max(m,...scores),alpha=Math.exp(m-next),w=scores.map(x=>Math.exp(x-next));
        const dl=w[0]+w[1],du=dot(w,values);
        detail=mathBox(`α = ${fixed(alpha,4)}<br>ℓ′ ≈ ${fixed(alpha*l,4)} + ${fixed(dl,4)} = ${fixed(alpha*l+dl,4)}<br>u′ ≈ ${fixed(alpha*u,4)} + ${fixed(du,4)} = ${fixed(alpha*u+du,4)}`);
        m=next;l=l*alpha+dl;u=u*alpha+du;rows.push([k+1,m,fixed(l,4),fixed(u,4)]);
      }
      const full=dot(softmax(s),v);
      return tiles(s.map(x=>'s = '+x),k=>i===2||Math.floor(k/2)===i,k=>i===0&&k>1)+table(['Tile','m','ℓ','u'],rows,i)+
        (i<2?detail+`<p>${i===0?'The next tile is still hidden from this calculation. The current weighted average is 4.7358 / 1.3679 ≈ 3.4621.':'The new maximum is 3. Rescale the old sums by exp(−1) and add the contributions for values 6 and 8.'} Totals use unrounded numbers.</p>`:mathBox(`Tiled: u / ℓ ≈ ${fixed(u/l,6)}<br>Full: softmax(s) · v ≈ ${fixed(full,6)}`)+'<p><strong>Same answer.</strong> We kept only the running statistics between tiles. With vector values, u has one entry per value coordinate.</p>');
    }
  }
];
// Run a complete single-head, one-block forward pass for the last position.
// Each column of U is one output token's readout vector.
function tinyDecoder(dog){
  const words=['The',dog?'dog':'cat','sat'];
  const X=[[1,0],[0,dog?-1:1],[1,1]];
  const norm=x=>x.map(v=>v/Math.sqrt(dot(x,x)/2+.00001));
  const rotate=([a,b],i)=>{
    const c=Math.cos(i*Math.PI/6),s=Math.sin(i*Math.PI/6);
    return [a*c-b*s,a*s+b*c];
  };
  const input=X.map(norm),keys=input.map(rotate),query=keys[2];
  const values=input.map(([x,y])=>[x,2*y]);
  const scores=keys.map(k=>dot(query,k)/Math.SQRT2),weights=softmax(scores);
  const attention=[0,1].map(j=>dot(weights,values.map(v=>v[j])));
  const h=X[2].map((v,j)=>v+attention[j]);
  const ffn=norm(h).map(v=>.5*v*v/(1+Math.exp(-v)));
  const y=h.map((v,j)=>v+ffn[j]),last=norm(y);
  const vocabulary=['The','cat','dog','sat','on','down'];
  const columns=[[-1,0],[0,-1],[-1,-1],[0,0],[0,2],[3,0]];
  const logits=columns.map(col=>dot(last,col)),p=softmax(logits);
  const vec=v=>'['+v.map(x=>fixed(x)).join(', ')+']';
  return `<p><strong>1. Input → normalized keys and values</strong></p>
    <p>Use unit gains and ε = 0.00001 for all RMSNorms. Q and K use identity projections, then rotate by 30° per position. For V, double the normalized second coordinate without rotating.</p>
    ${table(['Token','Input','RMSNorm'],words.map((t,i)=>[t,vec(X[i]),vec(input[i])]))}
    ${table(['Token','Key','Value'],words.map((t,i)=>[t,vec(keys[i]),vec(values[i])]))}
    <p><strong>2. Attention → first residual</strong></p>
    <p>The final query equals the “sat” key. Dot it with each key and divide by √2. The final position can see all three tokens.</p>
    ${mathBox(`Scores ≈ ${vec(scores)}<br>Weights ≈ ${vec(weights)}<br>Weighted sum ≈ ${vec(attention)}<br>H = [1, 1] + sum ≈ ${vec(h)}`)}
    <p><strong>3. Feed-forward → second residual</strong></p>
    <p>Use identity gate and up projections, and half the identity for the down projection. That makes each FFN output 0.5 × SiLU(v) × v, with v the corresponding normalized coordinate.</p>
    ${mathBox(`RMSNorm(H) ≈ ${vec(norm(h))}<br>FFN update ≈ ${vec(ffn)}<br>Y = H + update ≈ ${vec(y)}<br>Final RMSNorm(Y) ≈ ${vec(last)}`)}
    <p><strong>4. Vocabulary logits → softmax</strong></p>
    <p>Dot the final vector with each column of U. For “on” that’s 2 × ${fixed(last[1])}; for “down” it’s 3 × ${fixed(last[0])}. Temperature is 1.</p>
    ${table(['Token','U column','Logit'],vocabulary.map((t,i)=>[t,vec(columns[i]),fixed(logits[i])]))}
    ${bars(vocabulary,p,[0,1,4,2,3,1])}
    <p><strong>Most likely: “${vocabulary[p.indexOf(Math.max(...p))]}.”</strong> Switching the middle token changes its key and value, not the last query. The difference passes through both residuals to the prediction. These are hand-set weights, not a claim about animal behavior.</p>`;
}
function decoderLab(){
  return `<section class="lab" id="decoder"><div class="overline">${icon('sliders')}End-to-end example</div><h3>Change one token</h3><p>Pick a prompt and follow the last row. Every number below is calculated from the chosen input, rounded only for display.</p><div class="lab-controls">${choices(['The cat sat','The dog sat'])}</div><div class="lab-results" aria-live="polite">${tinyDecoder(false)}</div></section>`;
}
function createExperiment(chapter){
  const e=examples[chapter];
  return `<section class="lab"><div class="overline">${icon('sliders')}Try it yourself</div><h3>${e.title}</h3><p>${e.prompt}</p><div class="lab-controls">${e.controls}</div><div class="lab-results" aria-live="polite"></div></section>`;
}
function bindExperiment(chapter){
  const lab=document.querySelector('.lab'),e=examples[chapter],slider=lab.querySelector('input'),options=lab.querySelectorAll('[data-choice]');
  let choice=e.initial??0;
  function update(){
    if(slider)lab.querySelector('output').value=slider.value;
    lab.querySelector('.lab-results').innerHTML=e.show(choice,Number(slider?.value));
  }
  options.forEach((btn,i)=>btn.onclick=()=>{
    choice=i;options.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));update();
  });
  if(slider)slider.oninput=update;
  const prompts=document.querySelectorAll('#decoder .choice');
  prompts.forEach((btn,i)=>btn.onclick=()=>{
    prompts.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    document.querySelector('#decoder .lab-results').innerHTML=tinyDecoder(i===1);
  });
  update();
}
