// The rules shown (and read out) before each game. o says how tonight is set up, so the steps match.
function howTo(k,o){
 if(k=='board')return['Trivia',o.all?[
  'When it’s your turn, call out a category and a number. Bigger numbers are harder.',
  o.capt?'Talk it over with your team. The teammate with the phone types your answer.':o.phones?'Type your answer on your phone. Spelling doesn’t have to be perfect.':'Everyone writes down an answer on paper.',
  'There’s no rush, and a wrong answer costs you nothing.',
  o.solo?'Everybody who gets it right scores the points.':'Every right answer scores points for your team.']:[
  'When it’s your turn, call out a category and a number. Bigger numbers are harder.',
  'Wait for the question. '+(o.phones?'When the buzzer opens, tap it first.':'Then raise your hand first.'),
  'Say your answer out loud. If you’re wrong, someone else can try.',
  o.minus?'Right answers win points. Wrong answers lose them, so be careful!':'Right answers win points. Wrong answers cost nothing.']];
 if(k=='feud')return['Family feud',[
  'Guess the answers hiding behind the doors. The most popular ones are worth the most.',
  'One player from each team faces off. The better answer wins, and that team picks play or pass.',
  'The team that’s playing calls out guesses. After three misses, the other team gets one guess to steal it all.',
  'There are four rounds. Then the top team plays for a big bonus.']];
 return['Charades',[
  'The actor gets a secret word. Don’t let your team see it!',
  'Act it out. No talking, no sounds and no pointing at things in the room.',
  o.solo?'Everyone else shouts out guesses. The actor and the first person to get it each score 100.':'Your team shouts out guesses. Every one they get is worth 200 points.',
  'Get as many as you can in 60 seconds. If you’re stuck, skip it.']];
}
