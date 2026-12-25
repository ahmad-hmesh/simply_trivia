// =====================================================
//  DAILY QUIZ - script.js  (one file for ALL pages)
//  1. Text for each language
//  2. Small helper functions
//  3. Language switching
//  4. Loading the questions
//  5. Showing the questions
//  6. Checking answers and submitting
//  7. Showing the result and the review
//  8. PWA: service worker, manifest, daily reminder
// =====================================================


// ---------- 1. TEXT FOR EACH LANGUAGE ----------
// Both languages must have EXACTLY the same keys.
const text = {
  en: {
    hello: "Hello User!",
    welcome: "Welcome to the quiz!",
    start: "Start Quiz",
    chooseLang: "Choose Language",
    chooseDifficulty: "Choose Difficulty",
    chooseDifficultySubText: "Please select a difficulty level for the quiz:",
    easy: "Easy",
    medium: "Medium/Hard",
    submit: "Submit",
    question: "Question",
    answerAll: "Please answer all the questions first.",
    loadError: "Could not load the questions. Make sure you are running a local server.",
    resultTitle: "Your Quiz Results",
    yourScore: "You got {score} out of {total}",
    msgGreat: "Excellent!",
    msgGood: "Good job!",
    msgTry: "Keep practicing, try again tomorrow!",
    noResult: "No result found yet. Take a quiz first!",
    backHome: "Back to Home",
    reviewTitle: "Review Your Answers",
    yourAnswer: "Your answer",
    correctAnswer: "Correct answer",
    explanation: "Explanation",
    comeBackTomorrow: "Come back tomorrow for the next round!",
    statRounds: "Rounds played: {n}",
    statStreak: "Day streak: {n}",
    statBest: "Best streak: {n}",
    enableReminders: "Enable daily reminder",
    remindersOn: "Daily reminder is on",
    remindersBlocked: "Notifications are blocked in your browser settings",
    remindersUnsupported: "Notifications are not supported here. Try installing the app first."
  },
  ar: {
    hello: "مرحبًا بالمستخدم!",
    welcome: "مرحبًا بك في الاختبار!",
    start: "ابدأ الاختبار",
    chooseLang: "اختر اللغة",
    chooseDifficulty: "اختر الصعوبة",
    chooseDifficultySubText: "يرجى اختيار مستوى الصعوبة للاختبار:",
    easy: "سهل",
    medium: "متوسط/صعب",
    submit: "إرسال",
    question: "السؤال",
    answerAll: "يرجى الإجابة عن جميع الأسئلة أولًا.",
    loadError: "تعذر تحميل الأسئلة. تأكد من تشغيل خادم محلي.",
    resultTitle: "نتيجة الاختبار",
    yourScore: "حصلت على {score} من {total}",
    msgGreat: "ممتاز!",
    msgGood: "عمل جيد!",
    msgTry: "واصل التدرب وحاول مرة أخرى غدًا!",
    noResult: "لا توجد نتيجة بعد. قم بإجراء اختبار أولًا!",
    backHome: "العودة إلى الصفحة الرئيسية",
    reviewTitle: "مراجعة إجاباتك",
    yourAnswer: "إجابتك",
    correctAnswer: "الإجابة الصحيحة",
    explanation: "الشرح",
    comeBackTomorrow: "عد غدًا للجولة التالية!",
    statRounds: "عدد الجولات: {n}",
    statStreak: "أيام متتالية: {n}",
    statBest: "أفضل سلسلة: {n}",
    enableReminders: "فعّل التذكير اليومي",
    remindersOn: "التذكير اليومي مفعّل",
    remindersBlocked: "الإشعارات محظورة في إعدادات المتصفح",
    remindersUnsupported: "الإشعارات غير مدعومة هنا. جرّب تثبيت التطبيق أولًا."
  }
};


// ---------- 2. SMALL HELPER FUNCTIONS ----------

// Selected language (English if nothing is saved)
function getLang() {
  return localStorage.getItem("lang") || "en";
}

// Text in the current language (falls back to English)
function t(key) {
  const lang = getLang();
  return (text[lang] && text[lang][key]) || text.en[key] || key;
}

// Today's date like "2026-12-01"
function todayKey() {
  return new Date().toLocaleDateString("en-CA");
}

// Yesterday's date in the same format as todayKey()
function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toLocaleDateString("en-CA");
}

