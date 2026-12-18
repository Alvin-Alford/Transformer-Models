// The lines accumulate so a learner can compare each result to the one above it.
const workings={
  overview:{
    title:'How would you actually pick “sofa”?',
    prompt:'Imagine a bag of 100 numbered tickets. We’ll use it to sample one token, then put the ticket back. The bag is a way to picture sampling, not how the model learned these probabilities.',
    lines:[
      ['Turn probabilities into counts','100 × [0.72, 0.18, 0.10] = [72, 18, 10]','The probabilities add to one, so all 100 tickets get a label. A real sampler can use fractions smaller than a hundredth.'],
      ['Give “mat” the first 72 tickets','mat: 1 through 72','The first interval starts at 1 and ends at 72. Every ticket has the same chance of being drawn.'],
      ['Add the next 18','sofa: 73 through 72 + 18 = 90','Count both ends: 90 − 73 + 1 = 18. The endpoint 90 is the cumulative count, not a 90% chance of choosing “sofa.”'],
      ['Assign the remaining tickets','rug: 91 through 100','We now have three non-overlapping intervals. In code, we could draw a uniform number in [0, 1) and compare it with 0.72 and 0.90 instead.'],
      ['Read a draw of 86','72 < 86 ≤ 90  →  sofa','Append “sofa” to the prompt. Recalculate the distribution for the longer sentence before drawing again. Reusing these same intervals would ignore the word we just chose.']
    ],
    check:['How many tickets would give you something other than “mat”?',28,0,'Combine the ticket counts for “sofa” and “rug.”','There are 18 + 10 = 28 such tickets, so the chance is 28%.']
  },
  tokenization:{
    title:'Build a tokenizer with two merges',
    prompt:'Use the three training words cat, cat, car. We’ll count adjacent characters inside each word. No pair crosses a word boundary.',
    lines:[
      ['List the neighboring pairs','cat → (c,a) (a,t)  twice<br>car → (c,a) (a,r)  once','A three-character word has two neighboring pairs. Across three words that makes six pair occurrences, even though there are only three distinct pairs.'],
      ['Make a tally','(c,a): 3   (a,t): 2   (a,r): 1','Each “cat” contributes one (c,a), and “car” contributes one more. The most frequent pair is (c,a). Record it as the first merge rule.'],
      ['Replace every occurrence of that pair','[ca, t]   [ca, t]   [ca, r]','We started with nine symbols. Each of three replacements turns two symbols into one, leaving six.'],
      ['Count again on the new boundaries','(ca,t): 2   (ca,r): 1','The old pair (a,t) is gone. Its a has become part of ca. Make (ca,t) → cat the second rule, then stop training.'],
      ['Apply the rules to an unseen word','[c, a, t, s] → [ca, t, s] → [cat, s]','Assume s belongs to our starting alphabet. No rule joins cat and s. Look up those pieces separately to get [12, 6]; concatenating “cat” and “s” recovers the original text.']
    ],
    check:['How many tokens are left across the three training words after both merges?',4,0,'Each “cat” is one token. “car” still has two pieces.','The result is [cat], [cat], [ca, r]. Count 1 + 1 + 2 = 4 tokens.']
  },
  embeddings:{
    title:'Multiply a row by a matrix',
    prompt:'The embedding of “sat” is [1, 1]. We’ll use the same value projection that appears in the attention chapter. The semicolon separates the two rows of W.',
    lines:[
      ['Check that the shapes fit','x = [1, 1]    W = [1, 0; 0, 2]<br>(1 × 2) × (2 × 2) → (1 × 2)','The two inner dimensions match. Each of the two columns of W produces one output coordinate.'],
      ['Read down the first column','column 1 = [1, 0]ᵀ','The superscript T turns a row into a column. Match its top entry with the first feature of x, and its bottom entry with the second.'],
      ['Multiply, then add','y₁ = 1 × 1 + 1 × 0 = 1','The first column keeps only the first input feature. The zero prevents the other feature from contributing.'],
      ['Do the same with column two','y₂ = 1 × 0 + 1 × 2 = 2','This time the first input drops out. The factor of 2 doubles the second input.'],
      ['Put the answers in column order','[1, 1] W = [1, 2]','Try the other two embeddings: [1, 0] becomes [1, 0], and [0, 1] becomes [0, 2]. Stacking the three results gives the value matrix V.']
    ],
    check:['With this same W and input [3, 4], what is the second output coordinate?',8,0,'Use column two, [0, 2]ᵀ.','The second coordinate is 3 × 0 + 4 × 2 = 8. The full row is [3, 8].']
  },
  position:{
    title:'Rotate a key that starts off the x-axis',
    prompt:'Put the key [0, 1] at position 1. Rotate by 30° per position. We’ll compare it with a query at position 2 and leave their values untouched.',
    lines:[
      ['Find the angle and the two constants','1 × 30° = 30°<br>cos 30° = √3/2 ≈ 0.8660    sin 30° = 0.5','The position sets the angle. The components of the input tell us how much of each rotated axis to keep.'],
      ['Calculate the horizontal component','a′ = 0 × 0.8660 − 1 × 0.5 = −0.5','The old vector pointed straight up. Turning counterclockwise moves it to the left, so a negative first coordinate makes sense.'],
      ['Calculate the vertical component','b′ = 0 × 0.5 + 1 × 0.8660 ≈ 0.8660','The new key is [−0.5, √3/2]. Its length is still 1 because 0.25 + 0.75 = 1.'],
      ['Rotate the query [1, 0] by 60°','q′ = [cos 60°, sin 60°] = [0.5, √3/2]','The query has turned twice as far, but it started along a different axis. Use the new coordinates of both vectors to compare them.'],
      ['Take the dot product','q′ · k′ = 0.5 × (−0.5) + (√3/2)²<br>= −0.25 + 0.75 = 0.5','The original dot product was zero. Position changed the score without changing either vector’s length. The usual attention scaling comes later.']
    ],
    check:['If we advance both positions by one, what is the new dot product?',0.5,0.0001,'Both angles gain 30°. What happens to their difference?','The new key points at 150° and the query at 90°. They are still 60° apart, so the dot product stays 0.5.']
  },
  attention:{
    title:'Follow a single row all the way through',
    prompt:'Switch to “cat,” the middle token. This is the smallest row that shows both competition between keys and a future position that must be hidden.',
    lines:[
      ['Write down the three ingredients','q = [0, 1]<br>K = [1, 0; 0, 1; 1, 1]<br>V = [1, 0; 0, 2; 1, 2]','With identity query and key projections, the query is the embedding of “cat.” The value projection doubles the second coordinate of every row.'],
      ['Multiply the query by each key','The: 0 × 1 + 1 × 0 = 0<br>cat: 0 × 0 + 1 × 1 = 1<br>sat: 0 × 1 + 1 × 1 = 1','This is one row of QKᵀ. Transposing K makes the three keys its columns. “sat” ties for first, even though we must not let the model read it.'],
      ['Scale and add the mask','[0, 1, 1] / √2 ≈ [0, 0.7071, 0.7071]<br>+ [0, 0, −∞] → [0, 0.7071, −∞]','The divisor uses the two coordinates of a key, not the three positions. Mask before the division into probabilities so that future tokens take none of the mass.'],
      ['Subtract the largest visible score','m = 0.7071…<br>s − m ≈ [−0.7071, 0, −∞]','Subtracting the same number from each score multiplies all exponentials by the same factor. It will cancel from the ratio.'],
      ['Exponentiate, then total the row','[exp(−0.7071…), exp(0), exp(−∞)]<br>≈ [0.4931, 1, 0]   sum ≈ 1.4931','The largest visible term now equals one. The masked term contributes exactly zero.'],
      ['Divide each term by that total','[0.4931, 1, 0] / 1.4931<br>≈ [0.3302, 0.6698, 0]','The two visible weights add up to one. The query assigns about twice as much weight to “cat” as to “The.”'],
      ['Compute each output coordinate','o₁ ≈ 0.3302 × 1 + 0.6698 × 0 + 0 × 1<br>o₂ ≈ 0.3302 × 0 + 0.6698 × 2 + 0 × 2<br>o ≈ [0.3302, 1.3395]','Use unrounded weights for the last digit. Vectors, unlike probabilities, need not sum to one. Choose “cat” in the experiment above to check this result.']
    ],
    check:['If the second coordinate of the “cat” value were 3 instead of 2, what would o₂ be? Round to two decimals.',2.01,0.005,'The weights depend on queries and keys, so keep the weight 0.6698.','Only the “cat” value contributes to o₂. Multiplying 0.6697615… by 3 gives 2.00928…, or 2.01.']
  },
  heads:{
    title:'Mix two heads without losing their order',
    prompt:'The two outputs for “sat” were [0.752, 1.503] and [0.2, 0.8]. Treat those rounded entries as exact for this exercise. We’ll construct a four-column output projection.',
    lines:[
      ['Concatenate the head outputs','x = [a, b, c, d] = [0.752, 1.503, 0.2, 0.8]','The first two positions always refer to head 1. This fixed order lets the output matrix learn different jobs for each column.'],
      ['Subtract the first pair of features','x · [1, 0, −1, 0] = a − c = 0.552','Here and below the listed vectors are columns of Wₒ. The zeros suppress the second feature from both heads.'],
      ['Average the second pair','x · [0, ½, 0, ½] = (b + d) / 2 = 1.1515','A learned projection can add, subtract or average. Different output columns can do different things with the same inputs.'],
      ['Keep the last two features','x · [0, 0, 1, 0] = 0.2<br>x · [0, 0, 0, 1] = 0.8','Columns three and four copy the second head. Together the four columns form a 4 × 4 matrix.'],
      ['Add the update to an example input','[1, 0, 1, 0] + [0.552, 1.1515, 0.2, 0.8]<br>= [1.552, 1.1515, 1.2, 0.8]','The projection restores the model width, so this addition can be performed coordinate by coordinate.']
    ],
    check:['If the first column were [1, 0, 1, 0] instead, what would the first projected coordinate be before residual addition?',0.952,0.0001,'The minus sign in a − c is now a plus.','The first column adds the two first coordinates: 0.752 + 0.2 = 0.952.']
  },
  block:{
    title:'Trace both shortcuts with numbers',
    prompt:'Start with X = [3, 4]. To focus on what surrounds attention, take its output [1, −2] as given. Use unit normalization gains and omit ε for these nonzero rows.',
    lines:[
      ['Separate the two paths','residual: [3, 4]<br>attention input: [3, 4] / √12.5 ≈ [0.849, 1.131]','Only the branch that enters attention is normalized. Keep a copy of the unmodified input.'],
      ['Rejoin them','H = [3, 4] + [1, −2] = [4, 2]','Adding the update to the normalized row would give a different result. H takes the place of X for the next sublayer.'],
      ['Normalize the new row','r = √((4² + 2²)/2) = √10<br>v = H/r ≈ [1.2649, 0.6325]','Again the original H goes around the branch. The two coordinates of v are the input to the gate and up projections.'],
      ['Compute a one-unit gate','gate = v · [0, √10/2] = 1<br>up = v · [√10/2, 0] = 2','These deliberately chosen weights isolate one hidden unit. In a real block many units run side by side.'],
      ['Apply the nonlinearity and multiply','SiLU(1) = 1/(1 + exp(−1)) ≈ 0.7311<br>hidden = SiLU(1) × 2 ≈ 1.4621','This multiplication is local to the current position. No other token’s row is read by the feed-forward network.'],
      ['Project down and rejoin H','update = hidden × [0.5, −0.5] ≈ [0.7311, −0.7311]<br>Y ≈ [4.7311, 1.2689]','The up and gate projections here are 2 × 1; the down projection is 1 × 2. Y has the same shape as X and is ready for the next block.']
    ],
    check:['If the gate input were zero, what would the second coordinate of Y be?',2,0,'SiLU(0) = 0. What passes around the feed-forward branch?','With this single hidden unit and no biases, the entire update vanishes. Y = H = [4, 2].']
  },
  prediction:{
    title:'Work backward from one wrong prediction',
    prompt:'The model favors “mat,” but suppose the actual next token is “sofa.” Keep the order [mat, sofa, rug]. We’ll follow the error into one output weight.',
    lines:[
      ['Read the label','p = [0.72, 0.18, 0.10]<br>target = [0, 1, 0]','The one in the middle tells us which probability to score. The model does not choose the training target. The text supplies it.'],
      ['Measure the surprise','L = −ln(0.18) ≈ 1.7148 nats','The natural logarithm converts products into sums. A prediction of probability one would give zero loss.'],
      ['Expand the log of a quotient','L = −ln(exp(z₂) / Σⱼ exp(zⱼ))<br>= −z₂ + ln(Σⱼ exp(zⱼ))','This rewrite is useful because the target score appears both by itself and inside the normalization term.'],
      ['Differentiate both terms','∂L/∂z₂ = −1 + exp(z₂) / Σⱼ exp(zⱼ)<br>= −1 + 0.18 = −0.82','The derivative of ln S is 1/S times the derivative of S. For the two other logits, the −z₂ term contributes nothing.'],
      ['Collect all three derivatives','∂L/∂z = p − target = [0.72, −0.82, 0.10]','The components sum to zero. Adding a constant to all scores cannot change softmax, so there is no slope in that shared direction.'],
      ['Send the gradient to one parameter','z₂ = h₁U₁₂ + h₂U₂₂<br>∂L/∂U₂₂ = (−0.82) × h₂ = −1.64','Our final row is [1, 2]. A small change in U₂₂ changes the “sofa” score by twice that amount. This is the chain rule for derivatives.'],
      ['Take a small gradient descent step','U₂₂ ← 0 − 0.01 × (−1.64) = 0.0164','If we update just this one weight, the “sofa” logit rises by 2 × 0.0164 = 0.0328. Real training aggregates gradients from many positions and updates many parameters together.']
    ],
    check:['What is ∂L/∂U₁₂ for this same example?',-0.82,0.0001,'Use h₁ = 1 instead of h₂ = 2. Keep the sign.','Multiply the “sofa” logit gradient by the first input feature: −0.82 × 1 = −0.82.']
  },
  cache:{
    title:'Account for every byte in a KV cache',
    prompt:'Take one prompt with 8,192 tokens, 32 layers and 32 query heads. Each group of four query heads shares one key/value head. Each stored number occupies two bytes.',
    lines:[
      ['Count the KV heads','32 queries ÷ 4 queries per group = 8 KV heads','This is the head count that appears in the cache formula. Each query still asks a different question.'],
      ['Price one head at one position','128 key entries + 128 value entries = 256<br>256 × 2 bytes = 512 bytes','The factor of two for keys and values is separate from the factor of two for the storage precision.'],
      ['Count one layer','512 × 8 = 4,096 bytes = 4 KiB','This is what just one position costs in this layer. A kibibyte is 1,024 bytes.'],
      ['Count the whole model for one new token','4 KiB × 32 layers = 128 KiB','Each layer stores keys and values computed from its own hidden state. They cannot be shared across these layers.'],
      ['Multiply by sequence length','128 KiB × 8,192 = 1,048,576 KiB = 1 GiB','With a separate KV pair for each of the 32 query heads, the same sequence would need 4 GiB of cache. This calculation excludes weights and allocator overhead.'],
      ['Append “mat”','8,193 tokens → 1 GiB + 128 KiB','One new row is written per layer. The query still has to read across the earlier rows, so constant additional storage per token does not mean constant time per token.']
    ],
    check:['How many GiB of cache would two independent 8,192-token sequences need with 32 KV heads each?',8,0,'First undo the sharing, then multiply by the batch size.','Each unshared sequence costs 4 GiB. Two independent caches cost 8 GiB.']
  },
  flash:{
    title:'Reconstruct the row without saving it',
    prompt:'Use a pencil to track m, ℓ and u. In this example u has only one coordinate. We’ll keep full precision internally and print four decimals at each step.',
    lines:[
      ['Load the first two scores and values','s = [1, 2]    v = [2, 4]    m = 2<br>exp(s − m) ≈ [0.3679, 1]','Subtracting 2 makes the largest weight exactly 1. We have not seen the second tile yet.'],
      ['Store sums, not an average','ℓ = exp(−1) + 1 ≈ 1.3679<br>u = 2 exp(−1) + 4 ≈ 4.7358','The first tile alone gives u/ℓ ≈ 3.4621. Storing only 3.4621 would discard how much weight that average represents.'],
      ['Read the next tile and update the maximum','s = [3, 0]    v = [6, 8]<br>m′ = max(2, 3, 0) = 3','The first tile measured everything relative to 2. A weight of 1 on that scale cannot simply be added to a weight of 1 on the new scale.'],
      ['Translate both old totals to the new scale','α = exp(2 − 3) ≈ 0.3679<br>αℓ ≈ 0.5032    αu ≈ 1.7422','Check one term: exp(1 − 2) × exp(2 − 3) = exp(1 − 3). The intermediate 2 cancels.'],
      ['Compute the second tile’s contribution','exp(s − 3) ≈ [1, 0.0498]<br>Δℓ ≈ 1.0498    Δu = 6 + 8 exp(−3) ≈ 6.3983','Now the old and new contributions use the same reference point. This means we can add them.'],
      ['Merge the sums, then divide','ℓ′ ≈ 0.5032 + 1.0498 = 1.5530<br>u′ ≈ 1.7422 + 6.3983 = 8.1405<br>o ≈ 5.2418','Compare that with full-row softmax above. No individual probability from tile one had to be stored after its contribution was accumulated.'],
      ['Check the tempting shortcut','tile means: 3.4621 and 6.0949<br>simple average ≈ 4.7785 ≠ 5.2418','The second tile carries about 1.0498 / 1.5530 = 67.6% of the mass, not 50%. That is why averaging separately normalized tiles fails.']
    ],
    check:['If the next tile has maximum 1 and the running maximum is 3, what is α?',1,0,'The running maximum cannot fall. Compare 3 with max(3, 1).','The new maximum stays 3. The factor is exp(3 − 3) = 1, so no rescaling is necessary.']
  }
};
function workedExample(id){
  const {title,prompt,lines,check}=workings[id];
  return `<section class="working" aria-label="Worked example">
    <div class="overline">Worked example</div><h3>${title}</h3><p>${prompt}</p>
    <ol>${lines.map(([name,math,why],i)=>`<li ${i?'hidden':''}><h4 tabindex="-1">${name}</h4><div class="equation">${math}</div><p>${why}</p></li>`).join('')}</ol>
    <div class="reveal"><button class="button outline" id="more-line">Next calculation ${icon('right')}</button><button class="text-button" id="all-lines">Show all ${lines.length} steps</button></div>
    <form class="calculation" hidden><label for="numeric">${check[0]}</label>
      <div><input type="text" inputmode="${check[1]<0?'text':'decimal'}" autocomplete="off" id="numeric" required placeholder="Answer"><button class="button primary">Check answer</button><button class="text-button" id="solution" type="button">Show solution</button></div>
      <p role="status"></p>
    </form>
  </section>`;
}
function bindWorking(id){
  const box=document.querySelector('.working');
  const lines=[...box.querySelectorAll('li')],more=box.querySelector('#more-line'),all=box.querySelector('#all-lines');
  const form=box.querySelector('form'),input=form.querySelector('input'),response=form.querySelector('p');
  const [,expected,tolerance,hint,solution]=workings[id].check;
  let visible=1;
  function reveal(n){
    const start=n===1?0:visible;
    visible=n;
    lines.forEach((line,i)=>line.hidden=i>=n);
    form.hidden=n!==lines.length;
    more.hidden=!form.hidden;
    all.textContent=form.hidden?`Show all ${lines.length} steps`:'Start again';
    if(n===1){input.value='';response.textContent='';}
    lines[start].querySelector('h4').focus({preventScroll:true});
    lines[start].scrollIntoView({block:'nearest'});
  }
  more.onclick=()=>reveal(visible+1);
  all.onclick=()=>reveal(form.hidden?lines.length:1);
  function feedback(text,good){response.textContent=text;response.className=good?'solved':'hint';}
  form.onsubmit=e=>{
    e.preventDefault();
    const value=input.value.trim().replace('−','-').replace(',','.');
    if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value))return feedback('Enter a number without units.',false);
    const right=Math.abs(Number(value)-expected)<=tolerance;
    feedback(right?'Correct. '+solution:'Try again. '+hint,right);
  };
  form.querySelector('#solution').onclick=()=>feedback(solution,true);
  input.oninput=()=>response.textContent='';
}
