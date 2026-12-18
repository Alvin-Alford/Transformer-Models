// Lightweight lesson markup: each paragraph stands alone. The diagram and
// experiment for a lesson share its numeric examples and chapter index.
const lessons = [
  {
    id:'overview', name:'The big picture', title:'Predicting the next word', minutes:8,
    intro:'Read the sentence “The cat sat on the …” You probably have an ending in mind. How does a language model arrive at one?',
    body:`
## What is a transformer?
A <b class="term">transformer</b> is a neural network that lets each piece of a sentence draw on other pieces. In our example, the last “the” could follow almost anything. Read it alongside “cat” and “sat,” though, and a short list of places to sit comes to mind.
The pieces are called <strong>tokens</strong>. For now, each word is one token. Later we’ll see why a word sometimes takes two or more tokens, and why even a period can be a token of its own. Along the way we’ll use a tiny model with made-up numbers so you can check every operation yourself.
@lab
## How does it make that prediction?
<strong>1. Turn text into numbers.</strong> A tokenizer splits the prompt into pieces with integer IDs. Each ID selects a row of numbers called an embedding. Now we have one vector per position.
<strong>2. Let the positions exchange information.</strong> Inside a transformer block, attention lets the final “the” draw information from earlier tokens like “cat” and “sat.” A second network then transforms the updated vector at each position. Repeat this block many times, with different learned weights.
<strong>3. Read the final vector.</strong> A linear layer turns it into a score for every token in the vocabulary. Softmax turns the scores into probabilities. Choose a token, append it to the prompt, and run the prediction again.
!The next token becomes part of the next input.||Choosing “mat” changes the question from “What comes after the?” to “What comes after mat?” Generating a sentence is a sequence of these smaller decisions.
@work
## What are the odds of a two-token ending?
If the probability of “mat” is 0.72 and the probability of a period <em>after mat</em> is 0.5, the chance of sampling that particular two-token ending is 0.36. We multiply because both choices must occur in order.
=P(mat, . | prompt) = 0.72 × 0.50 = 0.36||In general, P(x₁, …, xₙ) = ∏ᵢ P(xᵢ | x₁, …, xᵢ₋₁). This is the chain rule of probability. The vertical bar means “given.”
## Which kind of transformer?
The original transformer connected an <strong>encoder</strong>, which could look at an entire source sentence, to a <strong>decoder</strong>, which generated a translation. Cross-attention let the decoder consult the encoder. Encoder-only models can use both sides of a word to understand it.
We’ll build up a <strong>decoder-only</strong> language model. Each position sees itself and earlier positions, never the future. The tiny vocabularies, vectors, and probabilities in this course are hand-picked teaching examples, not outputs of a trained model.`,
    checks:[
      ['What does the model produce before it chooses “mat”?',['One guaranteed ending','A probability for every possible next token','The complete sentence, all at once'],1,'The final scores become a distribution over the vocabulary. Selecting a token is a separate step.',['Several endings can fit the same prompt. Look at the three bars in the diagram.','','Each generation step adds only one token to the prompt.']],
      ['If P(mat) = 0.72 and P(. | mat) = 0.5, how likely is “mat.”?',['36%','50%','72%'],0,'Multiply 0.72 by 0.50. Half of the “mat” continuations end with a period in this example.',['','That’s the chance of a period only after “mat” has already been chosen.','That covers just the first choice. The period is an additional condition.']]
    ],
    links:[['StatQuest · Transformer neural networks','https://www.youtube.com/watch?v=zxQyTK8quyY'],['Vaswani et al. · Attention Is All You Need','https://arxiv.org/abs/1706.03762']]
  },
  {
    id:'tokenization', name:'Tokenization', title:'From text to tokens', minutes:8,
    intro:'A computer sees a string of characters. How do we decide which pieces deserve their own place in the model’s vocabulary?',
    body:`
## A word isn’t always a token
Give every word an ID and you’ll run out of words the first time someone invents a new one. Give every byte an ID and even short sentences get long. <strong>Subword tokenization</strong> strikes a balance: frequent pieces stay together, rarer ones split up.
Our small tokenizer knows “cat” and “s,” but not “cats.” It can still represent “cats” as two tokens. We hide spaces in the main illustration for readability. Real tokenizers often include a leading space in a token, so “cat” and “ cat” can have different IDs.
@lab
## How byte-pair encoding learns pieces
Start with a collection of text split into small units. Count neighboring pairs and merge a most frequent pair into a new symbol. Store the rule, then count again. Stop when you reach the desired vocabulary size.
Suppose our entire training set is “cat”, “cat”, “car”. The pair c + a occurs three times, while a + t occurs twice. Merge c + a first. Now ca + t occurs twice and ca + r once, so merge ca + t next.
=c a t → ca t → cat<br>c a r → ca r → ca r||At inference time the learned merge priorities are fixed. We don’t learn a fresh vocabulary from each prompt.
@work
## A list of addresses
For our sentence, assign The → 7, cat → 12, sat → 5, on → 3, the → 9. The output is a length-5 vector of integers. A real model might use tens of thousands of such IDs.
!Is “cat” larger than “sat”?||No. The numbers 12 and 5 are addresses, not measurements. Subtracting them tells us nothing about meaning. To get useful coordinates, we’ll look up embeddings.`,
    checks:[
      ['Using our three training words, which pair is merged first?',['a + t','c + a','a + r'],1,'c + a occurs in all three words. BPE starts with a most frequent neighboring pair.',['That pair occurs twice, once in each “cat.”','','That pair occurs just once, in “car.”']],
      ['What does token ID 12 tell us by itself?',['It points to a vocabulary entry','It is twice as important as ID 6','It has 12 characters'],0,'An ID locates a token. Its learned vector, not its numerical rank, enters the transformer.',['','IDs do not encode importance.','A single token can have any number of characters, independent of its ID.']]
    ],
    links:[['Sennrich et al. · Neural Machine Translation of Rare Words with Subword Units','https://arxiv.org/abs/1508.07909']]
  },
  {
    id:'embeddings', name:'Embeddings', title:'Token embeddings', minutes:10,
    intro:'A token ID is just an address. Look inside the embedding table to see how one number becomes a vector the model can work with.',
    body:`
## Read one row at a time
Imagine a spreadsheet with one row per vocabulary item and one column per feature. This is the learned embedding matrix <strong>E</strong>. Our toy model has two columns. Row 7 (“The”) is [1, 0], row 12 (“cat”) is [0, 1], and row 5 (“sat”) is [1, 1].
=E ∈ ℝ<sup>V × d</sup> &nbsp; &nbsp; Xᵢ = E[idᵢ, :]||V is vocabulary size, d is the model width, and the colon selects all columns. A sequence of n IDs produces an n × d matrix X. We write vectors as rows throughout.
@lab
## Why use vectors?
Vectors can be combined and compared. A <strong>dot product</strong> multiplies matching coordinates and adds the results. Try comparing “cat” to “sat,” then “cat” to “The.”
=[0, 1] · [1, 1] = 0 × 1 + 1 × 1 = 1<br>[0, 1] · [1, 0] = 0 × 1 + 1 × 0 = 0
The dot product depends on lengths as well as directions. To compare only directions, divide by the two lengths. For nonzero vectors this gives cosine similarity, between −1 and 1.
=cos(x, y) = (x · y) / (‖x‖ ‖y‖)<br>cos(cat, sat) = 1 / (1 × √2) ≈ 0.707
How did we get the √2? Square each coordinate of “sat,” add the squares, and take the square root: √(1² + 1²) = √2. For “cat” the same calculation gives √(0² + 1²) = 1. Scaling either vector by a positive number changes its length, but not its direction.
!Where do these numbers come from?||We chose simple values to make the arithmetic visible. Real embeddings usually start randomly. During training, prediction errors send gradients back to the table, nudging its entries toward useful values. Individual coordinates rarely have tidy names.
@work
## A lookup is a matrix multiply in disguise
Make a row vector of length V with a single 1 at index 12 and zeros elsewhere. Multiplying that one-hot vector by E selects just row 12. A direct lookup gives the same result without multiplying by all those zeros.`,
    checks:[
      ['For 5 tokens and width 64, what shape enters the first block?',['64 × 64','5 × 64','5 × 5'],1,'Each of five positions gets one row with 64 features.',['The number of rows follows the number of tokens, not the width.','','The second dimension is the embedding width.']],
      ['What is [2, −1] · [3, 4]?',['10','[6, −4]','2'],2,'Multiply matching entries and add: 2 × 3 + (−1) × 4 = 6 − 4 = 2.',['Keep the minus sign in the second product.','Those are the two products. Sum them to get a scalar.','']]
    ],
    links:[['Mikolov et al. · Efficient Estimation of Word Representations in Vector Space','https://arxiv.org/abs/1301.3781']]
  },
  {
    id:'position', name:'Positional encoding', title:'Encoding position', minutes:10,
    intro:'“Cat chases dog” and “dog chases cat” contain the same words. How can the model tell who’s doing the chasing?',
    body:`
## Make order visible
A lookup always gives the same starting vector for the same ID. Without position information or masking, shuffling input rows just shuffles self-attention’s output rows. A causal mask gives a sense of order by limiting access, but it doesn’t mark exact distances.
One solution is to add a position vector to every embedding: <strong>Xᵢ = E[idᵢ] + Pᵢ</strong>. P can be learned or built from sines and cosines. For example, [0, 1] + [0.2, −0.1] = [0.2, 0.9].
## Rotary position embeddings (RoPE)
Many modern decoders instead rotate pairs of coordinates in each query and key, the vectors used to match tokens in attention. At position p, rotate a pair (a, b) by angle pθ. Here θ is a fixed frequency for this pair. The pivot is the origin.
=a′ = a cos(pθ) − b sin(pθ)<br>b′ = a sin(pθ) + b cos(pθ)||For a typical choice θⱼ = base<sup>−2j/dₕ</sup>, pair j in a head of width dₕ turns at a different rate. Angles are in radians; the dial below shows degrees for intuition.
@lab
@work
## Why a rotation remembers distance
At positions 1 and 3, suppose two identical vectors [1, 0] rotate by 30° per position. The new vectors point at 30° and 90°. Their dot product is cos(60°) = 0.5. Move both positions one step later and the angle between them is still 60°.
=⟨Rₚ q, Rᵣ k⟩ = qᵀ Rₚᵀ Rᵣ k = qᵀ Rᵣ₋ₚ k||Here R acts on coordinate pairs written as columns. Its transpose undoes the rotation. The rotation term therefore depends on r − p, the relative position.
!The values don’t need to spin.||Standard RoPE changes the query–key match, leaving the content carried by the value vectors unrotated. Different frequencies let many distances affect the match at once.`,
    checks:[
      ['Rotate [1, 0] counterclockwise by 90°. What do you get?',['[0, 1]','[−1, 0]','[1, 1]'],0,'cos(90°) = 0 and sin(90°) = 1. A rotation also preserves length.',['','That takes a half-turn, or 180°.','A rotation must preserve the original length of 1.']],
      ['Shift both positions forward by 4. For fixed q and k, what changes in their RoPE dot product?',['It doubles','It stays the same','It becomes zero'],1,'Both rotations gain the same angle within each pair. Their relative angle is unchanged.',['Adding positions doesn’t multiply lengths.','','Zero would require the resulting vectors to be orthogonal.']]
    ],
    links:[['Su et al. · RoFormer: Enhanced Transformer with Rotary Position Embedding','https://arxiv.org/abs/2104.09864']]
  },
  {
    id:'attention', name:'Self-attention', title:'Inside self-attention', minutes:15,
    intro:'Which earlier tokens matter to “sat”? Build an attention head by hand, from the first dot product to the final weighted sum.',
    body:`
## Three views of the same token
Keep the first three tokens: “The cat sat.” To isolate attention, set aside normalization and position rotations for one example. Start with the rows [1, 0], [0, 1], [1, 1]. Each row takes three different jobs.
A <strong>query</strong> asks what to look for. A <strong>key</strong> says what can match. A <strong>value</strong> supplies the information to carry forward. All three are learned linear projections of the same input X.
=Q = XW<sub>Q</sub> &nbsp; K = XW<sub>K</sub> &nbsp; V = XW<sub>V</sub>||Choose identity matrices for W<sub>Q</sub> and W<sub>K</sub>. Let W<sub>V</sub> be diagonal with entries 1 and 2. That doubles the second coordinate, so the values are [1, 0], [0, 2], [1, 2].
## 1. Score each match
The query for “sat” is [1, 1]. Compare it with each key using a dot product. Against “The” we get 1 × 1 + 1 × 0 = 1. Against “cat” we get 1. Against “sat” we get 2.
Divide by √dₖ, the square root of the key width. If the corresponding query and key entries are independent, centered, and unit variance, the sum of dₖ products has variance dₖ. Scaling keeps the scores from growing too spread out as heads get wider.
=[1, 1, 2] / √2 ≈ [0.707, 0.707, 1.414]
## 2. Hide the future, then normalize
Add a mask M, with 0 for allowed positions and −∞ for future ones. Softmax exponentiates scores and divides by their sum. Since exp(−∞) = 0, a masked position gets exactly zero weight.
=A = softmax<sub>row</sub>(QKᵀ / √dₖ + M)<br>Aᵢⱼ = exp(sᵢⱼ) / ∑ₖ exp(sᵢₖ)||s denotes a scaled, masked score. Subtracting the row maximum from all scores before exponentiating leaves the ratio unchanged and avoids overflow.
For “sat,” subtract 1.414. The exponentials are approximately [0.493, 0.493, 1]. Divide by 1.986 to get [0.2483, 0.2483, 0.5035], up to rounding.
@lab
## 3. Mix the values, not the keys
Each weight multiplies an entire value vector. Add the three results coordinate by coordinate. The answer has the width of a value, independent of the sequence length.
=O = AV<br>o₃ ≈ 0.2483 [1, 0] + 0.2483 [0, 2] + 0.5035 [1, 2]<br>≈ [0.752, 1.503]||We round the display, not the intermediate calculations. For n tokens, Q and K have shape n × dₖ, A is n × n, and V and O are n × dᵥ.
@work
## What happens to the other two rows?
Every query performs this calculation independently. The first query can see only itself, so it copies [1, 0]. The second query gives the result we just calculated. The last query uses all three tokens. Put these back in their original order.
=The   → [1.000, 0.000]<br>cat   → [0.330, 1.340]<br>sat   → [0.752, 1.503]||This is the complete 3 × 2 attention output. The next operation can project and add all three rows in parallel.
!An attention weight isn’t a word probability.||These weights say how much of each value to mix into a hidden vector. Only the final output layer gives probabilities over the vocabulary.`,
    checks:[
      ['Which tokens can the “cat” query attend to in “The cat sat”?',['Only “The”','“The” and “cat”','All three'],1,'A causal mask allows the current position and all earlier ones. “sat” is in the future.',['It can also attend to itself.','','“sat” must be masked to avoid revealing the next token.']],
      ['Weights [0.25, 0.75] mix values [4, 0] and [0, 8]. What is the result?',['[4, 8]','[3, 2]','[1, 6]'],2,'0.25 × [4, 0] + 0.75 × [0, 8] = [1, 0] + [0, 6].',['That adds the values without weighting them.','That uses the weights in the opposite order.','']]
    ],
    links:[['Vaswani et al. · Scaled Dot-Product Attention, §3.2','https://arxiv.org/abs/1706.03762']]
  },
  {
    id:'heads', name:'Multi-head attention', title:'Many attention heads', minutes:10,
    intro:'One set of weights gives one view of the sentence. What if we wanted to combine several different views at once?',
    body:`
## Give each head its own projections
One head might put more weight on “cat,” another on “sat.” Each learns its own projection matrices. A head can draw on all model features, even when its own query, key, and value vectors are narrower. The heads run in parallel, not in a chain.
=headⱼ = Attention(XW<sub>Q,j</sub>, XW<sub>K,j</sub>, XW<sub>V,j</sub>)<br>Y = Concat(head₁, …, headₕ) W<sub>O</sub>
## Put the pieces side by side
Suppose we use two heads with two value coordinates each. At “sat,” take the first head’s output from the previous chapter and a second head’s example output [0.2, 0.8]. Concatenation keeps all four numbers.
=[0.752, 1.503] ‖ [0.2, 0.8]<br>→ [0.752, 1.503, 0.2, 0.8]||The symbol ‖ means concatenate here. Averaging the outputs instead would immediately lose the distinction between heads.
A learned output matrix mixes those coordinates. If its first column is [1, 0, −1, 0]ᵀ, the first new coordinate is 0.752 − 0.2 = 0.552. In a width-4 block the other three columns produce three more coordinates.
@lab
@work
## What changes as we add heads?
For the common choice dₕ = d / h, each separate query projection has shape d × dₕ. Combining all h gives a d × d projection. In standard multi-head attention, Q, K, V, and the output projection together use 4d² weights, ignoring biases.
!The total width can stay fixed.||With n tokens and h heads, conventional attention still produces h different n × n score arrays. More heads at fixed width mean narrower vectors per head, but potentially more memory for those scores.`,
    checks:[
      ['Eight heads each return 16 coordinates per token. How wide is their concatenation?',['16','128','8'],1,'Concatenation lays all eight vectors side by side: 8 × 16 = 128.',['That is the width of just one head.','','That is the number of heads, not the total width.']],
      ['What does the output projection do?',['Mixes coordinates across heads','Makes all heads share the same attention weights','Removes the causal mask'],0,'Each output coordinate can use information from any column of the concatenated vector.',['','The dot products and softmax are still computed separately per head.','Masking happens earlier, inside each attention calculation.']]
    ],
    links:[['Vaswani et al. · Multi-Head Attention, §3.2.2','https://arxiv.org/abs/1706.03762']]
  },
  {
    id:'block', name:'The transformer block', title:'The transformer block', minutes:13,
    intro:'Attention moves information between positions. A second network works within each position. See how the two fit around a shared stream of vectors.',
    body:`
## Two updates, one running state
Picture each token keeping a notebook. Attention writes a note using other positions. A feed-forward network writes another using just the updated page. A <strong>residual connection</strong> keeps the old text and adds each new note instead of overwriting it.
=H = X + Attention(RMSNorm(X))<br>Y = H + FFN(RMSNorm(H))||This is a modern pre-normalization block. Each norm has its own learned gains. X, H, and Y all have shape n × d, which is why we can add the updates and stack the blocks.
For a width-2 toy row, take X = [3, 4]. If the attention branch returns [1, −2], addition gives [3 + 1, 4 − 2] = [4, 2]. This is a <em>row update</em>: it preserves both the number of positions and the number of features.
## Keep vector scales manageable
RMSNorm divides a row by its root mean square, then multiplies each coordinate by a learned gain g. A small positive ε prevents division by zero. Unlike LayerNorm it does not first subtract the mean.
=RMSNorm(x) = g ⊙ x / √(∑ᵢ xᵢ² / d + ε)<br>RMS([3, 4]) = √((9 + 16) / 2) ≈ 3.536||With gains [1, 1] and negligible ε, the normalized row is approximately [0.849, 1.131]. Its mean square is 1, not its length. ⊙ denotes elementwise multiplication.
@lab
## A feed-forward network with a gate
A feed-forward network (FFN) applies the same weights separately to every position. Modern models often use <strong>SwiGLU</strong>: two projections expand a vector to a wider hidden space. A smooth activation on one branch controls how much of each coordinate of the other branch passes through.
=SiLU(t) = t / (1 + e<sup>−t</sup>)<br>FFN(x) = (SiLU(xW<sub>gate</sub>) ⊙ xW<sub>up</sub>) W<sub>down</sub>
Try one hidden coordinate. A gate input of 1 gives SiLU(1) ≈ 0.731. If the up branch gives 2, the product is 1.462. A down-projection weight of 0.5 contributes 0.731 to an output coordinate. Add the contributions of every hidden coordinate, then add the residual.
@work
!Why stack whole blocks?||The next round of attention can match on features computed by the previous round. The residual path also gives gradients a direct route through additions. The blocks usually have separate parameters, even though their diagrams look identical.`,
    checks:[
      ['The current row is [3, 4]. Attention proposes [1, −2]. What reaches the next residual state?',['[1, −2]','[4, 2]','[3, 4]'],1,'The residual adds the update to the unnormalized running state: [3 + 1, 4 − 2].',['That is the proposed update alone.','','A nonzero update changes the state.']],
      ['Which operation mixes information between token positions?',['RMSNorm','The position-wise FFN','Self-attention'],2,'Each attention output combines values from accessible positions. The FFN and RMSNorm operate row by row.',['RMSNorm computes the mean square across a single row’s coordinates.','Sharing weights does not let an FFN read other positions.','']]
    ],
    links:[['Zhang & Sennrich · Root Mean Square Layer Normalization','https://arxiv.org/abs/1910.07467'],['Shazeer · GLU Variants Improve Transformer','https://arxiv.org/abs/2002.05202']]
  },
  {
    id:'prediction', name:'Prediction & training', title:'From scores to words', minutes:17,
    intro:'The last block returns a vector, not a word. Turn it into a prediction, then see how a wrong prediction can teach the model.',
    body:`
## One score per vocabulary entry
After the last block and a final normalization, multiply the last row h by an output matrix U of shape d × V. The raw scores z = hU are called <strong>logits</strong>. Sometimes U is the transpose of the embedding table, sharing the same parameters for reading and predicting tokens.
Choose a three-token output vocabulary to revisit our cat. Suppose h = [1, 2]. With columns [ln 72, 0], [ln 18, 0], and [ln 10, 0], the dot products give the logarithms of 72, 18, and 10. We chose these numbers so exponentiating is easy.
=pᵢ = exp(zᵢ / T) / ∑ⱼ exp(zⱼ / T)<br>p(mat) = 72 / (72 + 18 + 10) = 0.72 &nbsp; at T = 1||Temperature T must be positive here. Lower temperatures favor high logits more strongly. Greedy decoding simply chooses the largest logit; sampling draws from the distribution.
@lab
## Learn by predicting the next token
Training text supplies the labels. Given “The cat sat”, the output at “The” is scored against “cat” and the output at “cat” against “sat.” A triangular mask lets us compute all these training predictions in parallel without giving away later tokens.
A standard objective is the mean <strong>cross-entropy loss</strong> over target positions. When the correct next token is y and the model gives it probability pᵧ, the loss at that position is −ln pᵧ. Predicting “mat” at 0.72 costs 0.329 nats if the answer is “mat,” but if “rug” was correct it costs −ln 0.10 ≈ 2.303 nats.
=L = −(1/N) ∑ₜ ln p(xₜ₊₁ | x₁, …, xₜ)<br>∂(−ln pᵧ)/∂zᵢ = pᵢ − 𝟙[i = y]||The derivative is for one position with training temperature 1. The indicator is 1 for the target and 0 otherwise. N is the number of scored predictions.
If “mat” is the target, the logit gradients are [−0.28, 0.18, 0.10]. Descending the loss pushes the target logit up relative to the others. Backpropagation carries these gradients through the output layer, blocks, and embeddings. An optimizer uses them to adjust the weights.
@work
!Training and generation differ.||At generation time, we normally leave the weights fixed. The next input is unknown until we select it. That makes generation sequential, even though training positions can run together.
## Put it all together: one tiny decoder
So far, we’ve isolated each operation. Now connect them. We’ll use a separate six-token vocabulary and a single block of width 2. We only need the final query because we want the prediction after “sat.” Earlier keys and values still matter.
@decoder`,
    checks:[
      ['What happens if we double the temperature for unequal logits?',['The highest logit becomes even more dominant','The distribution gets flatter','The token order reverses'],1,'Dividing by a larger temperature reduces the differences between scaled logits.',['Lowering temperature has that effect.','','Division by a positive number preserves ranking.']],
      ['The target was “rug,” with probability 0.10. What is its loss?',['0.10 nats','0.329 nats','2.303 nats'],2,'The negative natural log of 0.10 is about 2.303. Unlikely correct tokens are costly.',['Loss is a negative logarithm, not the raw probability.','That would be the loss for “mat” with probability 0.72.','']]
    ],
    links:[['Touvron et al. · LLaMA: Open and Efficient Foundation Language Models','https://arxiv.org/abs/2302.13971']]
  },
  {
    id:'cache', name:'KV cache & GQA', title:'Reusing keys and values', minutes:11,
    intro:'When “mat” joins the prompt, do the first five tokens need to repeat all their work? A causal mask lets us keep part of the answer.',
    body:`
## Save the work that won’t change
During <strong>prefill</strong>, the model processes the prompt and stores each layer’s keys and values. With fixed positions, weights, and a causal mask, adding a token cannot change the earlier hidden rows. No earlier query is allowed to see the newcomer.
For example, the key for “cat” is computed from a state that could depend on “The” and “cat” but not on “sat.” Append “on” after “sat” and none of the inputs to that earlier state has changed. The same argument applies layer by layer.
During <strong>decoding</strong>, project just the new row at each layer. Append its key and value to that layer’s cache. Use its query against every cached key, including the new one, then mix the corresponding values.
=K₁:ₜ = concat(K₁:ₜ₋₁, kₜ)<br>oₜ = softmax(qₜ K₁:ₜᵀ / √dₕ) V₁:ₜ||For a single new position, per-head attention work is proportional to t × dₕ, rather than recomputing all t² pairs. Growing a long sequence still entails a growing history to read.
## What does the cache cost?
For batch size B, layers L, sequence length n, key/value heads hₖᵥ, head width dₕ, and b bytes per element, we store both a key and a value for each combination. Assume equal key and value widths and full attention.
=cache bytes = 2 × B × L × n × hₖᵥ × dₕ × b
@lab
@work
## Grouped-query attention
Ordinary multi-head attention gives each query head its own key and value projections. In <strong>grouped-query attention (GQA)</strong>, several query heads share a key/value head. With 32 query heads and 8 KV heads, each KV pair serves four queries and the cache needs one quarter as many bytes.
At the extreme, multi-query attention uses just one KV head. Each query still computes its own scores. Sharing reduces both stored data and potential memory traffic, but changes the parameterization. A model must learn to use the shared representation.
!Caching and sharing solve different problems.||Caching reuses earlier work without changing the mathematical result. GQA changes the architecture to make each cached position smaller. FlashAttention, next, changes how attention itself is computed.`,
    checks:[
      ['Why don’t we cache old queries for the next token’s attention?',['Queries are always identical','Only the new query is needed against past keys','Queries are too large to store'],1,'The new output row uses the new query and the full history of keys and values.',['Each token can ask a different question.','','Queries and keys typically have the same width.']],
      ['With 32 query heads, reducing KV heads from 32 to 8 changes cache size to…',['One quarter','One half','The same size'],0,'The number of KV heads is a direct factor in the formula: 8/32 = 1/4.',['Both K and V shrink to one quarter. Their combined size also shrinks to one quarter.','The number of queries stays fixed, but the cached KV count changes.']]
    ],
    links:[['Ainslie et al. · GQA: Training Generalized Multi-Query Transformer Models','https://arxiv.org/abs/2305.13245']]
  },
  {
    id:'flash', name:'FlashAttention', title:'FlashAttention', minutes:16,
    intro:'Can we compute the exact same attention without storing a giant table of scores? Follow a row through two small tiles of GPU memory.',
    body:`
## The expensive part is moving data
A straightforward attention implementation writes an n × n score matrix to high-bandwidth memory (HBM), reads it for softmax, then stores and reads the probabilities for multiplication by V. For n = 8,192, one dense matrix of 16-bit numbers occupies 128 MiB per head. The result we want is only n × dᵥ.
GPUs also have much smaller, fast on-chip storage. <strong>FlashAttention</strong> loads blocks of Q, K, and V, computes a tile of scores on chip, and uses it immediately to update the output. No full score or probability matrix needs to make a round trip to HBM. A causal version can skip tiles entirely above the diagonal and mask the boundary.
## The obstacle: softmax needs the whole row
Take four already scaled, visible scores [1, 2, 3, 0] with scalar values [2, 4, 6, 8]. Conventional stable softmax subtracts the maximum 3 before exponentiating. This changes neither the probabilities nor their weighted average because the same factor cancels from numerator and denominator.
=w = [e<sup>−2</sup>, e<sup>−1</sup>, 1, e<sup>−3</sup>] ≈ [0.1353, 0.3679, 1, 0.0498]<br>o = (∑ᵢ wᵢ vᵢ) / (∑ᵢ wᵢ) ≈ 8.1405 / 1.5530 ≈ 5.2418
But when only [1, 2] is on chip, we don’t yet know that a 3 is coming. Normalizing each tile separately and averaging would give equal influence to groups that have different probability mass.
## Three running quantities fix it
For each query row keep a maximum m, a denominator ℓ, and a vector numerator u. Start with m = −∞, ℓ = 0 and u = 0. For a new nonempty tile of visible scores sⱼ, update them together:
=m′ = max(m, maxⱼ sⱼ) &nbsp; &nbsp; α = exp(m − m′)<br>ℓ′ = αℓ + ∑ⱼ exp(sⱼ − m′)<br>u′ = αu + ∑ⱼ exp(sⱼ − m′) vⱼ||The sums run over the current tile only. For the first nonempty tile α = 0. Skip fully masked tiles. After the final tile return o = u / ℓ.
Why rescale the old sums? Every old term was measured relative to m. Multiplying it by exp(m − m′) gives exp(sᵢ − m) exp(m − m′) = exp(sᵢ − m′). That is precisely what we would have computed if the new maximum had been known all along.
@work
@lab
## Count the memory transfers
For a concrete comparison, imagine a single 8,192 × 8,192 array of scores. It contains 67,108,864 entries. At two bytes per entry that is 134,217,728 bytes, or 128 MiB. Writing those scores and reading them back once already moves 256 MiB. A separate write and read of an equally sized probability array brings that to 512 MiB, before counting Q, K, V or the output.
A 64 × 64 tile of scores has only 4,096 entries. At the same precision that is 8 KiB. This figure describes the score tile alone: kernels also need room for input tiles, accumulators and row statistics, often at higher precision. Tiling still reads data from HBM, but avoids those full intermediate arrays.
## Where the speedup comes from
Each query block reuses data while it is in fast memory. Fusing scoring, masking, softmax, and value mixing reduces expensive memory transfers. During training the backward pass can recompute probability tiles from Q, K and saved row statistics rather than storing all probabilities from the forward pass.
!Same math, different memory use.||Dense attention still performs Θ(n²dₕ) arithmetic per head for equal key and value widths. For fixed width, the stored sequence data, output, and row statistics scale linearly with n, plus on-chip tile workspace. Finite-precision rounding can differ; FlashAttention is not a sparse approximation.
## Put the pieces together
FlashAttention can run inside each attention block alongside RoPE and GQA. A KV cache can still persist across decoding steps. The savings depend on hardware, shapes, and implementation. Tiling is especially useful during long-prompt prefill, whereas decoding a single token often spends much of its time reading cached keys and values.`,
    checks:[
      ['The running maximum rises from 2 to 3. How should the old numerator and denominator change?',['Leave both unchanged','Multiply both by e⁻¹','Divide only the numerator by 3'],1,'The new reference is larger by 1. Every old exponential gets a factor of exp(2 − 3).',['That would mix weights measured relative to different maxima.','','Both sums must use the same exponential reference.']],
      ['What makes FlashAttention more memory efficient?',['Ignoring every other token','Turning all pairwise arithmetic into linear work','Using score tiles on chip instead of saving the full matrix'],2,'The running summaries retain everything needed for exact softmax attention without storing all n² probabilities.',['Dropping visible tokens would change the answer.','Dense attention still compares all allowed pairs.','']]
    ],
    links:[['Dao et al. · FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness','https://arxiv.org/abs/2205.14135'],['Milakov & Gimelshein · Online Normalizer Calculation for Softmax','https://arxiv.org/abs/1805.02867'],['Dao · FlashAttention-2','https://arxiv.org/abs/2307.08691']]
  }
];