// Rounds and streak, saved in localStorage under "stats"
function loadStats() {
  const saved = JSON.parse(localStorage.getItem("stats") || "null");
  return saved || { rounds: 0, streak: 0, bestStreak: 0, lastPlayed: null };
}

// Called when a quiz is submitted. Only the FIRST quiz of each day counts,
// so retaking the quiz does not add rounds or streak twice.
function updateStats() {
  const stats = loadStats();
  const today = todayKey();
  if (stats.lastPlayed === today) return stats;

  stats.streak = stats.lastPlayed === getYesterdayKey() ? stats.streak + 1 : 1;
  stats.rounds += 1;
  stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
  stats.lastPlayed = today;

  localStorage.setItem("stats", JSON.stringify(stats));
  return stats;
}

// Shuffle a COPY of an array (Fisher-Yates)
function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Small helper to create an element with a class and text
function el(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}


// ---------- 3. LANGUAGE SWITCHING ----------

function applyLanguage(lang) {
  document.querySelectorAll("[data-text]").forEach(element => {
    const key = element.dataset.text;
    element.textContent = (text[lang] && text[lang][key]) || text.en[key] || key;
  });

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  localStorage.setItem("lang", lang);
}

applyLanguage(getLang());

// The language dropdown only exists on the greeting page
const langSelect = document.getElementById("lang-select");
if (langSelect) {
  langSelect.value = getLang();
  langSelect.addEventListener("change", () => applyLanguage(langSelect.value));
}


// ---------- 4. LOADING THE QUESTIONS ----------

// Picks up to `count` questions from `pool`, at most one per category.
// `usedCategories` = categories that are already taken (optional).
function pickByCategory(pool, count, usedCategories = []) {
  const used = [...usedCategories];
  const result = [];

  for (const q of shuffle(pool)) {
    if (!used.includes(q.category)) {
      result.push(q);
      used.push(q.category);
    }
    if (result.length === count) break;
  }

  return result;
}

// Chooses `count` questions that are not in `history`, one per category.
// Every question is shown once before any question repeats.
// Returns the picked questions and the updated history.
function pickNoRepeat(all, history, count) {
  // forget IDs that no longer exist in the JSON
  history = history.filter(id => all.some(q => q.id === id));

  // questions not shown yet in this round
  const fresh = all.filter(q => !history.includes(q.id));
  let picked = pickByCategory(fresh, count);

  if (picked.length < count) {
    // round finished: fill the quiz from the other questions
    const pickedIds = picked.map(q => q.id);
    const rest = all.filter(q => !pickedIds.includes(q.id));
    const fill = pickByCategory(rest, count - picked.length, picked.map(q => q.category));
    picked = [...picked, ...fill];

    // last resort: fewer categories than questions, allow a repeated category
    if (picked.length < count) {
      const ids = picked.map(q => q.id);
      const extra = shuffle(all.filter(q => !ids.includes(q.id)))
        .slice(0, count - picked.length);
      picked = [...picked, ...extra];
    }

    // the new round starts with today's questions marked as used
    history = picked.map(q => q.id);
  } else {
    history = [...history, ...picked.map(q => q.id)];
  }

  return { picked, history };
}

// The first time today it picks questions and saves their IDs.
// A refresh reuses the saved IDs. Tomorrow, new ones are picked.
async function getQuestions(level, count) {
  try {
    const response = await fetch("../../questions.json");
    if (!response.ok) throw new Error("Could not load questions.json");
    const data = await response.json();
    const all = data[level];

    const todayKeyName = `quiz-${level}`;
    const saved = JSON.parse(localStorage.getItem(todayKeyName) || "null");

    if (saved && saved.date === todayKey()) {
      const restored = saved.ids
        .map(id => all.find(q => q.id === id))
        .filter(Boolean);
      if (restored.length === count) return restored;
    }

    const historyKey = `history-${level}`;
    const oldHistory = JSON.parse(localStorage.getItem(historyKey) || "[]");
    const result = pickNoRepeat(all, oldHistory, count);

    localStorage.setItem(historyKey, JSON.stringify(result.history));
    localStorage.setItem(todayKeyName, JSON.stringify({
      date: todayKey(),
      ids: result.picked.map(q => q.id)
    }));

    return result.picked;

  } catch (error) {
    console.error(error);
    return [];
  }
}


// ---------- 5. SHOWING THE QUESTIONS ----------

