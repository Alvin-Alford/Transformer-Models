// Read the picture from top to bottom. A line connects a clue to the part
// of the sentence it helps with. Highlighted pieces keep their color across rows.
function cluePicture(top,bottom,links=[],labels=['Start with','What changes']){
  return compact=>{
    const width=compact?420:960, height=compact?272:266;
    const row=(items,y)=>{
      const font=compact?18:24,gap=compact?7:12;
      const sizes=items.map(([s])=>Math.max(font*2.5,s.length*font*.54+(compact?23:40)));
      const total=sizes.reduce((a,b)=>a+b)+gap*(items.length-1);
      const scale=Math.min(1,(width-(compact?12:70))/total);
      let x=(width-total*scale)/2;
      return items.map(([s,tone],i)=>{
        const w=sizes[i]*scale,cx=x+w/2,h=compact?41:52;
        x+=w+gap*scale;
        const size=Math.min(font*scale,(w-8)/(s.length*.57));
        const drawing=tone==null?rounded(cx-w/2,y-h/2,w,h,2,'var(--page)','var(--rule)',1)+svgText(cx,y+size*.34,s,size,'ink',500):chip(s,cx,y,w,h,tone,size);
        return {cx,drawing};
      });
    };
    const first=row(top,compact?77:74),second=row(bottom,compact?198:194);
    const paths=links.map(([from,to,bold])=>{
      const a=first[from].cx,b=second[to].cx;
      const end=compact?172:162;
      return pen(`M${a} 101 C${a} 136 ${b} 130 ${b} ${end} m-5 -7 l5 7 5 -7`,bold?'var(--accent)':'var(--muted)',bold?2.9:1.6);
    }).join('');
    const description=`${labels[0]}: ${top.map(t=>t[0]).join(' ')}. ${labels[1]}: ${bottom.map(t=>t[0]).join(' ')}.`;
    return frame(width,height,paths+first.concat(second).map(t=>t.drawing).join('')+
      svgText(width/2,compact?32:25,labels[0],compact?19:22,'pen ink')+
      svgText(width/2,compact?254:250,labels[1],compact?19:22,'pen ink'),description,compact);
  };
}
const plainLessons={
  overview:{
    name:'The next word',title:'What comes next?',
    intro:'“The cat sat on the …” What word came to mind? You just did a version of the job a language model does every time it writes.',
    steps:[
      ['Three ways to finish', 'A <strong>language model</strong> is a computer program that learns from examples of writing. Here it gives “mat” the best chance. “Sofa” and “rug” could fit, too.',compact=>overview(compact,true)],
      ['How likely is “likely”?','Imagine a bag of 100 tickets. Put “mat” on 72, “sofa” on 18 and “rug” on 10. Draw one without looking. You’ll often get “mat,” but you might pull out “sofa.”',compact=>ticketPicture(compact)],
      ['One choice becomes a new clue','Say we draw “sofa.” Now the whole sentence, including “sofa,” helps the program pick what comes next. That might be a full stop or a word like “and.”',cluePicture([['The cat sat on the'],['sofa',1]],[['.'],['and'],['near']],[[1,0],[1,1],[1,2]],['The sentence so far','Three possible next pieces'])]
    ],
    heading:'What if the cat was thirsty?',
    prompt:'Change what the cat did. Watch which ending moves to the top. These are made-up chances so you can see the effect of the words.',
    options:['sat on','drank from','hid under'],
    result(i){
      const [action,ends,chances]=[['sat on',['mat','sofa','rug'],[.72,.18,.10]],['drank from',['bowl','tap','cup'],[.70,.22,.08]],['hid under',['bed','table','sofa'],[.55,.35,.10]]][i];
      return `<p class="scene">The cat <mark>${action}</mark> the ___</p>`+bars(ends,chances,[2,1,0])+`<p>${['A mat is something a cat can sit on.','The cat is the same, but “drank from” makes a bowl a better fit than a mat.','“Under” makes us expect something with space below it.'][i]}</p>`;
    },
    text:`## How can a guess turn into a paragraph?
Think of the suggestions above your phone’s keyboard. You type a few words, touch a suggestion, and the suggestions change. A large language model, or <strong>LLM</strong>, can keep making those choices on its own.
The <strong>transformer</strong> is the part of the program that connects clues in the text. In our example, “the” is the last word. On its own it tells us very little. The earlier words “cat” and “sat” help narrow down what might fit.
## Can a likely answer be wrong?
Yes. If the cat actually sat on the rug, “mat” is a reasonable guess and a wrong answer. A model can produce a convincing sentence without knowing what happened in the room.
Next we’ll look at what the program actually adds each time. Sometimes it’s less than a whole word.`,
    checks:[
      ['The model gives “mat” the best chance. What does that tell us?',['The cat really sat on a mat.','“Mat” is the model’s favorite guess.','No other ending makes sense.'],1,'The model is predicting text. It hasn’t seen where the cat sat.',['The model only has the sentence to go on.','','The sofa and rug tickets are still in the bag.']],
      ['The model just added “sofa.” What does it use for its next guess?',['The sentence including “sofa”','Only “sofa”','The same sentence as before, without “sofa”'],0,'Each choice becomes part of the text the model can use next.',['','It can still use the earlier words, too.','What would change the suggestions on your phone?']]
    ]
  },
  tokenization:{
    name:'Pieces of words',title:'How a model reads text',
    intro:'You see one word: “cats.” A language model might see two familiar pieces: “cat” and “s.” Each piece is called a token.',
    steps:[
      ['Cut the word into pieces','Picture a box of letter tiles. Some tiles hold a whole word. Others hold just a few letters. Our box has “cat” and “s” but no “cats” tile.',cluePicture([['cats']],[['cat',1],['s',0]],[[0,0],[0,1]],['One word','Two tokens'])],
      ['Look up the labels','Each tile has a number, like a library book’s shelf number. In this example, 12 means “cat” and 6 means “s.” There’s no arithmetic to do.',cluePicture([['cat',1],['s',0]],[['12',1],['6',0]],[[0,0],[1,1]],['Pieces of text','Labels the computer can use'])],
      ['Put the word back together','To show the result, look up each number and join the pieces in order. A reader sees “cats” even though the program took two steps to write it.',cluePicture([['12: cat',1],['6: s',0]],[['cats']],[[0,0],[1,0]],['Look up both pieces','What you see'])]
    ],
    heading:'How many pieces do you see?',prompt:'Pick a word. Each outlined piece takes one step for this example model to write.',
    options:['cat','cats','catlike','catlike!'],
    result(i){const parts=[['cat'],['cat','s'],['cat','like'],['cat','like','!']][i];return tiles(parts,()=>true)+`<p><strong>${parts.length} ${i?'tokens':'token'}.</strong> ${['One familiar piece fits the whole word.','Adding an “s” costs one more step here.','The model can reuse “like” instead of spelling it letter by letter.','The exclamation mark gets its own turn.'][i]}</p>`;},
    text:`## Who decides where to cut?
Before a model learns to write, a program looks through a lot of text for pieces that often appear together. One common method joins frequent pairs. If “c” and “a” often sit together, they can become one piece, “ca.” Later “ca” and “t” might join to make “cat.”
The program that uses these rules to split new text is the <strong>tokenizer</strong>. Different models can have different rules. In real text, spaces often travel with the word that follows them.
## Why does this matter?
When a chat app says it can read a certain number of tokens, that’s a limit on pieces, not words. A short but unusual name can use more pieces than a long, familiar word.
So far, the model has a list of labels. Next it needs something more useful than a shelf number.`,
    checks:[
      ['Our box has “cat” and “s” but no “cats.” Can it write “cats”?',['No, it has to skip the word.','Only after learning a new tile.','Yes, by using the two pieces in order.'],2,'Joining “cat” and “s” gives the word back.',['It can make a word out of smaller pieces.','The pieces it needs are already in the box.','']],
      ['If “cat” is number 12 and “s” is number 6, is “cat” twice as important?',['Yes, because 12 is bigger.','No, those are just labels.','Yes, because it comes first.'],1,'Changing a book’s shelf number doesn’t change its contents.',['Think of the numbers on library books.','','Order matters for reading, but it doesn’t set importance.']]
    ]
  },
  embeddings:{
    name:'What words have in common',title:'What do “cat” and “dog” share?',
    intro:'“I took my ___ to the vet.” Both “cat” and “dog” fit. “Sofa” would be a surprise. How could a computer pick up that pattern?',
    steps:[
      ['Spot a pattern','The model sees words used in similar places. Both “cat” and “dog” might appear before “went to the vet.” A shelf number alone can’t show that connection.',cluePicture([['cat',1],['dog',1],['sofa']],[['went to the vet']],[[0,0,true],[1,0,true]],['Which words fit?','A shared use'])],
      ['Give each word a profile','Imagine a simple profile with two questions: Is it a pet? Is it furniture? Our answers for “cat” and “dog” match. The answers for “sofa” are different.',cluePicture([['cat',1],['dog',1],['sofa',2]],[['pet',1],['furniture',2]],[[0,0],[1,0],[2,1]],['Three words','One way to group them'])],
      ['Keep the differences too','A word can share one pattern and differ on another. “Cat” fits “purrs,” while “dog” fits “barks.” A longer profile can capture many such differences.',cluePicture([['cat',1],['dog',1]],[['purrs',0],['barks',2]],[[0,0],[1,1]],['Both can be pets','Different clues'])]
    ],
    heading:'Which word could go here?',prompt:'Change the clue. The same word can be a good fit in one sentence and a poor fit in another.',options:['At the vet','In the living room','A sound'],
    result(i){return `<p class="scene">${['I took my ___ to the vet.','We bought a new ___ to sit on.','The ___ purred.'][i]}</p>`+tiles(['cat','dog','sofa'],j=>[[0,1],[2],[0]][i].includes(j))+`<p>${['Cats and dogs both visit a vet.','For this clue, a piece of furniture is the natural choice.','“Purred” is a clue about a sound cats commonly make.'][i]}</p>`;},
    text:`## From a label to a profile
A number like 12 can identify “cat.” It can’t tell us that “cat” and “dog” often fit the same sentence. So the model uses 12 to look up a whole list of numbers for “cat.” That list is called an <strong>embedding</strong>.
In a made-up pet profile we could use 1 for yes and 0 for no. Both a cat and a dog would get 1 for “pet” and 0 for “furniture.” That makes them easy to compare.
## Does someone fill in all those answers?
No. The model learns its numbers by practicing predictions. The real numbers don’t have neat labels like “pet.” Many of them work together to capture patterns of use.
An embedding gives a word its starting profile. We still need to know where it sits in a sentence.`,
    checks:[
      ['Why give a word a profile as well as a number?',['To help compare how words are used','To make every word longer','To count how many letters it has'],0,'An ID finds one word. Profiles can show what two words have in common.',['','The spelling stays the same.','“Sofa” and “cats” are both four letters, but they fit different sentences.']],
      ['How does a real model get the numbers in its word profiles?',['Someone writes a list of pet facts.','It copies the shelf number.','It adjusts the numbers as it practices.'],2,'Training gradually changes the profiles to help the model predict text.',['The pet questions were just a way to picture a profile.','An ID by itself doesn’t capture patterns of use.','']]
    ]
  },
  position:{
    name:'Why order matters',title:'Who chased whom?',
    intro:'“Cats chase dogs.” Now swap the animals. All three words are still there, but the story has changed.',
    steps:[
      ['Read from left to right','In this sentence the animal before “chase” is doing the chasing. The words alone aren’t enough. Their places matter.',cluePicture([['Cats',1],['chase'],['dogs',0]],[['doing the chasing',1],['being chased',0]],[[0,0],[2,1]],['Cats chase dogs','Who does what?'])],
      ['Swap the animals','“Dogs” has the same starting profile as before. Moving it to the first spot changes its role in the sentence.',cluePicture([['Dogs',0],['chase'],['cats',1]],[['doing the chasing',0],['being chased',1]],[[0,0],[2,1]],['Dogs chase cats','The roles have switched'])],
      ['Keep track of distance','Imagine moving everyone one seat to the right. “Dogs” is still one place before “chase.” Many models use clues about how far apart the pieces are.',cluePicture([['Dogs',0],['chase'],['cats',1]],[['Today'],['dogs',0],['chase'],['cats',1]],[[0,1,true],[1,2],[2,3]],['Before adding a word','Still neighbors'])]
    ],
    heading:'Move one word',prompt:'See how moving “only” changes what the speaker rules out.',options:['Only Mia','Only fed','Only the cat'],
    result(i){return `<p class="scene">${['<mark>Only</mark> Mia fed the cat.','Mia <mark>only</mark> fed the cat.','Mia fed <mark>only</mark> the cat.'][i]}</p><p>${['Mia fed the cat. Nobody else did.','One reading: Mia fed the cat but didn’t do anything else for it.','Mia fed the cat, but she didn’t feed the dog.'][i]}</p>`;},
    text:`## How does the model keep its place?
A model can work on many words at the same time. It needs a way to keep track of their order. The name for adding this information is <strong>positional encoding</strong>.
One method gives each place a different marker. Another works a little like a clock. Imagine moving a clock hand one hour forward for each word. Two neighboring words are always one tick apart, wherever they appear.
## What if the hand goes all the way around?
A single clock would repeat itself. A method called <strong>RoPE</strong> uses several turning patterns at different speeds. The model can compare those patterns to get clues about which words came before and how far away they were.
Now that the model has the pieces and their order, it can look for the ones that matter to each other.`,
    checks:[
      ['What changed between “Cats chase dogs” and “Dogs chase cats”?',['The number of words','Which animal is chasing the other','The meaning of “chase” itself'],1,'Reordering the same words changed their roles.',['There are three words either way.','','The action hasn’t changed. Who does it has.']],
      ['Add “Today” before “dogs chase cats.” What stays the same?',['“Dogs” is still right before “chase.”','“Dogs” is still the first word.','There are still three words.'],0,'The two words moved together, so their distance stayed the same.',['','The new first word is “Today.”','We just added a word.']]
    ]
  },
  attention:{
    name:'Finding useful clues',title:'Which “bank” do you mean?',
    intro:'“We tied the boat to the bank.” You probably pictured the edge of a river. Which word helped you rule out a place that handles money?',
    steps:[
      ['Find the useful clue','“The” could come before either kind of bank. “Boat” is more useful here. The model can give some earlier words more influence than others.',cluePicture([['We'],['tied'],['the'],['boat',1],['to'],['the']],[['bank',2]],[[0,0],[1,0],[3,0,true],[5,0]],['Earlier words','The word being read'])],
      ['Change the clues','Now “cash” points to a different use of “bank.” The starting profile for “bank” can stay the same. The information it picks up from nearby words changes.',cluePicture([['I'],['took'],['cash',1],['to'],['the']],[['bank',2]],[[1,0],[2,0,true],[4,0]],['A different sentence','The same word'])],
      ['Mix clues in different amounts','Picture ten votes to share among the clues. Here “boat” gets six. Other words still contribute. This way of blending clues is called <strong>attention</strong>.',cluePicture([['boat',1],['tied',0],['other words']],[['6 votes',1],['2 votes',0],['2 votes']],[[0,0,true],[1,1],[2,2]],['One possible mix','Ten votes in all'])]
    ],
    heading:'Change the scene',prompt:'Pick a sentence. The bars show one possible way to split attention while reading “bank.” They’re illustrations, not measurements of a real model.',options:['A boat','A paycheck','Few clues'],
    result(i){const [line,labels,amounts,note]=[['We tied the boat to the',['boat','tied','others'],[.6,.2,.2],'“Boat” makes the river reading more likely.'],['I took my paycheck to the',['paycheck','took','others'],[.7,.1,.2],'A paycheck points toward a place that handles money.'],['We went to the',['went','we','others'],[.4,.25,.35],'There’s little to distinguish the two meanings. Attention still divides up the available clues.']][i];return `<p class="scene">${line} <mark>bank</mark>.</p>`+bars(labels,amounts,[1,0,4])+`<p>${note} These bars describe how much each clue contributes, not how certain the answer is.</p>`;},
    text:`## What does attention actually do?
Imagine looking through a recipe. You want the oven temperature. You scan for promising labels like “bake” and read the instruction beside the best match. A transformer does something similar with numbers.
<strong>1. Ask.</strong> The word being read provides a pattern to look for. This is called a <strong>query</strong>. It’s a list of numbers, not a question written in English.
<strong>2. Compare.</strong> Each available word offers a label called a <strong>key</strong>. The model checks how well each label matches the query. Better matches get a bigger share of attention.
<strong>3. Bring information back.</strong> Each word also has information to share, called its <strong>value</strong>. The model blends those values according to their shares. It can use several clues at once.
## Why can’t it look ahead?
If the job is to predict the next word, reading that word first would give away the answer. So at each spot the model can use the current piece and earlier ones only. That rule is called a <strong>causal mask</strong>.`,
    checks:[
      ['In “She deposited cash at the bank,” which clue most clearly suggests money?',['the','at','cash'],2,'“Cash” helps distinguish the two meanings. “The” and “at” fit either one.',['Both types of bank can follow “the.”','You could stand at either kind of bank.','']],
      ['Why hide later words when practicing next-word guesses?',['To stop the model from seeing the answer','To make words shorter','To remove punctuation'],0,'Each guess should use only the text available so far.',['','The word pieces keep their original size.','Later words and punctuation are hidden alike.']]
    ]
  },
  heads:{
    name:'Following several clues',title:'Two clues at once',
    intro:'“The cats by the pond ___ hungry.” Would you say “is” or “are”? The word nearest the gap is “pond,” but the cats are the hungry ones.',
    steps:[
      ['Follow the subject','One useful clue is who the sentence is about. “Cats” refers to more than one animal, which points toward “are.”',cluePicture([['The'],['cats',1],['by'],['the'],['pond']],[['more than one',1]],[[1,0,true]],['Who is hungry?','A clue about number'])],
      ['Follow the location','Another useful clue is the setting. “Pond” tells us where the cats are. It could help predict a later word like “fish.”',cluePicture([['The'],['cats'],['by'],['the'],['pond',0]],[['near water',0]],[[4,0,true]],['Where are they?','A clue about the setting'])],
      ['Keep both clues','A transformer can run several attention searches at once. Each is called a <strong>head</strong>. Their results stay separate until the model combines them.',cluePicture([['several cats',1],['near water',0]],[['cats by a pond']],[[0,0],[1,0]],['Two views of the sentence','Both clues are available'])]
    ],
    heading:'Which noun should you follow?',prompt:'Try changing the word next to the gap, then the word farther away. Watch which change affects the verb.',options:['One pond','Two ponds','One cat'],
    result(i){return `<p class="scene">The <mark>${i===2?'cat':'cats'}</mark> by the ${i?'ponds':'pond'} <mark>${i===2?'is':'are'}</mark> hungry.</p><p>${['The sentence is about the cats.','Adding another pond doesn’t change how many cats there are.','Now there is only one cat, so “are” changes to “is.”'][i]}</p>`;},
    text:`## Why use more than one search?
Think of two readers with different highlighters. One marks the animals. The other marks the setting. If you keep the two colors, you can tell which clue came from which reader.
That’s the idea behind <strong>multi-head attention</strong>. Each head can give different words a larger share. The model puts the results side by side and learns how to combine them.
## Does every head have a job title?
No. “Find the subject” and “find the setting” are examples of useful patterns. Nobody assigns those jobs by hand. A real head can respond to several different patterns, and several heads may pick up the same one.
The next question is what the model does with all those clues once it has them.`,
    checks:[
      ['In “The cat by the ponds ___ hungry,” which word tells you to use “is”?',['ponds','cat','by'],1,'There’s only one cat. The number of ponds doesn’t decide the verb.',['Which noun is doing the feeling here?','','“By” tells us about location, not the number of animals.']],
      ['What does a second attention head let the model do?',['Look at a different mix of clues at the same time','Read the correct answer in advance','Skip every other word'],0,'Each head can follow its own pattern, and the model can use both results.',['','Every head follows the same rule about hiding future words.','Heads can look at the same words in different ways.']]
    ]
  },
  block:{
    name:'Building on clues',title:'How clues build on each other',
    intro:'“Mia put ice cream on the sunny step. Soon it began to …” You might guess “melt.” How did you connect the food, the sunshine and the word “it”?',
    steps:[
      ['Gather clues','At “it,” a round of attention can bring in information from “ice cream” and “sunny.” Think of adding short notes beside a word as you read.',cluePicture([['ice cream',1],['sunny',0],['step']],[['it',2]],[[0,0,true],[1,0,true],[2,0]],['Earlier clues','A word that needs context'])],
      ['Work on the notes','A second part of the model works on the notes at each spot. A combination like “frozen food” and “warm place” can bring out a pattern that neither clue suggests as strongly on its own.',cluePicture([['frozen food',1],['warm place',0]],[['likely to soften',2]],[[0,0],[1,0]],['Clues now in one place','A useful combination'])],
      ['Pass the result along','The model adds new information to what was already there. Another round can use the updated clues at “it” to help finish “began to …”',cluePicture([['it',2],['began'],['to']],[['melt',1]],[[0,0,true],[1,0],[2,0]],['The next round can use earlier notes','One possible prediction'])]
    ],
    heading:'Change one part of the story',prompt:'Keep “Soon it began to …” and change the object or the setting. How does your guess change?',options:['Ice cream in sun','Ice cream in a freezer','A wet towel in sun'],
    result(i){return `<p class="scene">${['Ice cream sat in the sun','Soft ice cream sat in the freezer','A wet towel lay in the sun'][i]}. Soon it began to <mark>${['melt','harden','dry'][i]}</mark>.</p><p>${['The sunshine and the frozen food make “melt” plausible.','Same food, different setting. The cold makes “harden” more likely.','Same sunshine, different object. “Dry” fits a wet towel.'][i]} This is one possible ending, not the only one.</p>`;},
    text:`## What’s a transformer block?
One round of work is called a <strong>block</strong>. It has two main jobs. First, attention gathers clues from other places in the text. Then a part called the <strong>feed-forward network</strong> works on the clues now available at each place separately.
Picture a reader adding pencil notes rather than rubbing out the sentence. The model keeps a path for the old information and adds an update to it. This is called a <strong>residual connection</strong>.
## Why repeat the round?
In the first round, “it” can pick up clues about the ice cream. In the next round, a later word can draw on that updated version of “it.” Each round starts with the results of the previous one.
The notes are a picture to help us think. The model actually updates lists of numbers. After the last round, it uses the list at the final spot to score possible next pieces.`,
    checks:[
      ['Which part lets one word pick up clues from another word?',['The part that splits the text','The part that works on one spot at a time','Attention'],2,'Attention gathers information across positions. The second part works on what arrived.',['Splitting happens earlier.','This part only sees the notes already gathered at that spot.','']],
      ['What does the next round start with?',['A blank page','The updated notes from the last round','A new sentence from the internet'],1,'Each round can use connections made in the one before it.',['The model keeps a path for earlier information.','','It can keep working on the same sentence.']]
    ]
  },
  prediction:{
    name:'Learning from mistakes',title:'How does a model learn?',
    intro:'Cover the last word of a sentence in a book. Guess what it says, then lift your hand. The book gives you a question and an answer for free.',
    steps:[
      ['Hide the answer','The model practices on text that already exists. Here the last word is hidden. All it can use is “The cat sat on the …”',cluePicture([['The cat sat on the'],['?',0]],[['mat'],['sofa'],['rug']],[[0,0],[0,1],[0,2]],['The practice sentence','Possible guesses'])],
      ['Reveal what was written','The actual word is “sofa.” The model gave that word only 18 chances out of 100. The smaller the chance it gave the actual word, the larger the penalty.',cluePicture([['mat: 72'],['sofa: 18',1],['rug: 10']],[['sofa',1]],[[1,0,true]],['Chances out of 100','The word in the book'])],
      ['Make a small adjustment','Training changes many small settings inside the model. After practice, it may give “sofa” a better chance in a similar sentence. One example won’t settle every future guess.',cluePicture([['before: 18 in 100',1]],[['after: 19 in 100',1]],[[0,0,true]],['One possible change','A slightly better guess'])]
    ],
    heading:'Which guess earns the smaller penalty?',prompt:'The book says “sofa.” Choose how much chance the model gave “sofa” before it saw the answer.',options:['1 in 100','Half the time','99 in 100'],
    result(i){return bars(['sofa','others'],[[.01,.99],[.5,.5],[.99,.01]][i],[1,0])+`<p><strong>${['Large','Medium','Small'][i]} penalty.</strong> ${['The model nearly ruled out the word the author used.','The real word had a fair chance.','The model gave nearly all its chances to the right word.'][i]}</p>`;},
    text:`## How does a mistake help?
The penalty is called <strong>loss</strong>. It measures how surprised the model was by the actual next piece. Getting a word wrong with great confidence costs more than giving it a fair chance.
Think of the model’s settings as a huge set of little dials. The training program works backward to estimate which way to turn each dial to reduce the penalty. It makes small adjustments based on many examples. That’s how patterns like “cats are” become more likely than “cats is.”
## Is it learning while it answers me?
Usually the settings stay fixed while a model writes a reply. It can use something you just told it because your words are still in the conversation. That’s different from changing its settings through training.
So how can a model use your earlier words without doing all that work again?`,
    checks:[
      ['The book says “sofa.” Which guess gets the biggest penalty?',['Giving “sofa” almost no chance','Giving “sofa” half the chances','Giving “sofa” almost every chance'],0,'The more surprising the actual word was, the bigger the penalty.',['','The model gave the right word a fair chance.','This model was expecting the word it saw.']],
      ['You tell a model your cat’s name. It uses the name in the next reply. What could explain that?',['It had to train all over again.','It can still use the words in your message.','It must know every cat’s name.'],1,'Using recent text and changing learned settings are different things.',['It can use the current conversation without changing its settings.','','It only needs the name you gave it.']]
    ]
  },
  cache:{
    name:'Reusing earlier work',title:'Why not start over?',
    intro:'Suppose you’re reading a mystery and taking notes. When you turn the page, you can look back at those notes instead of reading the whole book again.',
    steps:[
      ['Take notes once','When the model first reads “The cat sat,” it prepares information about each piece. Some of that work will be useful again.',cluePicture([['The',0],['cat',1],['sat',2]],[['note 1',0],['note 2',1],['note 3',2]],[[0,0],[1,1],[2,2]],['Text so far','Information kept for later'])],
      ['Add one new note','The next piece is “on.” The model makes a note for it. It can use the previous three notes just as they are, because those earlier spots couldn’t see “on” in the first place.',cluePicture([['earlier notes'],['on',2]],[['1'],['2'],['3'],['4',2]],[[0,0],[0,1],[0,2],[1,3,true]],['Reuse the first three','Only the fourth is new'])],
      ['Share a set of notes','A model may run several searches at once. Some models let several searches use the same notes. They can still look for different things.',cluePicture([['one set of notes',1]],[['search A'],['search B'],['search C']],[[0,0],[0,1],[0,2]],['Store one copy','Use it in several ways'])]
    ],
    heading:'Add a word to the sentence',prompt:'Start with “The cat sat.” Choose how much more to write. The new notes are highlighted.',options:['Add “on”','Add “on the”','Add “on the mat”'],
    result(i){return tiles(['The','cat','sat','on','the','mat'].slice(0,4+i),j=>j>=3)+`<p>Reuse the first three notes. Make <strong>${['one new note','two new notes','three new notes'][i]}</strong>, one at a time. There are now ${4+i} notes to keep.</p>`;},
    text:`## What goes in a note?
Remember the labels and information used in attention? The model saves both. The labels are called <strong>keys</strong>, and the information they point to is called <strong>values</strong>. A temporary store of these is called a <strong>KV cache</strong>. A cache is simply a place to keep something you expect to use again.
## What’s the trade-off?
Keeping notes saves work, but the notes take up space. A longer conversation leaves more notes to keep and more to check each time the model adds a piece.
Letting several searches share one set of notes is called <strong>grouped-query attention</strong>. Sharing saves space. The next chapter looks at another way to save space, this time while the model is comparing the clues.`,
    checks:[
      ['The model adds “on” after “The cat sat.” What can it reuse?',['The final answer to every later question','The notes prepared for the first three pieces','Nothing at all'],1,'The earlier positions couldn’t see “on,” so their saved keys and values are still useful.',['A new position still needs its own calculation.','','Think of turning a page without throwing away your notes.']],
      ['What is one cost of keeping notes for a long conversation?',['The model forgets how to spell.','Every search must ask the same question.','The notes take up more memory.'],2,'More pieces mean more notes to store and look through.',['The notes affect how much work is repeated, not spelling.','Different searches can use the same notes.','']]
    ]
  },
  flash:{
    name:'FlashAttention',title:'Same answer, less copying',
    intro:'You’re counting votes at a small desk. Would you copy every ballot into a giant notebook, or count one pile at a time and keep a running total?',
    steps:[
      ['Count the first pile','Four people voted. Three picked “mat” and one picked “sofa.” Write down both the number of votes for “mat” and the total number of votes.',cluePicture([['mat',1],['mat',1],['mat',1],['sofa',0]],[['3 for mat',1],['4 votes in all']],[[0,0],[1,0],[2,0],[3,1]],['Pile one','Keep two counts'])],
      ['Add a smaller pile','Two more people voted, both for “sofa.” We can put the first pile away. Its counts tell us everything we need to add the new votes.',cluePicture([['3 out of 4',1],['0 out of 2',0]],[['3 out of 6',2]],[[0,0],[1,0]],['Pile one and pile two','Half the votes went to “mat”'])],
      ['Use the small desk again','In attention, a computer compares lots of pieces of text. <strong>FlashAttention</strong> handles a small batch of comparisons at a time. It keeps enough information to combine the batches correctly.',cluePicture([['batch 1'],['batch 2'],['batch 3']],[['running totals',1]],[[0,0],[1,0],[2,0]],['Take turns on the fast work surface','Keep the totals, put the batch away'])]
    ],
    heading:'Does the pile size matter?',prompt:'Six ballots say “mat, mat, mat, sofa, sofa, sofa.” Change how many fit on the desk at once. Watch the total after each pile.',options:['Two at a time','Three at a time','All six'],
    result(i){
      const size=[2,3,6][i],rows=[];
      for(let n=size;n<=6;n+=size)rows.push([n/size,Array.from({length:size},(_,j)=>n-size+j<3?'mat':'sofa').join(', '),`${Math.min(3,n)} of ${n}`]);
      return table(['Pile','On the desk','“Mat” so far'],rows)+`<p><strong>3 of 6, every time.</strong> ${size===6?'All six ballots have to fit at once.':`Only ${size} ballots need to fit at once. The totals carry the earlier votes forward.`}</p>`;
    },
    text:`## Why not average the two percentages?
In the picture, the first pile gave “mat” three out of four votes. The second gave it none out of two. Giving each pile equal say would give people in the smaller pile extra influence. That’s why we kept the counts, including the size of each pile.
## What does a computer have to copy?
Attention gives different clues different amounts of influence. A straightforward method writes a large table of comparisons into the computer’s main working memory. Later it reads the table back to mix the clues. Moving all those numbers takes time.
The chip doing the calculations also has a small, fast workspace. FlashAttention makes a small part of the table there, updates its running totals, then reuses the space. The whole table never needs to be written out.
## Where the ballot example stops
In attention, stronger matches count for more. If a new batch contains a stronger match than any seen so far, the computer adjusts the old totals to the new scale before adding. It’s like converting two receipts to the same currency before adding their prices.
The model still compares all the allowed pairs. It saves copying, not clues. Apart from tiny rounding differences, it gets the same answer.
## Back to the cat
The model splits your sentence into pieces, looks up their number profiles and tracks their order. Several rounds of attention help it connect “cat” and “sat” to the last “the.” It gives possible endings different chances, chooses one piece and starts the next guess. The last two chapters showed how to do that work with less repetition and less copying.`,
    checks:[
      ['What lets you put the first pile of ballots away?',['Keeping both the votes for “mat” and the total votes','Keeping only the winning word','Pretending both piles are the same size'],0,'Both totals let you combine piles of different sizes without counting the old votes again.',['','The winning word doesn’t say how many people voted.','The piles may have very different sizes.']],
      ['What makes FlashAttention faster in many situations?',['It always picks the first word.','It avoids copying a huge table back and forth.','It ignores half the earlier words.'],1,'The chip can use each small part of the table right away, then reuse that space.',['Choosing an ending happens after attention.','','It still uses every allowed comparison.']]
    ]
  }
};

function ticketPicture(compact){
  const w=compact?412:960,h=compact?305:266,spacing=compact?20:21;
  let tickets='';
  for(let i=0;i<100;i++){
    const color=tones[i<72?2:i<90?1:0];
    const cols=compact?10:20;
    tickets+=rounded((i%cols)*spacing,Math.floor(i/cols)*spacing,spacing-3,spacing-3,1,color[2]);
  }
  const key=['72 mat','18 sofa','10 rug'].map((s,i)=>group(0,i*48,rounded(0,-17,19,19,1,tones[[2,1,0][i]][2])+svgText(31,0,s,22,'ink',530,'start'))).join('');
  return frame(w,h,group(compact?24:143,compact?52:84,tickets)+group(compact?255:642,compact?112:101,key,compact ? .9 : 1)+svgText(w/2,compact?30:45,'100 tickets, one draw',compact?22:26,'pen ink'), 'Out of 100 tickets, 72 say mat, 18 say sofa and 10 say rug.',compact);
}
