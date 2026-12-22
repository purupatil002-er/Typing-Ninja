const DURATION = 300; // 5 minutes
const $ = id => document.getElementById(id);
const typingInput = $("typingInput");

let startTime = null;
let timerInterval = null;
let gameActive = false;
let seconds = 0;
let player = "";
let attemptId = "";
let liveInterval = null;

// Sends the typed text to be scored; done=false only updates the live board
function send(done, time) {
    return fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            typed: typingInput.value, seconds: time, done, id: attemptId,
            name: player, year: $("playerYear").value, branch: $("playerBranch").value
        })
    });
}

function showTime(left) {
    $("timer").textContent =
        Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
    $("timerBox").classList.toggle("warning", left <= 30);
}

function show(id) {
    ["registration", "gameSection", "resultSection"].forEach(section =>
        $(section).classList.toggle("hidden", section !== id));
}

function startGame() {
    player = $("playerName").value.trim();
    if (!player || !$("playerYear").value || !$("playerBranch").value) {
        $("formError").textContent = "Please enter your name, academic year and branch.";
        return;
    }
    $("formError").textContent = "";
    clearInterval(timerInterval);
    clearInterval(liveInterval);
    attemptId = Date.now() + "-" + Math.random().toString(36).slice(2);
    startTime = null;
    gameActive = true;
    typingInput.value = "";
    typingInput.disabled = false;
    $("submitBtn").disabled = false;
    $("submitBtn").textContent = "SUBMIT";
    $("displayName").textContent = player;
    $("gameStatus").textContent = "READY";
    $("characterCount").textContent = "0 characters typed";
    showTime(DURATION);
    show("gameSection");
    typingInput.focus();
}

function startTimer() {
    startTime = Date.now();
    $("gameStatus").textContent = "LIVE";
    liveInterval = setInterval(() => {
        send(false, (Date.now() - startTime) / 1000).catch(() => {});
    }, 3000);
    timerInterval = setInterval(() => {
        const left = Math.max(0, DURATION - Math.floor((Date.now() - startTime) / 1000));
        showTime(left);
        if (left === 0) finishGame();
    }, 200);
}

async function finishGame() {
    if (gameActive) {
        gameActive = false;
        clearInterval(timerInterval);
        clearInterval(liveInterval);
        seconds = startTime ? Math.min(DURATION, (Date.now() - startTime) / 1000) : DURATION;
        typingInput.disabled = true;
    }
    $("submitBtn").disabled = true;
    $("gameStatus").textContent = "CHECKING...";
    try {
        const response = await send(true, seconds);
        if (!response.ok) throw new Error("Score failed");
        const score = await response.json();
        if (!score.saved) throw new Error("Not saved");
        showResults(score);
    } catch (error) {
        // the typed text stays on screen so it can be sent again
        $("gameStatus").textContent = "NOT SENT - CHECK INTERNET";
        $("submitBtn").textContent = "TRY AGAIN";
        $("submitBtn").disabled = false;
    }
}

function showResults(score) {
    show("resultSection");
    $("resultName").textContent = "Congratulations, " + player + "!";
    $("finalWpm").textContent = score.wpm;
    $("finalAccuracy").textContent = score.accuracy + "%";
    $("finalErrors").textContent = score.errors;
    $("finalCharacters").textContent = score.characters;

    let performance = "KEEP PRACTICING!";

    if (score.wpm >= 60 && score.accuracy >= 95) {
        performance = "🏆 NINJA LEGEND!";
    } else if (score.wpm >= 40 && score.accuracy >= 90) {
        performance = "🔥 EXCELLENT PERFORMANCE!";
    } else if (score.wpm >= 25 && score.accuracy >= 85) {
        performance = "⚡ GREAT JOB!";
    } else if (score.wpm >= 15) {
        performance = "💪 GOOD EFFORT!";
    }

    $("performance").textContent = performance;
}

$("startBtn").addEventListener("click", startGame);
$("submitBtn").addEventListener("click", () => {
    if (typingInput.value.trim()) finishGame();
});
$("againBtn").addEventListener("click", () => {
    $("playerName").value = "";
    show("registration");
});
$("playerName").addEventListener("keydown", event => {
    if (event.key === "Enter") startGame();
});
typingInput.addEventListener("input", () => {
    if (!gameActive) return;
    if (startTime === null && typingInput.value) startTimer();
    $("characterCount").textContent = typingInput.value.length + " characters typed";
});
["paste", "drop"].forEach(type =>
    typingInput.addEventListener(type, event => event.preventDefault()));
