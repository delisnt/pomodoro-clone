const timers = { POMODORO: 1500, "SHORT-BREAK": 300, "LONG-BREAK": 900 };
let pomodoroMode = "POMODORO"; // STUDY / SHORT-BREAK / LONG-BREAK
let time = timers["POMODORO"];
let startingTime = time;
let sessions = { studySession: 0, shortBreaks: 0, longBreaks: 0 };
let statusMessages = {
  POMODORO: "Time to study",
  "SHORT-BREAK": "Let's take a short break",
  "LONG-BREAK": "Long break",
};

async function getData() {
  try {
    const response = await fetch("http://localhost:3000");
    const jsonDATA = await response.json();
    console.log(jsonDATA);
  } catch (error) {
    console.error("Errore durante il recupero dei dati:", error);
  }
}

async function postData(msg) {
  try {
    const response = await fetch("http://localhost:3000/post/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messaggio: msg }),
    });

    const jsonDATA = await response.json();
    console.log("Risposta dal server:", jsonDATA);
  } catch (error) {
    console.error("Errore durante l'invio dei dati:", error);
  }
}

getData();

const modal = document.querySelector("#modal");
const shadowModal = modal.attachShadow({ mode: "closed" });

shadowModal.innerHTML = `
  <style>
    ul { 
      list-style: none !important; 
      padding: 0; 
      margin: 0; 
      display: flex;
      gap: 2rem;
      justify-content: center;
    }
    
    label {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      color: #AAAAAA;
    }
    input {
      width: 50px;
      background-color: #EFEFEF;
      border: none
    }
    button {
      background-color: white;
    }
  </style>
    <form>
      <ul class="settings-list">
    <li>
      <label>
      Pomodoro
        <input type="number" name="pomodoro" value="${timers.POMODORO / 60}">
      </label>
    </li>
    <li>
      <label>
        Short Break
        <input type="number" name="short-break" value="${
          timers["SHORT-BREAK"] / 60
        }">
      </label>
    </li>
    <li>
      <label>
        Long Break
        <input type="number" name="long-break" value="${
          timers["LONG-BREAK"] / 60
        }">
      </label>
    </li>
    <button id="default-btn">Ripristina</button>
    </ul>
  </form>
`;
const timerDisplay = document.getElementById("timer-display");
const mainBg = document.querySelector("main");
const pomodoroModeBtn = document.querySelector("#pomodoro-btn");
const shortBreakButton = document.querySelector("#short-break-btn");
const longBreakButton = document.querySelector(
  "#long-break-btn                                                                                                       ",
);
const sessionCounter = document.querySelector("#session-counter");
const statusMessage = document.querySelector("#status-message");
const startStopBtn = document.querySelector("#start-btn");
const skipBtn = document.querySelector("#skip-btn");
const settingsBtn = document.querySelector("#settings");
const inputPomo = shadowModal.querySelector('input[name="pomodoro"]');
const inputShort = shadowModal.querySelector('input[name="short-break"]');
const inputLong = shadowModal.querySelector('input[name="long-break"]');
const timer = document.querySelector("#timer");

let timerId = null;

const defaultTimersBtn = shadowModal.querySelector("#default-btn");

const settingsList = shadowModal.querySelector(".settings-list");

settingsList.addEventListener("input", (e) => {
  const name = e.target.name;
  const newValue = parseInt(e.target.value);
  const timerKey = name.toUpperCase();

  if (newValue > 0) {
    timers[timerKey] = newValue * 60;

    if (pomodoroMode === timerKey) {
      time = timers[timerKey];
      startingTime = time;
      timer.innerHTML = `<span id="timer-display"><b>${formatTime(time)}</b></span>`;
    }
  }
});

defaultTimersBtn.addEventListener("click", function setDefaultTimers(e) {
  e.preventDefault();
  timers.POMODORO = 1500;
  timers["SHORT-BREAK"] = 300;
  timers["LONG-BREAK"] = 900;

  inputPomo.value = 25;
  inputShort.value = 5;
  inputLong.value = 15;
  timer.innerHTML = `<span id="timer-display"><b>${formatTime(timers[pomodoroMode])}</b></span>`;
});

function addSession() {
  const modeKey = {
    POMODORO: "studySession",
    "SHORT-BREAK": "shortBreaks",
    "LONG-BREAK": "longBreaks",
  };

  const key = modeKey[pomodoroMode];
  sessions[key]++;
  sessionCounter.innerHTML = `#${sessions[key]}`;
}

settingsBtn.addEventListener("click", function settingsBtn() {
  modal.classList.toggle("hidden");
});

function completeSession() {
  stopTimer();
  startStopBtn.innerHTML = "START";
  startingTime = time;
  addSession(pomodoroMode);
}

function updateMode(mode) {
  stopTimer();
  document
    .querySelectorAll(".btn-mode")
    .forEach((btn) => btn.classList.remove("active"));
  time = timers[mode];
  startingTime = timers[mode];
  document.querySelector(`[data-mode="${mode}"]`).classList.add("active");
  timer.innerHTML = `<span><b>${formatTime(time)}</b></span>`;
  statusMessage.innerHTML = statusMessages[mode];
  mainBg.dataset.pomodoro = mode;
}

document.querySelectorAll(".btn-mode").forEach((button) => {
  button.addEventListener("click", () => {
    pomodoroMode = button.dataset.mode;
    updateMode(pomodoroMode);
  });
});

skipBtn.addEventListener("click", function skipTimer() {
  stopTimer();
  startStopBtn.innerHTML = "START";
  addSession();

  let nextMode;
  if (pomodoroMode === "POMODORO") {
    nextMode = "SHORT-BREAK";
  } else {
    nextMode = "POMODORO";
  }
  updateMode(nextMode);
  pomodoroMode = nextMode;
});

startStopBtn.addEventListener("click", function handleStartBtn() {
  if (timerId) {
    stopTimer();
    return;
  }
  startStopBtn.innerHTML = "PAUSE";
  startStopBtn.classList.add("start-btn-clicked");

  if (!startingTime || startingTime <= 0) startingTime = time;
  timerId = setInterval(() => {
    startingTime -= 1;
    let formattedTime = formatTime(startingTime);
    timer.innerHTML = `<span><b>${formattedTime}</b></span>`;

    if (startingTime <= 0) {
      completeSession();
      updateMode("SHORT-BREAK");
    }
  }, 1000);
});

function stopTimer() {
  startStopBtn.innerHTML = "START";
  startStopBtn.classList.remove("start-btn-clicked");
  clearInterval(timerId);
  timerId = null;
}

function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return String(min).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
}
