const quizzes = [
  {
    id: "general",
    title: "General Knowledge",
    description: "A little bit of everything. How curious are you?",
    icon: "✦",
    color: "purple",
    level: "Easy",
    questions: [
      { text: "Which is the largest ocean on Earth?", options: ["Atlantic Ocean", "Indian Ocean", "Pacific Ocean", "Arctic Ocean"], answer: 2 },
      { text: "How many sides does a hexagon have?", options: ["Five", "Six", "Seven", "Eight"], answer: 1 },
      { text: "What is the capital city of Japan?", options: ["Kyoto", "Osaka", "Tokyo", "Hiroshima"], answer: 2 },
      { text: "Which animal is the tallest in the world?", options: ["Elephant", "Giraffe", "Ostrich", "Camel"], answer: 1 },
      { text: "What is the name of the fairy in Peter Pan?", options: ["Tinker Bell", "Thumbelina", "Cinderella", "Wendy"], answer: 0 }
    ]
  },
  {
    id: "science",
    title: "Science & Nature",
    description: "Explore the big, brilliant world around you.",
    icon: "✺",
    color: "blue",
    level: "Medium",
    questions: [
      { text: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Mercury"], answer: 1 },
      { text: "What gas do plants absorb from the atmosphere?", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"], answer: 2 },
      { text: "What is the hardest naturally occurring substance?", options: ["Quartz", "Iron", "Diamond", "Granite"], answer: 2 },
      { text: "How many bones are there in the adult human body?", options: ["206", "186", "226", "246"], answer: 0 },
      { text: "What is the closest star to Earth?", options: ["Sirius", "Proxima Centauri", "The Sun", "Polaris"], answer: 2 }
    ]
  },
  {
    id: "history",
    title: "History & Culture",
    description: "Travel through time, one question at a time.",
    icon: "◈",
    color: "orange",
    level: "Medium",
    questions: [
      { text: "The ancient city of Petra is located in which modern country?", options: ["Egypt", "Jordan", "Greece", "Turkey"], answer: 1 },
      { text: "Which ancient civilization built Machu Picchu?", options: ["Maya", "Aztec", "Inca", "Olmec"], answer: 2 },
      { text: "The Renaissance began in which country?", options: ["France", "Italy", "Spain", "England"], answer: 1 },
      { text: "Which language was spoken in ancient Rome?", options: ["Greek", "Latin", "Sanskrit", "Aramaic"], answer: 1 },
      { text: "The Great Wall is a historic landmark in which country?", options: ["Japan", "India", "China", "South Korea"], answer: 2 }
    ]
  },
  {
    id: "geography",
    title: "Geography",
    description: "Take a trip around the world without leaving your seat.",
    icon: "⌖",
    color: "blue",
    level: "Easy",
    questions: [
      { text: "Which river flows through London?", options: ["Seine", "Thames", "Danube", "Tiber"], answer: 1 },
      { text: "What is the world's largest island, excluding continents?", options: ["Borneo", "Madagascar", "Greenland", "New Guinea"], answer: 2 },
      { text: "Mount Kilimanjaro is located in which country?", options: ["Kenya", "Tanzania", "Uganda", "Ethiopia"], answer: 1 },
      { text: "What is the capital of New Zealand?", options: ["Auckland", "Christchurch", "Wellington", "Queenstown"], answer: 2 },
      { text: "Which ocean lies between Africa and Australia?", options: ["Atlantic Ocean", "Pacific Ocean", "Arctic Ocean", "Indian Ocean"], answer: 3 }
    ]
  },
  {
    id: "technology",
    title: "Technology",
    description: "From the web to the devices we use every day.",
    icon: "⌘",
    color: "purple",
    level: "Medium",
    questions: [
      { text: "What does CPU stand for?", options: ["Central Processing Unit", "Computer Power Utility", "Core Program Unit", "Central Program User"], answer: 0 },
      { text: "Which two digits are used in binary code?", options: ["1 and 2", "0 and 1", "0 and 9", "2 and 8"], answer: 1 },
      { text: "Who is credited with inventing the World Wide Web?", options: ["Alan Turing", "Tim Berners-Lee", "Ada Lovelace", "Bill Gates"], answer: 1 },
      { text: "What does the abbreviation QR mean in QR code?", options: ["Quick Response", "Quality Reading", "Query Route", "Quantum Register"], answer: 0 },
      { text: "Which keyboard shortcut commonly copies selected text on Windows?", options: ["Ctrl + X", "Ctrl + V", "Ctrl + C", "Ctrl + Z"], answer: 2 }
    ]
  },
  {
    id: "arts",
    title: "Arts & Literature",
    description: "A creative mix of books, art, music, and ideas.",
    icon: "✎",
    color: "orange",
    level: "Medium",
    questions: [
      { text: "Who wrote Alice's Adventures in Wonderland?", options: ["J. M. Barrie", "Lewis Carroll", "Rudyard Kipling", "Roald Dahl"], answer: 1 },
      { text: "Who painted The Starry Night?", options: ["Claude Monet", "Pablo Picasso", "Vincent van Gogh", "Salvador Dalí"], answer: 2 },
      { text: "Who is traditionally credited as the author of the Odyssey?", options: ["Homer", "Virgil", "Sophocles", "Plato"], answer: 0 },
      { text: "Which art movement is closely associated with Pablo Picasso?", options: ["Impressionism", "Cubism", "Surrealism", "Pop art"], answer: 1 },
      { text: "Which instrument typically has keys, pedals, and strings?", options: ["Flute", "Violin", "Piano", "Trumpet"], answer: 2 }
    ]
  }
];

const STORAGE = { name: "quizly-player", scores: "quizly-scores" };
const state = {
  playerName: readStorage(STORAGE.name, ""),
  scores: readStorage(STORAGE.scores, []),
  currentQuiz: null,
  questionIndex: 0,
  selectedAnswer: null,
  correctCount: 0,
  points: 0,
  secondsLeft: 20,
  timerId: null,
  pendingQuizId: null,
  toastId: null
};

const elements = {
  home: document.querySelector("#home-view"),
  leaderboard: document.querySelector("#leaderboard-view"),
  play: document.querySelector("#play-view"),
  result: document.querySelector("#result-view"),
  dialog: document.querySelector("#name-dialog"),
  nameInput: document.querySelector("#player-name"),
  nameError: document.querySelector("#name-error"),
  quizGrid: document.querySelector("#quiz-grid"),
  categoryFilter: document.querySelector("#category-filter"),
  leaderboardCategory: document.querySelector("#leaderboard-category"),
  leaderboardRows: document.querySelector("#leaderboard-rows"),
  leaderboardEmpty: document.querySelector("#leaderboard-empty"),
  previewLeaderboard: document.querySelector("#preview-leaderboard"),
  headerPoints: document.querySelector("#header-points"),
  profileButton: document.querySelector("#profile-button"),
  bestScore: document.querySelector("#best-score"),
  attemptCount: document.querySelector("#attempt-count"),
  toast: document.querySelector("#toast")
};

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? fallback : JSON.parse(stored);
  } catch (error) {
    console.error(`Could not read ${key} from local storage.`, error);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Could not save ${key} to local storage.`, error);
    showToast("Your browser couldn't save this change.");
    return false;
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  window.clearTimeout(state.toastId);
  state.toastId = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 2800);
}

function updateProfile() {
  const personalScores = state.scores.filter((entry) => entry.name === state.playerName);
  const best = personalScores.reduce((maximum, entry) => Math.max(maximum, entry.score), 0);
  elements.profileButton.textContent = state.playerName ? state.playerName.trim().charAt(0).toUpperCase() : "?";
  elements.profileButton.setAttribute("aria-label", state.playerName ? `Player: ${state.playerName}. Change name` : "Set your player name");
  elements.headerPoints.textContent = String(personalScores.reduce((sum, entry) => sum + entry.score, 0));
  elements.bestScore.textContent = String(best);
  elements.attemptCount.textContent = personalScores.length
    ? `${personalScores.length} ${personalScores.length === 1 ? "quiz played" : "quizzes played"}`
    : "Your first quiz is waiting";
}

function getRankedScores(categoryId = "all") {
  return state.scores
    .filter((entry) => categoryId === "all" || entry.categoryId === categoryId)
    .sort((first, second) => second.score - first.score || Date.parse(first.date) - Date.parse(second.date))
    .slice(0, 10);
}

function categoryName(id) {
  const quiz = quizzes.find((entry) => entry.id === id);
  return quiz ? quiz.title : "Quiz";
}

function renderQuizCards() {
  const selectedCategory = elements.categoryFilter.value;
  const visibleQuizzes = quizzes.filter((quiz) => selectedCategory === "all" || quiz.id === selectedCategory);
  elements.quizGrid.innerHTML = visibleQuizzes.map((quiz) => `
    <article class="quiz-card">
      <div class="quiz-card-top">
        <span class="quiz-icon ${quiz.color}" aria-hidden="true">${quiz.icon}</span>
        <span class="quiz-level">${quiz.level}</span>
      </div>
      <h3>${quiz.title}</h3>
      <p class="quiz-description">${quiz.description}</p>
      <footer class="quiz-card-footer">
        <span class="quiz-meta"><strong>${quiz.questions.length} questions</strong> · ~${Math.ceil(quiz.questions.length * 20 / 60)} min</span>
        <button class="start-button" type="button" data-quiz="${quiz.id}" aria-label="Start ${quiz.title} quiz">Play now <span aria-hidden="true">→</span></button>
      </footer>
    </article>
  `).join("");
}

function renderLeaderboard() {
  const categoryId = elements.leaderboardCategory.value;
  const rankedScores = getRankedScores(categoryId);
  elements.leaderboardRows.innerHTML = rankedScores.map((entry, index) => `
    <tr>
      <td class="rank-cell ${index < 3 ? "is-top" : ""}">#${index + 1}</td>
      <td><span class="player-cell"><span class="player-initial" aria-hidden="true">${escapeHTML(entry.name.trim().charAt(0).toUpperCase())}</span>${escapeHTML(entry.name)}</span></td>
      <td>${escapeHTML(categoryName(entry.categoryId))}</td>
      <td class="score-cell">${entry.score.toLocaleString()} pts</td>
    </tr>
  `).join("");
  elements.leaderboardEmpty.hidden = rankedScores.length !== 0;
  document.querySelector(".leaderboard-table-wrap table").hidden = rankedScores.length === 0;

  const topScores = getRankedScores("all").slice(0, 3);
  elements.previewLeaderboard.innerHTML = topScores.length
    ? topScores.map((entry, index) => `
      <div class="preview-row">
        <span class="preview-rank">${String(index + 1).padStart(2, "0")}</span>
        <span class="preview-name">${escapeHTML(entry.name)}<span class="preview-topic">${escapeHTML(categoryName(entry.categoryId))}</span></span>
        <span class="preview-score">${entry.score.toLocaleString()}</span>
      </div>
    `).join("")
    : `<p class="preview-empty">Play a quiz to claim the first spot on the leaderboard.</p>`;
}

function render() {
  renderQuizCards();
  renderLeaderboard();
  updateProfile();
}

function showView(viewName) {
  stopTimer();
  for (const [name, element] of Object.entries({
    home: elements.home,
    leaderboard: elements.leaderboard,
    play: elements.play,
    result: elements.result
  })) {
    element.hidden = name !== viewName;
  }
  document.querySelectorAll(".nav-link").forEach((button) => {
    const active = button.dataset.view === viewName || (viewName === "play" || viewName === "result") && button.dataset.view === "home";
    button.classList.toggle("is-active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function startQuiz(quizId) {
  const quiz = quizzes.find((entry) => entry.id === quizId);
  if (!quiz) {
    showToast("That quiz isn't available.");
    return;
  }
  state.currentQuiz = quiz;
  state.questionIndex = 0;
  state.selectedAnswer = null;
  state.correctCount = 0;
  state.points = 0;
  renderQuestion();
}

function renderQuestion() {
  stopTimer();
  if (!state.currentQuiz) return;
  const question = state.currentQuiz.questions[state.questionIndex];
  const questionNumber = state.questionIndex + 1;
  state.selectedAnswer = null;
  state.secondsLeft = 20;
  elements.play.innerHTML = `
    <div class="play-topline">
      <button class="back-button" type="button" data-action="exit">← <span>Back to quizzes</span></button>
      <span class="quiz-counter">QUESTION ${questionNumber} <span aria-hidden="true">/</span> ${state.currentQuiz.questions.length}</span>
    </div>
    <div class="progress-track" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="${state.currentQuiz.questions.length}" aria-valuenow="${questionNumber}">
      <div class="progress-fill" style="inline-size:${questionNumber / state.currentQuiz.questions.length * 100}%"></div>
    </div>
    <article class="question-card">
      <div class="question-meta">
        <span class="question-category">${state.currentQuiz.title}</span>
        <span class="timer" id="question-timer" role="timer" aria-label="20 seconds remaining">00:20</span>
      </div>
      <h1 id="question-title">${question.text}</h1>
      <div class="answer-list" role="group" aria-label="Answer choices">
        ${question.options.map((option, index) => `
          <button class="answer-option" type="button" data-answer="${index}" aria-pressed="false">
            <span class="answer-letter" aria-hidden="true">${String.fromCharCode(65 + index)}</span>
            <span class="answer-text">${option}</span>
          </button>
        `).join("")}
      </div>
      <p class="answer-feedback" id="answer-feedback" aria-live="polite"></p>
      <div class="question-actions">
        <button class="button button-primary" id="next-question" type="button" disabled>${questionNumber === state.currentQuiz.questions.length ? "See my score" : "Next question"} <span aria-hidden="true">→</span></button>
      </div>
    </article>
  `;
  showView("play");
  startTimer();
}

function startTimer() {
  state.timerId = window.setInterval(() => {
    state.secondsLeft -= 1;
    const timer = document.querySelector("#question-timer");
    if (!timer) return stopTimer();
    timer.textContent = `00:${String(state.secondsLeft).padStart(2, "0")}`;
    timer.setAttribute("aria-label", `${state.secondsLeft} seconds remaining`);
    timer.classList.toggle("is-low", state.secondsLeft <= 5);
    if (state.secondsLeft <= 0) answerQuestion(null);
  }, 1000);
}

function stopTimer() {
  if (state.timerId !== null) {
    window.clearInterval(state.timerId);
    state.timerId = null;
  }
}

function answerQuestion(answerIndex) {
  if (state.selectedAnswer !== null || !state.currentQuiz) return;
  stopTimer();
  state.selectedAnswer = answerIndex;
  const question = state.currentQuiz.questions[state.questionIndex];
  const isCorrect = answerIndex === question.answer;
  if (isCorrect) {
    state.correctCount += 1;
    state.points += 100 + state.secondsLeft * 5;
  }
  document.querySelectorAll(".answer-option").forEach((button, index) => {
    button.disabled = true;
    button.setAttribute("aria-pressed", String(index === answerIndex));
    if (index === question.answer) button.classList.add("is-correct");
    else if (index === answerIndex) button.classList.add("is-wrong");
  });
  const feedback = document.querySelector("#answer-feedback");
  feedback.textContent = answerIndex === null
    ? `Time's up! The answer was ${question.options[question.answer]}.`
    : isCorrect ? `That's right! +${100 + state.secondsLeft * 5} points.` : `Not quite. The answer was ${question.options[question.answer]}.`;
  feedback.classList.add(answerIndex === null || !isCorrect ? "is-wrong" : "is-correct");
  document.querySelector("#next-question").disabled = false;
}

function goToNextQuestion() {
  if (state.selectedAnswer === null) return;
  if (state.questionIndex + 1 < state.currentQuiz.questions.length) {
    state.questionIndex += 1;
    renderQuestion();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  stopTimer();
  const attempt = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: state.playerName,
    categoryId: state.currentQuiz.id,
    score: state.points,
    correct: state.correctCount,
    total: state.currentQuiz.questions.length,
    date: new Date().toISOString()
  };
  state.scores.push(attempt);
  writeStorage(STORAGE.scores, state.scores);
  render();
  elements.result.innerHTML = `
    <div class="result-icon" aria-hidden="true">${state.correctCount === state.currentQuiz.questions.length ? "✦" : "✓"}</div>
    <p class="eyebrow">QUIZ COMPLETE · ${state.currentQuiz.title.toUpperCase()}</p>
    <h1 id="result-title">${state.correctCount === state.currentQuiz.questions.length ? "Perfectly done!" : "Nice work, " + escapeHTML(state.playerName) + "!"}</h1>
    <p class="result-subtitle">Every question is a chance to learn something new.</p>
    <div class="result-score-card" aria-label="Your results">
      <div class="result-stat"><strong>${state.points.toLocaleString()}</strong><span>POINTS EARNED</span></div>
      <div class="result-stat"><strong>${state.correctCount}/${state.currentQuiz.questions.length}</strong><span>CORRECT ANSWERS</span></div>
      <div class="result-stat"><strong>#${getRankedScores(state.currentQuiz.id).findIndex((entry) => entry.id === attempt.id) + 1}</strong><span>YOUR RANK</span></div>
    </div>
    <div class="result-actions">
      <button class="button button-primary" type="button" data-action="retry">Play again <span aria-hidden="true">↻</span></button>
      <button class="button button-secondary" type="button" data-view="leaderboard">View leaderboard <span aria-hidden="true">→</span></button>
      <button class="button button-secondary" type="button" data-view="home">Back to quizzes</button>
    </div>
  `;
  showView("result");
}

function openNameDialog(quizId = null) {
  state.pendingQuizId = quizId;
  elements.nameError.textContent = "";
  elements.nameInput.value = state.playerName;
  elements.dialog.showModal();
  elements.nameInput.focus();
}

function savePlayerName(event) {
  event.preventDefault();
  const name = elements.nameInput.value.trim();
  if (!name) {
    elements.nameError.textContent = "Please enter a name to continue.";
    elements.nameInput.focus();
    return;
  }
  if (name.length > 20) {
    elements.nameError.textContent = "Please use 20 characters or fewer.";
    elements.nameInput.focus();
    return;
  }
  state.playerName = name;
  writeStorage(STORAGE.name, name);
  elements.dialog.close();
  render();
  if (state.pendingQuizId) startQuiz(state.pendingQuizId);
  state.pendingQuizId = null;
}

function populateCategoryFilters() {
  const options = quizzes.map((quiz) => `<option value="${quiz.id}">${quiz.title}</option>`).join("");
  elements.categoryFilter.insertAdjacentHTML("beforeend", options);
  elements.leaderboardCategory.insertAdjacentHTML("beforeend", options);
}

document.addEventListener("click", (event) => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) {
    const view = viewButton.dataset.view;
    showView(view);
    render();
    return;
  }
  const quizButton = event.target.closest("[data-quiz]");
  if (quizButton) {
    if (!state.playerName) openNameDialog(quizButton.dataset.quiz);
    else startQuiz(quizButton.dataset.quiz);
    return;
  }
  const answerButton = event.target.closest("[data-answer]");
  if (answerButton) {
    answerQuestion(Number(answerButton.dataset.answer));
    return;
  }
  const actionButton = event.target.closest("[data-action]");
  if (actionButton?.dataset.action === "exit") {
    showView("home");
    render();
  } else if (actionButton?.dataset.action === "retry" && state.currentQuiz) {
    startQuiz(state.currentQuiz.id);
  } else if (actionButton?.id === "next-question" || event.target.closest("#next-question")) {
    goToNextQuestion();
  }
});

elements.categoryFilter.addEventListener("change", renderQuizCards);
elements.leaderboardCategory.addEventListener("change", renderLeaderboard);
elements.profileButton.addEventListener("click", () => openNameDialog());
document.querySelector("#name-form").addEventListener("submit", savePlayerName);
document.querySelector("#close-dialog").addEventListener("click", () => {
  elements.dialog.close();
  state.pendingQuizId = null;
});
elements.dialog.addEventListener("click", (event) => {
  if (event.target === elements.dialog) {
    elements.dialog.close();
    state.pendingQuizId = null;
  }
});

populateCategoryFilters();
render();
