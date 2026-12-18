// Each drawing uses a common coordinate system so the same pieces can be
// rearranged into a two-row illustration on a narrow screen.
const tones = [
  ['#f1e1c0','#a7813c','#cc9c48'], ['#dce9e6','#497770','#51877c'],
  ['#f6dfd1','#b45b3b','#d16a42'], ['#dee8d2','#667f46','#7e975f'],
  ['#e1e1ed','#686684','#8583a5']
];
function svgText(x,y,str,size=22,cls='ink',weight=650,anchor='middle') {
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}" class="${cls}">${str}</text>`;
}
function group(x,y,content,s=1,rot=0) {
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${rot})">${content}</g>`;
}
function frame(w,h,content,label,compact=false) {
  return `<svg class="board${compact?' compact':''}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${content}</svg>`;
}
function pen(d,color='',width=2.4,extra='') {
  return `<path d="${d}" fill="none" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${color?`stroke="${color}"`:'class="sketch"'} ${extra}/>`;
}
function shape(d,fill,stroke='#1a2b4d',w=2.4) {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function rounded(x,y,w,h,r,fill,stroke='none',sw=1.7) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}
const flowArrow=pen('M0 0H63M54 -6L63 0L54 6','',1.8);
const tabby='tabby.webp';
function modelFigure(){
  // Parallel copper plates in oblique projection. A small grid of wires links the layers.
  const line='var(--accent)', dark='var(--ink)';
  const cover=shape('M-111 0L-16 -40L111 -5L16 36Z','var(--paper)',dark,1.5);
  const front=shape('M-111 0L16 36L111 -5V2L16 44L-111 8Z','var(--paper)',dark,1.4)+pen('M16 36V44',dark,1.1);
  let hatching='',grid='',posts='';
  for(let i=0;i<32;i++)hatching+=pen(`M${-109+3.9*i} ${2.4+1.1*i}l2.5 6`,dark,.8)+pen(`M${18+2.85*i} ${37-1.23*i}l2.2 5`,dark,.8);
  for(let i=0;i<6;i++){
    const offset=i/5;
    grid+=pen(`M${-111+95*offset} ${-40*offset}l127 36M${-111+127*offset} ${36*offset}l95 -40`,line,.85);
    for(let j=0;j<6;j++){
      const x=-111+95*offset+127*j/5,y=-40*offset+36*j/5;
      if(i>0&&i<5&&j>0&&j<5)grid+=`<circle cx="${x}" cy="${y}" r="2.6" fill="${line}"/>`;
      if(i===0||j===5)posts+=pen(`M${x} ${y+8}v39`,dark,1.1);
    }
  }
  const layer=cover+grid+front+hatching;
  return group(0,49,layer)+posts+layer+group(0,-49,posts+layer);
}
function outputFigure(){
  let chart='';
  const bars=[['mat',72],['sofa',18],['rug',10]];
  for(const [i,[name,percent]] of bars.entries()){
    const y=(i-1)*44, w=percent*1.86;
    chart+=svgText(-85,y+7,name,23,'phrase ink',500,'end')+rounded(-70,y-10,w,20,0,i?'var(--rule)':'var(--accent)')+
      svgText(139,y+6,percent+'%',18,'mono '+(i?'ink':'accent'),500,'end');
    for(let j=1;j<w-6;j+=4)chart+=pen(`M${-70+j} ${y+9}l5 -18`,'var(--paper)',.9,'opacity="0.65"');
  }
  return chart;
}
function overview(compact,simple=false){
  const a=`<image class="cat" href="${tabby}" x="-98" y="-110" width="157" height="142"/>`+
    svgText(0,63,'“The cat sat on the …”',26,'ink phrase');
  const b=modelFigure(),c=outputFigure();
  const labels=simple?['Your words','The model','Possible endings']:['Input text','Transformer','Next token'];
  const description='The model reads “The cat sat on the …” and gives three possible endings: mat 72%, sofa 18%, rug 10%.';
  const label=(x,y,s,size=23)=>svgText(x,y,s,size,'pen ink');
  return compact?frame(415,337,
    group(95,92,a,.69)+group(193,90,flowArrow,.57)+group(319,95,b,.69)+
    label(95,166,labels[0],19)+label(319,179,labels[1],19)+
    group(315,190,flowArrow,.56,147)+group(202,257,c,.84)+label(202,331,labels[2],19),description,true):
    frame(960,266,group(145,122,a)+group(290,122,flowArrow,.89)+group(480,117,b)+group(613,122,flowArrow,.89)+group(803,122,c)+
      label(145,239,labels[0])+label(480,239,labels[1])+label(803,239,labels[2]),description);
}

