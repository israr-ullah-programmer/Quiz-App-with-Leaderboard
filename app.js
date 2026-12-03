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

const state = {
  user: null,
  csrfToken: "",
  personalStats: { totalPoints: 0, bestScore: 0, quizzesPlayed: 0 },
  accountRequestId: 0,
  authMode: "signup",
  scores: [],
  currentQuiz: null,
  questionIndex: 0,
  selectedAnswer: null,
  correctCount: 0,
  points: 0,
  isSubmitting: false,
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
  authForm: document.querySelector("#auth-form"),
  authName: document.querySelector("#auth-name"),
  authEmail: document.querySelector("#auth-email"),
  authPassword: document.querySelector("#auth-password"),
  authConsent: document.querySelector("#email-consent"),
  authNameField: document.querySelector("#auth-name-field"),
  authConsentField: document.querySelector("#email-consent-field"),
  authTitle: document.querySelector("#name-dialog-title"),
  authEyebrow: document.querySelector("#auth-eyebrow"),
  authDescription: document.querySelector("#auth-description"),
  authSubmit: document.querySelector("#auth-submit"),
  authModeToggle: document.querySelector("#auth-mode-toggle"),
  passwordHint: document.querySelector("#password-hint"),
  passwordToggle: document.querySelector("#password-toggle"),
  nameError: document.querySelector("#name-error"),
  quizGrid: document.querySelector("#quiz-grid"),
  categoryFilter: document.querySelector("#category-filter"),
  leaderboardCategory: document.querySelector("#leaderboard-category"),
  leaderboardRows: document.querySelector("#leaderboard-rows"),
  leaderboardEmpty: document.querySelector("#leaderboard-empty"),
  previewLeaderboard: document.querySelector("#preview-leaderboard"),
  headerPoints: document.querySelector("#header-points"),
  profileButton: document.querySelector("#profile-button"),
  signoutButton: document.querySelector("#signout-button"),
  bestScore: document.querySelector("#best-score"),
  attemptCount: document.querySelector("#attempt-count"),
  toast: document.querySelector("#toast")
};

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