function renderQuestions(questions, lang) {
  const form = document.getElementById("quizForm");
  form.innerHTML = "";

  questions.forEach((q, qIndex) => {
    const card = el("div", "card question-card");
    card.appendChild(el("h3", "", `${t("question")} ${qIndex + 1}`));
    card.appendChild(el("p", "question-text", q.question[lang] || q.question.en));

    const options = q.options[lang] || q.options.en;
    options.forEach((optionText, optIndex) => {
      const label = el("label", "option");

      const input = document.createElement("input");
      input.type = "radio";
      input.name = `q${qIndex}`;   // same name = one choice per question
      input.value = optIndex;      // compared with q.answer later

      label.append(input, el("span", "", optionText));
      card.appendChild(label);
    });

    form.appendChild(card);
  });
}


// ---------- 6. CHECKING ANSWERS AND SUBMITTING ----------

let currentQuestions = [];   // the questions shown on this page

function submitQuiz() {
  if (currentQuestions.length === 0) return;

  let score = 0;
  const answers = [];   // one entry per question: { id, selected }

  for (let i = 0; i < currentQuestions.length; i++) {
    const q = currentQuestions[i];
    const input = document.querySelector(`input[name="q${i}"]:checked`);

    if (input === null) {
      alert(t("answerAll"));
      return;
    }

    const selected = Number(input.value);
    if (selected === q.answer) score++;
    answers.push({ id: q.id, selected: selected });
  }

  // stop double-submitting
  const submitBtn = document.getElementById("submitBtn");
  if (submitBtn) submitBtn.disabled = true;

  updateStats();
  localStorage.setItem("quizResult", JSON.stringify({
    score: score,
    total: currentQuestions.length,
    level: document.body.dataset.level,
    date: todayKey(),
    answers: answers
  }));
  window.location.href = "resultPage/quizresult.html";
}

// Only runs on the quiz pages (easy / medium)
const quizForm = document.getElementById("quizForm");
if (quizForm) {
  const level = document.body.dataset.level;   // "easy" or "hard"
  const count = level === "easy" ? 3 : 6;

  getQuestions(level, count).then(questions => {
    if (questions.length === 0) {
      quizForm.textContent = t("loadError");
      return;
    }
    currentQuestions = questions;
    renderQuestions(questions, getLang());
  });

  const submitBtn = document.getElementById("submitBtn");
  if (submitBtn) submitBtn.addEventListener("click", submitQuiz);
}


// ---------- 7. SHOWING THE RESULT AND THE REVIEW ----------

// One review card: the question, all options marked, and the
// explanation (only if the question has one in questions.json).
function buildReviewCard(q, selected, number, lang) {
  const card = el("div", "card question-card");
  card.appendChild(el("h3", "", `${t("question")} ${number}`));
  card.appendChild(el("p", "question-text", q.question[lang] || q.question.en));

  const options = q.options[lang] || q.options.en;
  options.forEach((optionText, i) => {
    const isCorrect = i === q.answer;
    const isWrongPick = i === selected && !isCorrect;

    const row = el("div", "review-option");
    if (isCorrect) row.classList.add("correct");
    if (isWrongPick) row.classList.add("wrong");

    row.appendChild(el("span", "", optionText));
    if (isCorrect) row.appendChild(el("span", "badge", t("correctAnswer")));
    if (isWrongPick) row.appendChild(el("span", "badge", t("yourAnswer")));
    card.appendChild(row);
  });

  const explanation = q.explanation && (q.explanation[lang] || q.explanation.en);
  if (explanation) {
    const box = el("p", "explanation");
    box.append(el("strong", "", `${t("explanation")}: `), explanation);
    card.appendChild(box);
  }

  return card;
}

async function renderReview(saved) {
  try {
    const response = await fetch("../../../questions.json");
    if (!response.ok) throw new Error("Could not load questions.json");
    const data = await response.json();
    const all = data[saved.level] || [];
    const lang = getLang();

    const review = el("section", "review");
    review.appendChild(el("h2", "", t("reviewTitle")));

    saved.answers.forEach((answer, index) => {
      const q = all.find(item => item.id === answer.id);
      if (q) review.appendChild(buildReviewCard(q, answer.selected, index + 1, lang));
    });

    resultBox.after(review);   // right below the score card

  } catch (error) {
    console.error(error);
  }
}

