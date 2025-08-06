
// --- グローバル変数 ---
let quizData = [];
let currentBatch = [];
let currentIndex = 0;
let batchSize = 10;
let currentBatchStart = 0;
let correctAnswers = [];
let wrongAnswers = [];
let currentMode = ''; // 'new', 'correct', 'wrong'

const homeScreen = document.getElementById('home');
const quizScreen = document.getElementById('quiz');
const resultScreen = document.getElementById('result-screen');
const questionEl = document.getElementById('question');
const choicesEl = document.getElementById('choices');
const nextButton = document.getElementById('next');
const resultEl = document.getElementById('result');
const reviewButton = document.getElementById('review');
const correctListEl = document.getElementById('correct-list');
const wrongListEl = document.getElementById('wrong-list');

nextButton.disabled = true;
reviewButton.style.display = 'none';

// クイズデータを読み込む
async function loadQuizData() {
  const res1 = await fetch('quiz_part1.json');
  const res2 = await fetch('quiz_part2.json');
  const data1 = await res1.json();
  const data2 = await res2.json();
  quizData = [...data1, ...data2];
  showHome();
}

function showHome() {
  homeScreen.style.display = 'block';
  quizScreen.style.display = 'none';
  resultScreen.style.display = 'none';
  reviewButton.style.display = 'none';
  correctListEl.innerHTML = '';
  wrongListEl.innerHTML = '';
}

function startQuiz(mode) {
  currentMode = mode;
  currentBatchStart = -batchSize;
  currentIndex = 0;
  currentBatch = [];
  homeScreen.style.display = 'none';
  quizScreen.style.display = 'block';
  resultScreen.style.display = 'none';

  if (mode === 'new') {
    correctAnswers = [];
    wrongAnswers = [];
    loadNextBatchFromList(quizData);
  } else if (mode === 'correct') {
    loadNextBatchFromList(correctAnswers);
  } else if (mode === 'wrong') {
    loadNextBatchFromList(wrongAnswers);
  }
}

function loadNextBatchFromList(dataList) {
  currentBatchStart += batchSize;
  currentBatch = dataList.slice(currentBatchStart, currentBatchStart + batchSize);
  currentIndex = 0;
  if (currentBatch.length === 0) {
    showCompletion();
  } else {
    showQuestion();
    nextButton.disabled = false;
  }
}

function showQuestion() {
  const q = currentBatch[currentIndex];
  questionEl.textContent = `単語: ${q.word}`;
  choicesEl.innerHTML = '';

  q.choices.forEach(choice => {
    const btn = document.createElement('button');
    btn.textContent = choice;
    btn.className = 'choice';
    btn.onclick = () => selectAnswer(choice, q.correct, q);
    choicesEl.appendChild(btn);
  });
}

function selectAnswer(selected, correct, q) {
  const isCorrect = selected === correct;
  if (isCorrect) {
    resultEl.textContent = '⭕ 正解！';
    if (!correctAnswers.includes(q)) correctAnswers.push(q);
  } else {
    resultEl.textContent = `❌ 不正解… 正解は: ${correct}`;
    if (!wrongAnswers.includes(q)) wrongAnswers.push(q);
  }

  Array.from(document.getElementsByClassName('choice')).forEach(btn => {
    btn.disabled = true;
    if (btn.textContent === correct) {
      btn.classList.add('correct');
    } else if (btn.textContent === selected) {
      btn.classList.add('wrong');
    }
  });
}

nextButton.addEventListener('click', () => {
  resultEl.textContent = '';
  currentIndex++;
  if (currentIndex < currentBatch.length) {
    showQuestion();
  } else {
    showCompletion();
  }
});

function showCompletion() {
  questionEl.textContent = '🎉 お疲れさまでした！';
  choicesEl.innerHTML = '';
  resultEl.textContent = '';
  nextButton.disabled = true;

  setTimeout(() => {
    showHome();
  }, 2000);
}

document.getElementById('start-new').addEventListener('click', () => startQuiz('new'));
document.getElementById('start-correct').addEventListener('click', () => startQuiz('correct'));
document.getElementById('start-wrong').addEventListener('click', () => startQuiz('wrong'));

// 読み込み開始
loadQuizData();