async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body) headers.set("Content-Type", "application/json");
  if (options.method && options.method !== "GET" && state.csrfToken) {
    headers.set("X-CSRF-Token", state.csrfToken);
  }
  const requestOptions = { ...options, headers };
  if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
    requestOptions.signal = AbortSignal.timeout(10000);
  }
  const response = await fetch(path, requestOptions);
  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    throw new Error(`The quiz server returned an invalid response (${response.status}).`, { cause: error });
  }
  if (!response.ok) {
    const error = new Error(payload.error || `The quiz server returned ${response.status}.`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

async function loadAccount() {
  const requestId = ++state.accountRequestId;
  try {
    const account = await apiRequest("/api/me");
    if (requestId !== state.accountRequestId) return;
    state.user = account.user;
    state.personalStats = account.stats;
    state.csrfToken = account.csrfToken;
    render();
  } catch (error) {
    if (requestId !== state.accountRequestId) return;
    if (error.status === 401) {
      state.user = null;
      state.csrfToken = "";
      state.personalStats = { totalPoints: 0, bestScore: 0, quizzesPlayed: 0 };
      render();
      return;
    }
    console.error("Could not load the signed-in account.", error);
    showToast("Account details unavailable. Please refresh.");
  }
}

async function loadScores() {
  try {
    const scores = await apiRequest("/api/scores");
    if (!Array.isArray(scores)) throw new TypeError("The quiz server returned an invalid score list.");
    const serverIds = new Set(scores.map((entry) => entry.id));
    const justSaved = state.scores.filter((entry) => !serverIds.has(entry.id));
    state.scores = [...scores, ...justSaved];
    render();
  } catch (error) {
    console.error("Could not load scores from the quiz server.", error);
    showToast("Leaderboard unavailable. Start the server and refresh.");
  }
}

function updateProfile() {
  const playerName = state.user ? state.user.name : "";
  elements.profileButton.textContent = playerName ? playerName.trim().charAt(0).toUpperCase() : "?";
  elements.profileButton.setAttribute("aria-label", state.user ? `Signed in as ${playerName}` : "Sign in or create an account");
  elements.signoutButton.hidden = !state.user;
  elements.headerPoints.textContent = String(state.personalStats.totalPoints);
  elements.bestScore.textContent = String(state.personalStats.bestScore);
  elements.attemptCount.textContent = state.personalStats.quizzesPlayed
    ? `${state.personalStats.quizzesPlayed} ${state.personalStats.quizzesPlayed === 1 ? "quiz played" : "quizzes played"}`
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
  if (state.isSubmitting) {
    showToast("Your score is still being saved.");
    return;
  }
  if (!state.user) {
    openAuthDialog(quizId);
    return;
  }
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
    document.querySelector("#next-question").disabled = true;
    void finishQuiz();
  }
}

async function finishQuiz() {
  if (state.isSubmitting) return;
  state.isSubmitting = true;
  stopTimer();
  let savedAttempt = null;
  try {
    const response = await apiRequest("/api/scores", {
      method: "POST",
      body: JSON.stringify({
        categoryId: state.currentQuiz.id,
        score: state.points,
        correct: state.correctCount,
        total: state.currentQuiz.questions.length
      })
    });
    if (!response || !Number.isInteger(response.id) || !Number.isInteger(response.rank)) {
      throw new TypeError("The quiz server did not return a saved score.");
    }
    savedAttempt = response;
    state.scores.unshift(savedAttempt);
    state.personalStats.totalPoints += savedAttempt.score;
    state.personalStats.bestScore = Math.max(state.personalStats.bestScore, savedAttempt.score);
    state.personalStats.quizzesPlayed += 1;
    if (!savedAttempt.emailSent) {
      showToast("Score saved, but the result email could not be sent.");
    }
  } catch (error) {
    console.error("Could not save the quiz score.", error);
    showToast("Score not saved. Check the server and try again.");
  } finally {
    state.isSubmitting = false;
  }
  render();
  const rank = savedAttempt ? `#${savedAttempt.rank}` : "—";
  elements.result.innerHTML = `
    <div class="result-icon" aria-hidden="true">${state.correctCount === state.currentQuiz.questions.length ? "✦" : "✓"}</div>
    <p class="eyebrow">QUIZ COMPLETE · ${state.currentQuiz.title.toUpperCase()}</p>
    <h1 id="result-title">${state.correctCount === state.currentQuiz.questions.length ? "Perfectly done!" : "Nice work, " + escapeHTML(state.user.name) + "!"}</h1>
    <p class="result-subtitle">Every question is a chance to learn something new.</p>
    <p class="result-subtitle">${savedAttempt?.emailSent ? "Your result was emailed to the app owner." : savedAttempt ? "Your score is on the leaderboard; the email notification could not be sent." : "Your score could not be saved to the leaderboard."}</p>
    <div class="result-score-card" aria-label="Your results">
      <div class="result-stat"><strong>${state.points.toLocaleString()}</strong><span>POINTS EARNED</span></div>
      <div class="result-stat"><strong>${state.correctCount}/${state.currentQuiz.questions.length}</strong><span>CORRECT ANSWERS</span></div>
      <div class="result-stat"><strong>${rank}</strong><span>${savedAttempt ? "YOUR RANK" : "NOT SAVED"}</span></div>
    </div>
    <div class="result-actions">
      <button class="button button-primary" type="button" data-action="retry">Play again <span aria-hidden="true">↻</span></button>
      <button class="button button-secondary" type="button" data-view="leaderboard">View leaderboard <span aria-hidden="true">→</span></button>
      <button class="button button-secondary" type="button" data-view="home">Back to quizzes</button>
    </div>
  `;
  showView("result");
}

function setAuthMode(mode) {
  state.authMode = mode;
  const isSignup = mode === "signup";
  elements.authTitle.textContent = isSignup ? "Create your account" : "Welcome back";
  elements.authEyebrow.textContent = isSignup ? "JOIN THE COMMUNITY" : "GOOD TO SEE YOU";
  elements.authDescription.textContent = isSignup
    ? "Save your scores and join the leaderboard from any browser."
    : "Sign in to continue to your quizzes and scores.";
  elements.authNameField.hidden = !isSignup;
  elements.authName.required = isSignup;
  elements.authConsentField.hidden = !isSignup;
  elements.authConsent.required = isSignup;
  elements.authPassword.minLength = isSignup ? 12 : 0;
  elements.authPassword.autocomplete = isSignup ? "new-password" : "current-password";
  elements.authPassword.type = "password";
  elements.passwordToggle.textContent = "Show";
  elements.passwordToggle.setAttribute("aria-label", "Show password");
  elements.passwordToggle.setAttribute("aria-pressed", "false");
  elements.passwordHint.hidden = !isSignup;
  elements.authSubmit.textContent = isSignup ? "Create account" : "Sign in";
  elements.authModeToggle.textContent = isSignup
    ? "Already have an account? Sign in"
    : "New to Quizly? Create an account";
  elements.nameError.textContent = "";
  elements.authName.setAttribute("aria-invalid", "false");
  elements.authEmail.setAttribute("aria-invalid", "false");
  elements.authPassword.setAttribute("aria-invalid", "false");
}

function openAuthDialog(quizId = null, mode = "signup") {
  state.pendingQuizId = quizId;
  setAuthMode(mode);
  elements.authPassword.value = "";
  elements.dialog.showModal();
  (mode === "signup" ? elements.authName : elements.authEmail).focus();
}

async function submitAuth(event) {
  event.preventDefault();
  if (!elements.authForm.reportValidity()) return;
  const isSignup = state.authMode === "signup";
  const payload = {
    email: elements.authEmail.value.trim(),
    password: elements.authPassword.value
  };
  if (isSignup) {
    payload.name = elements.authName.value.trim();
    payload.emailConsent = elements.authConsent.checked;
  }
  elements.authSubmit.disabled = true;
  elements.authSubmit.textContent = isSignup ? "Creating account…" : "Signing in…";
  elements.nameError.textContent = "";
  try {
    const result = await apiRequest(isSignup ? "/api/auth/signup" : "/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    state.accountRequestId += 1;
    state.user = result.user;
    state.personalStats = result.stats;
    state.csrfToken = result.csrfToken;
    elements.authPassword.value = "";
    elements.dialog.close();
    render();
    const quizId = state.pendingQuizId;
    state.pendingQuizId = null;
    if (quizId) startQuiz(quizId);
  } catch (error) {
    elements.nameError.textContent = error.message || "Sign in failed. Please try again.";
  } finally {
    elements.authSubmit.disabled = false;
    elements.authSubmit.textContent = state.authMode === "signup" ? "Create account" : "Sign in";
  }
}

async function signOut() {
  elements.signoutButton.disabled = true;
  try {
    await apiRequest("/api/auth/logout", { method: "POST", body: "{}" });
    state.accountRequestId += 1;
    state.user = null;
    state.csrfToken = "";
    state.personalStats = { totalPoints: 0, bestScore: 0, quizzesPlayed: 0 };
    state.pendingQuizId = null;
    showView("home");
    render();
    showToast("You have signed out.");
  } catch (error) {
    console.error("Could not sign out.", error);
    showToast(error.message || "Could not sign out. Please try again.");
  } finally {
    elements.signoutButton.disabled = false;
  }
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
    if (!state.user) openAuthDialog(quizButton.dataset.quiz);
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
elements.profileButton.addEventListener("click", () => {
  if (!state.user) openAuthDialog();
  else showToast(`Signed in as ${state.user.email}`);
});
elements.signoutButton.addEventListener("click", () => void signOut());
elements.authForm.addEventListener("submit", (event) => void submitAuth(event));
elements.authModeToggle.addEventListener("click", () => {
  setAuthMode(state.authMode === "signup" ? "login" : "signup");
});
elements.passwordToggle.addEventListener("click", () => {
  const reveal = elements.authPassword.type === "password";
  elements.authPassword.type = reveal ? "text" : "password";
  elements.passwordToggle.textContent = reveal ? "Hide" : "Show";
  elements.passwordToggle.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
  elements.passwordToggle.setAttribute("aria-pressed", String(reveal));
});
document.querySelector("#close-dialog").addEventListener("click", () => {
  elements.dialog.close();
  state.pendingQuizId = null;
  elements.authPassword.value = "";
});
elements.dialog.addEventListener("click", (event) => {
  if (event.target === elements.dialog) {
    elements.dialog.close();
    state.pendingQuizId = null;
    elements.authPassword.value = "";
  }
});

populateCategoryFilters();
setAuthMode("signup");
render();
void loadScores();
void loadAccount();