// Only runs on the result page (it needs <div id="result">)
const resultBox = document.getElementById("result");
if (resultBox) {
  const saved = JSON.parse(localStorage.getItem("quizResult") || "null");

  if (saved === null) {
    resultBox.appendChild(el("p", "", t("noResult")));
  } else {
    const scoreText = t("yourScore")
      .replace("{score}", saved.score)
      .replace("{total}", saved.total);
    resultBox.appendChild(el("p", "score", scoreText));

    const ratio = saved.score / saved.total;
    const message = ratio === 1 ? t("msgGreat")
                  : ratio >= 0.5 ? t("msgGood")
                  : t("msgTry");
    resultBox.appendChild(el("p", "", message));

    const stats = loadStats();
    resultBox.appendChild(el("p", "stats", t("statRounds").replace("{n}", stats.rounds)));
    resultBox.appendChild(el("p", "stats", t("statStreak").replace("{n}", stats.streak)));
    resultBox.appendChild(el("p", "stats", t("statBest").replace("{n}", stats.bestStreak)));
    resultBox.appendChild(el("p", "come-back", t("comeBackTomorrow")));

    // old results saved before this update have no answers: skip the review
    if (Array.isArray(saved.answers)) renderReview(saved);
  }

  const homeBtn = el("button", "", t("backHome"));
  homeBtn.type = "button";
  homeBtn.addEventListener("click", () => {
    window.location.href = "../../../greeting.html";
  });
  resultBox.appendChild(homeBtn);
}


// ---------- 8. PWA: SERVICE WORKER, MANIFEST, DAILY REMINDER ----------

// Where this script lives = the project root. Used to find sw.js and
// manifest.json from any page, however deep the page is.
const SCRIPT_URL = document.currentScript.src;
function rootUrl(file) {
  return new URL(file, SCRIPT_URL).href;
}

// Paste your VAPID PUBLIC key here (see send-push.js). Empty = no push yet.
const VAPID_PUBLIC_KEY = "BEHPycih8NuFHzSKiQEBmsSOOoN1Og36fQw-5Uk_jRgbj_uzM3l_mOD3ozWtxRX0Ju34B1uNpdiDr6adJ1cnGpU";

// Make the app installable: manifest, theme color and iOS icon
(function addPwaTags() {
  const manifest = document.createElement("link");
  manifest.rel = "manifest";
  manifest.href = rootUrl("manifest.json");

  const appleIcon = document.createElement("link");
  appleIcon.rel = "apple-touch-icon";
  appleIcon.href = rootUrl("icons/icon-192.png");

  const theme = document.createElement("meta");
  theme.name = "theme-color";
  theme.content = "#222831";

  document.head.append(manifest, appleIcon, theme);
})();

// The service worker: offline support + receiving push notifications
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register(rootUrl("sw.js")).catch(console.error);
}

// Converts the VAPID key to the format the browser needs
function urlBase64ToUint8Array(base64) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, char => char.charCodeAt(0));
}

// Subscribes this device to push. The subscription is the "address"
// the server uses to send notifications to this device.
async function subscribeToPush() {
  if (!VAPID_PUBLIC_KEY) {
    console.warn("No VAPID_PUBLIC_KEY yet: push subscription skipped.");
    return;
  }
  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });
  }
  // TODO (backend): send this to your server and store it
  console.log("PUSH SUBSCRIPTION:", JSON.stringify(subscription));
}

// The "Enable daily reminder" button (greeting page only)
const notifyBtn = document.getElementById("notifyBtn");
if (notifyBtn) {
  const setState = (key, disabled) => {
    notifyBtn.dataset.text = key;          // keeps it translated on language change
    notifyBtn.textContent = t(key);
    notifyBtn.disabled = disabled;
  };

  const supported = "Notification" in window &&
                    "serviceWorker" in navigator &&
                    "PushManager" in window;

  if (!supported) {
    setState("remindersUnsupported", true);
  } else if (Notification.permission === "granted") {
    setState("remindersOn", true);
    subscribeToPush().catch(console.error);
  } else if (Notification.permission === "denied") {
    setState("remindersBlocked", true);
  } else {
    notifyBtn.addEventListener("click", async () => {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        setState("remindersOn", true);
        subscribeToPush().catch(console.error);
      } else if (permission === "denied") {
        setState("remindersBlocked", true);
      }
    });
  }
}