// Small diagram primitives shared by the walkthroughs and the labs.
function chip(text,x,y,w=94,h=46,tone=1,font=20){
  const [fill,edge]=tones[tone];
  return rounded(x-w/2,y-h/2,w,h,2,fill,edge,1.3)+svgText(x,y+font*.34,text,font,'',550);
}
function matrix(rows,colors=[1],w=60,h=42){
  const x0=-rows[0].length*w/2, y0=-rows.length*h/2;
  return rows.map((row,i)=>row.map((n,j)=>{
    const c=tones[colors[i%colors.length]];
    const x=x0+j*w,y=y0+i*h;
    return rounded(x+2,y+2,w-4,h-4,1,n==='−∞'?'#e3e2da':c[0],n==='−∞'?'#bbb8af':c[2],1.1)+svgText(x+w/2,y+h/2+6,n,17,'mono');
  }).join('')).join('');
}
function stack(labels,colors=[1,2,3],w=170){
  return labels.map((v,i)=>chip(v,0,(i-(labels.length-1)/2)*49,w,39,colors[i%colors.length],18)).join('');
}
function pie(parts){
  let start=-90;
  return parts.map((n,i)=>{
    const arc=`<circle r="49" pathLength="100" stroke="${tones[[3,2,4][i]][2]}" fill="none" stroke-width="27" stroke-dasharray="${n-.6} ${100-n+.6}" transform="rotate(${start})"/>`;
    start+=n*3.6;return arc;
  }).join('')+svgText(0,7,'100%',22);
}
function plot(angle){
  const a=angle*Math.PI/180, x=79*Math.cos(a),y=-79*Math.sin(a);
  return pen('M-92 0H96L88 -6 M96 0L88 6 M0 68V-86L-6 -78 M0 -86L6 -78','',1.6)+
    `<circle r="79" fill="none" stroke="#8e9db8" stroke-dasharray="4 5" stroke-width="1.5"/>`+
    pen('M0 0H77','var(--rule)',3)+group(0,0,pen('M0 0H79L68 -6M79 0L68 6','var(--accent)',3.5),1,-angle)+
    `<circle cx="${x}" cy="${y}" r="5" fill="var(--accent)"/>`+svgText(40,29,`${angle}°`,21,'blue pen');
}
function network(){
  const x=[-82,0,82],rows=[[-33,33],[-60,-20,20,60],[-33,33]];
  let paths='',dots='';
  rows.forEach((col,i)=>col.forEach(y=>{
    if(i) rows[i-1].forEach(from=>paths+=pen(`M${x[i-1]} ${from}L${x[i]} ${y}`,'#8294b8',1.9));
    dots+=`<circle cx="${x[i]}" cy="${y}" r="12" stroke="${tones[i+1][1]}" stroke-width="2" fill="${tones[i+1][0]}"/>`;
  }));
  return paths+dots;
}
function tileGrid(n,active){
  const u=151/n;
  let grid='';
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const on=active===-1||Math.floor(i/(n/2))*2+Math.floor(j/(n/2))===active;
    grid+=rounded(-75+j*u,-75+i*u,u-2,u-2,1,on?'#e39d7d':'#efe6d5',on?'#b45028':'#cfc3ae',1);
  }
  return grid;
}
function weave(){
  let s='';
  for(let i=0;i<4;i++){
    const y=(i-1.5)*40, target=i<2?-40:40;
    s+=chip(`Q${i+1}`,-78,y,56,32,1,16)+pen(`M-47 ${y}L26 ${target}`,'#7b88aa',2);
  }
  return s+chip('K₁ V₁',66,-40,83,41,2,17)+chip('K₂ V₂',66,40,83,41,3,17);
}
function triptych(title,panels,caption,compact=false){
  const panel=([name,drawing])=>svgText(0,-94,name,23,'pen ink')+drawing;
  const desc=[title,...panels.map(p=>p[0])].join('. ');
  if(compact)return frame(412,346,
    group(90,102,panel(panels[0]),.72)+group(181,100,flowArrow,.65)+group(313,102,panel(panels[1]),.72)+
    group(321,180,flowArrow,.62,128)+group(196,264,panel(panels[2]),.83),desc,true);
  return frame(960,266,panels.map((p,i)=>group(160+i*320,153,panel(p))).join('')+
    group(286,148,flowArrow)+group(606,148,flowArrow),desc);
}

function courseDiagrams(){
  const words=stack(['The','cat','sat'],[0,1,2],118),ids=stack(['7','12','5'],[0,1,2],88);
  const vectors=matrix([[1,0],[0,1],[1,1]],[0,1,2]);
  const vals=matrix([[1,0],[0,2],[1,2]],[0,1,2]);
  const sentence=chip('The cat sat',0,0,180,54,0,23);
  const head=matrix([['0.752','1.503']],[3],88);
  const chip1=(t,c=1,w=186)=>chip(t,0,0,w,50,c,21);
  const m=(values,c=1)=>matrix([values],[c],values.length>2?68:82,52);
  const weights=stack(['24.83%','24.83%','50.35%'],[0,1,2]);
  const p=stack(['mat     72%','sofa    18%','rug     10%'],[3,2,4]);
  const heads=stack(['Head 1','Head 2'],[1,2]);
  const multi=stack(['[0.752, 1.503]','[0.2, 0.8]'],[1,2]);
  const cache=stack(['K₁   V₁','K₂   V₂','K₃   V₃'],[1,1,3],132);
  const flash=stack(['m = 3','ℓ ≈ 1.553','u ≈ 8.1405'],[1,2,3]);
  const row1=stack(['m = 2','ℓ ≈ 1.3679','u ≈ 4.7358'],[1,2,3]);
  const sd=matrix([[1,2],[3,0]],[1,2]);
  const split=['Start with a short phrase',['Text',sentence],['Tokens',words],['Token IDs',ids],'Take the first three words. The vocabulary assigns 7 to “The,” 12 to “cat,” and 5 to “sat.” These numbers are labels, not scores.'];
  const lookup=['Look up each ID',['Row numbers',ids],['Embedding table',stack(['7  →  [1, 0]','12  →  [0, 1]','5  →  [1, 1]'],[0,1,2])],['Input matrix',vectors],'Look up three rows, keeping the order of the prompt. Each row has two coordinates, so stacking the rows makes a 3 × 2 matrix.'];
  const five=(rows)=>matrix(rows,[0,1,2,3,4],74,34);
  const prompt=['Split the sentence',['Input',chip1('The cat sat on the',0,215)],['Pieces',five([['The'],['cat'],['sat'],['on'],['the']])],['IDs',five([[7],[12],[5],[3],[9]])],'For this example the tokenizer knows all five words. It treats <strong>“The” and “the”</strong> as different pieces. Each gets its own integer label.'];
  const embed=['Give each word two numbers',['IDs',five([[7],[12],[5],[3],[9]])],['Table lookup',stack(['7 → [1, 0]','12 → [0, 1]','…'],[0,1,2])],['Five rows',five([[1,0],[0,1],[1,1],[1,-1],[-1,1]])],'Look up every ID in a table. Here row 12 contains [0, 1]. Put that pair in the second row of the input because “cat” was the second word.'];
  const context=['Let “the” look back',['Last position',chip1('the',4,104)],['Example weights',stack(['The + cat: 35%','sat + on: 50%','the: 15%'],[1,2,4],184)],['Updated row',chip1('the in context',4)],'An attention head mixes information from all five positions. We’ve grouped the first four weights in pairs. The weights add to 100%, but they do not yet predict the next word.'];
  const readout=['Read the final position',['After the blocks',chip1('5 × 2 matrix')],['Last row',m([1,2],4)],['Three scores',stack(['mat: ln 72','sofa: ln 18','rug: ln 10'],[3,2,4])],'Suppose the last row after normalization is [1, 2]. The output layer compares it with a different column for each ending. For “mat,” 1 × ln 72 + 2 × 0 = ln 72.'];
  const normalize=['Turn scores into chances',['Scores',stack(['ln 72','ln 18','ln 10'],[3,2,4])],['Exponentiate',stack(['72','18','10'],[3,2,4])],['Divide by 100',p],'Exponentiation undoes the natural logarithm: exp(ln 72) = 72. The three results total 100, so the chance of “mat” is 72 ÷ 100 = 0.72. This is softmax.'];
  const block=['One transformer block',blockDiagram,null,null,'Follow the straight line from X to Y. Each branch adds its update back to the original input. With five tokens of width two, all three states are 5 × 2.'];
  const predict=['Turn scores into probabilities',['Final vector',m([1,2])],['Output logits',stack(['ln 72','ln 18','ln 10'],[3,2,4])],['Softmax',p],'Exponentiate each score, then divide by the sum.'];
  const mix=['Mix the value vectors',['Weights',weights],['Values',vals],['Weighted sum',head],'Multiply each row by its weight. The first output is 0.2483 × 1 + 0.2483 × 0 + 0.5035 × 1 ≈ 0.752. Repeat down column two for 1.503.'];
  const scale=['Divide by the key length scale',['Dot products',stack(['1','1','2'],[0,1,2])],['Key width = 2',chip1('√2 ≈ 1.414',1)],['Scaled scores',stack(['0.7071','0.7071','1.4142'],[0,1,2])],'Divide each dot product by √2. For a wider head the typical dot product gets larger; the square root keeps softmax from becoming too sharp just because of width.'];
  const stable=['Shift the origin',['Scaled scores',stack(['0.7071','0.7071','1.4142'],[0,1,2])],['Subtract maximum',chip1('− 1.4142',2)],['Shifted scores',stack(['−0.7071','−0.7071','0'],[0,1,2])],'After subtracting the largest score, the greatest exponential will be exp(0) = 1. No entry can overflow, and the final fractions stay the same.'];
  const gqa=['Share keys and values',['Query heads',stack(['Q₁   Q₂','Q₃   Q₄'],[1,1])],['Two groups',weave()],['Cache size',chip1('½ as many KV',3)],'Four queries share two KV heads. Each query still has its own scores.'];
  return [
    [['From text to prediction',overview,null,null,'Here the model has just three possible endings. It assigns <strong>72% to “mat”</strong>, but it hasn’t picked a word yet. Where do those numbers come from?'],prompt,embed,context,block,readout,normalize,
      ['Feed the prediction back in',['Pick a token',chip1('mat',3,110)],['Append it',stack(['The cat sat','on the mat'],[0,3])],['Predict again',group(0,0,modelFigure(),.66)],'The next prediction now has six tokens of context.']],
    [split,
      ['Count pairs in a tiny corpus',['Words',stack(['cat','cat','car'],[0,0,1])],['Pair counts',stack(['c + a  :  3','a + t  :  2','a + r  :  1'],[3,1,2])],['First merge',chip1('c + a  →  ca',3)],'A frequent pair becomes a new symbol.'],
      ['Apply the next merge',['After round 1',stack(['ca t','ca t','ca r'],[0,0,1])],['Second merge',chip1('ca + t  →  cat',0)],['Result',stack(['cat','cat','ca r'],[3,3,1])],'The same two rules can split an unfamiliar word into known pieces.']],
    [lookup,
      ['Follow the “cat” row',['Token',chip1('cat',1,105)],['Rows 7, 12 and 5',matrix([[1,0],[0,1],[1,1]],[0,1,2])],['Embedding',m([0,1])],'Find row 12 in the middle of this excerpt. Copy the whole row, including the zero. The ID never appears in the output vector.'],
      ['Compare “cat” and “sat”',['Two vectors',matrix([[0,1],[1,1]],[1,2])],['Multiply pairs',stack(['0 × 1 = 0','1 × 1 = 1'],[0,2])],['Add',chip1('0 + 1 = 1',3)],'A dot product turns two matching-length vectors into one score.']],
    [ ['Give tokens a position',['Sequence',words],['Position index',stack(['0','1','2'],[0,1,2],88)],['Angle at 30° / step',stack(['0°','30°','60°'],[0,1,2],96)],'Each coordinate pair uses a fixed angle per position.'],
      ['Rotate one pair',['Start at [1, 0]',plot(0)],['At position 1',plot(30)],['At position 3',plot(90)],'Rotations preserve length. The directions now differ by 60°.'],
      ['Compare relative angles',['Query at 90°',plot(90)],['Key at 30°',plot(30)],['Dot product',chip1('cos 60° = 0.5',3)],'Shift both positions together and the angle between them stays the same.']],
    [ ['Make queries, keys and values',['Input X',vectors],['Three projections',stack(['WQ = I','WK = I','WV = diag(1, 2)'])],['Value rows',vals],'Only the value projection doubles the second coordinate in this example.'],
      ['Score the “sat” query',['Query',m([1,1],2)],['Key rows',vectors],['Dot products',stack(['1 + 0 = 1','0 + 1 = 1','1 + 1 = 2'],[0,1,2])],'Compare the query with every key. The self-match scores highest.'],
      ['Block future tokens',['All dot products',matrix([[1,0,1],[0,1,1],[1,1,2]],[0,1,2])],['Causal pattern',matrix([['✓','−∞','−∞'],['✓','✓','−∞'],['✓','✓','✓']],[0,1,2])],['Masked products',matrix([[1,'−∞','−∞'],[0,1,'−∞'],[1,1,2]],[0,1,2])],'Rows are queries. Columns are keys. The last row can see all three.'],
      scale,stable,
      ['Normalize the last row',['Shifted scores',stack(['−0.7071','−0.7071','0'],[0,1,2])],['Exponentials',stack(['0.493','0.493','1.000'],[0,1,2])],['Divide by 1.986',weights],'Add the exponentials: 0.493 + 0.493 + 1 ≈ 1.986. Divide each entry by the total. The last weight is 1 / 1.986 ≈ 50.35%.'],mix],
    [ ['Project in parallel',['One input',chip1('Hidden rows',0)],['Separate weights',heads],['Two outputs',multi],'Each head uses its own query, key, and value projections.'],
      ['Concatenate, then project',['Two outputs',multi],['One row',matrix([['a','b','c','d']],[1],51,46)],['First coordinate',chip1('a − c = 0.552',3)],'Here a = 0.752 and c = 0.2. The output matrix learns how to combine them.'],
      ['Keep the total width fixed',['Model width',chip1('d = 64',0)],['Four heads',matrix([[16,16],[16,16]],[1,2])],['Concatenation',chip1('4 × 16 = 64',3)],'Each head returns 16 features per token.']],
    [block,
      ['Normalize a single row',['Running state',m([3,4])],['Root mean square',chip1('√12.5 ≈ 3.536',2)],['Divide each entry',m(['0.849','1.131'],3)],'Use unit gains and ignore the tiny epsilon for this example.'],
      ['Add the residual',['Old row',m([3,4])],['Attention update',m([1,'−2'],2)],['New row',m([4,2],3)],'The old state bypasses normalization and joins the update by addition.'],
      ['Gate the hidden features',['Expand',network()],['One gate',stack(['SiLU(1) ≈ 0.731','× 2 ≈ 1.462'],[2,1])],['Down projection',chip1('× 0.5 ≈ 0.731',3)],'This is one contribution to the feed-forward update, before residual addition.']],
    [predict,
      ['Choose the next token',['Distribution',p],['Weighted draw',pie([72,18,10])],['One possible draw',chip1('sofa',2)],'Sampling can choose “sofa” even though “mat” is more likely.'],
      ['Learn from the right answer',['Target',chip1('mat',3)],['Its probability',chip1('0.72')],['Loss in nats',chip1('−ln 0.72 ≈ 0.329',2,212)],'The higher the probability of the true token, the smaller the loss.'],
      ['Send the error backward',['Prediction',stack(['0.72','0.18','0.10'],[3,2,4])],['Subtract target',stack(['1','0','0'],[3,2,4])],['Logit gradients',stack(['−0.28','+0.18','+0.10'],[3,2,4])],'Descending the loss raises the correct logit relative to the others.']],
    [ ['Prefill the prompt',['Input',words],['Per-layer projections',stack(['Keys','Values'],[1,2])],['Store KV rows',cache],'Each layer has its own cache. Old queries are no longer needed.'],
      ['Append one new row',['New token',chip1('on',0,106)],['Append K₄ and V₄',stack(['K₁:₃   V₁:₃','K₄     V₄'],[1,3])],['New attention',chip1('Q₄ × K₁:₄ᵀ',2)],'Softmax over the scaled scores gives weights for the four values.'],gqa],
    [ ['Keep scores on the chip',['Full score matrix',tileGrid(8,-1)],['One tile at a time',tileGrid(8,0)],['Per-row state',stack(['Maximum m','Sum ℓ','Numerator u'])],'A tile can be discarded as soon as it updates the running state.'],
      ['Split a row into pairs',['Four scores',matrix([[1,2,3,0]],[1],50,44)],['Two tiles',sd],['Matching values',matrix([[2,4],[6,8]],[1,2])],'The top row is tile one. Its two scores belong to values 2 and 4. The bottom row waits in GPU memory until we’ve finished the first pair.'],
      ['Process the first tile',['First scores',m([1,2])],['After exp(s − 2)',m(['0.368','1'])],['Running state',row1],'The maximum is 2. Add the weights for ℓ, then multiply them by their values for u: 0.3679 × 2 + 1 × 4 ≈ 4.7358.'],
      ['Read the second pair',['Second scores',m([3,0],2)],['Second values',m([6,8],2)],['New maximum',chip1('max(2, 3, 0) = 3',3,209)],'A larger score has arrived. Before adding any contributions, put the old totals and the new ones on the same scale.'],
      ['Rescale what we’ve seen',['Old state',row1],['New max is 3',chip1('α = exp(2 − 3)',2)],['Rescaled sums',stack(['αℓ ≈ 0.5032','αu ≈ 1.7422'],[2,3])],'Multiply both old sums by the same factor before adding the next tile.'],
      ['Add the second tile',['Scores and values',stack(['s = [3, 0]','v = [6, 8]'],[1,2])],['Updated state',flash],['Divide once',chip1('u / ℓ ≈ 5.2418',3)],'The tiled answer matches full-row softmax, up to floating-point rounding.']]
  ];
}
const diagrams=courseDiagrams();
function blockDiagram(compact){
  const skip=(operation,tone)=>
    pen('M0 0V-65Q0 -75 12 -75H303Q311 -75 311 -65V-24M305 -32L311 -23L317 -32','',2.3)+
    svgText(154,-85,'Residual path',23,'pen ink')+
    pen('M-22 0H365M16 -6L24 0L16 6M133 -6L141 0L133 6M280 -6L288 0L280 6','',2.3)+
    `<circle cx="0" cy="0" r="4" fill="var(--ink)"/>`+
    chip('RMSNorm',78,0,100,52,2,17)+chip(operation,214,0,132,52,tone,18)+
    `<circle cx="311" cy="0" r="19" stroke="var(--ink)" stroke-width="2.4" fill="var(--page)"/>`+pen('M302 0H320M311 -9V9','',2.6);
  const a=skip('Attention',1),b=skip('SwiGLU FFN',3);
  const description='The input X flows around normalization and attention to an addition, giving H. A second skip around normalization and the feed-forward network adds into Y.';
  if(compact)return frame(412,346,
    group(54,112,a,.89)+group(54,292,b,.89)+
    pen('M370 112V168Q370 175 362 175H23Q16 175 16 181V292H38 M30 286L38 292L30 298 M370 292H391 M383 286L391 292L383 298','',1.8)+
    svgText(20,118,'X',21,'blue')+svgText(389,169,'H',21,'blue')+svgText(388,320,'Y',21,'blue'),description,true);
  return frame(960,266,group(86,171,a)+group(532,171,b)+
    pen('M450 171H510 M502 164L511 171L502 178 M890 171H909 M901 164L910 171L901 178','',2.1)+
    svgText(44,179,'X',26,'blue')+svgText(479,152,'H',26,'blue')+svgText(930,179,'Y',26,'blue'),description);
}
function renderDiagram(chapter,step,compact){
  const recipe=diagrams[chapter][step];
  const [title,a,b,c,caption]=recipe;
  if(typeof a==='function')return a(compact);
  return triptych(title,[a,b,c],caption,compact);
}
