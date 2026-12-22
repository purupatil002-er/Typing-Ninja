const passages = [
    "Technology is changing the world every day. Students must learn new skills, explore creative ideas and develop solutions that can make life easier for everyone.",

    "Success comes from practice, patience and determination. Every small improvement brings us closer to our goals. Never stop learning and never stop trying.",

    "Computer science is not only about writing code. It is about solving problems, thinking logically and creating useful applications for the real world.",

    "Innovation begins with a simple idea. Great inventions are created when people observe problems, ask questions and work together to find better solutions.",

    "The future belongs to people who are willing to learn, adapt and experiment. Technology gives us powerful tools to build a smarter and better world.",

    "Programming teaches us how to think clearly and solve complex problems. A good programmer focuses not only on writing code but also on creating meaningful solutions."
];

const $ = id => document.getElementById(id);

const registration = $("registration");
const gameSection = $("gameSection");
const resultSection = $("resultSection");

const playerName = $("playerName");
const playerYear = $("playerYear");
const playerBranch = $("playerBranch");

const typingInput = $("typingInput");
const passageElement = $("passage");

const timerElement = $("timer");
const wpmElement = $("wpm");
const accuracyElement = $("accuracy");
const errorsElement = $("errors");

const progressFill = $("progressFill");
const progressText = $("progressText");
const characterCount = $("characterCount");

let passage = "";
let timeLeft = 60;
let timerInterval = null;
let startTime = null;
let gameActive = false;
let player = {};
let lastScore = null;

function getRandomPassage() {
    const index = Math.floor(Math.random() * passages.length);
    return passages[index];
}

function renderPassage() {
    passageElement.innerHTML = "";

    [...passage].forEach((character, index) => {
        const span = document.createElement("span");
        span.textContent = character;
        if (index === 0) span.classList.add("current");
        passageElement.appendChild(span);
    });
}

function startGame() {
    const name = playerName.value.trim();
    const year = playerYear.value;
    const branch = playerBranch.value;

    if (!name || !year || !branch) {
        $("formError").textContent =
            "Please enter your name, academic year and branch.";
        return;
    }

    clearInterval(timerInterval);

    player = { name, year, branch };
    passage = getRandomPassage();

    timeLeft = 60;
    startTime = null;
    gameActive = true;

    registration.classList.add("hidden");
    resultSection.classList.add("hidden");
    gameSection.classList.remove("hidden");

    $("displayName").textContent = name;
    $("timerBox").classList.remove("warning");
    $("gameStatus").textContent = "READY";

    typingInput.value = "";
    typingInput.disabled = false;

    timerElement.textContent = timeLeft;
    renderPassage();
    updateStats();

    $("restartBtn").textContent = "RESTART CHALLENGE ↻";

    typingInput.focus();
}

function startTimer() {
    if (startTime !== null) return;

    startTime = Date.now();
    $("gameStatus").textContent = "LIVE";

    timerInterval = setInterval(() => {
        timeLeft = Math.max(
            0,
            60 - Math.floor((Date.now() - startTime) / 1000)
        );

        timerElement.textContent = timeLeft;

        if (timeLeft <= 10) {
            $("timerBox").classList.add("warning");
        }

        updateStats();

        if (timeLeft <= 0) {
            finishGame();
        }
    }, 100);
}

function calculateStats() {
    const typed = typingInput.value;
    let correct = 0;
    let errors = 0;

    for (let i = 0; i < typed.length; i++) {
        if (typed[i] === passage[i]) {
            correct++;
        } else {
            errors++;
        }
    }

    const elapsed = startTime
        ? Math.max(1, (Date.now() - startTime) / 60000)
        : 1 / 60;

    const wpm = Math.round((correct / 5) / elapsed);

    const accuracy = typed.length
        ? Math.round((correct / typed.length) * 100)
        : 100;

    return {
        typed: typed.length,
        correct,
        errors,
        wpm,
        accuracy
    };
}

function updateStats() {
    const stats = calculateStats();

    wpmElement.textContent = stats.wpm;
    accuracyElement.textContent = stats.accuracy + "%";
    errorsElement.textContent = stats.errors;

    characterCount.textContent =
        stats.typed + " characters typed";

    const progress = Math.min(
        100,
        Math.round((stats.typed / passage.length) * 100)
    );

    progressFill.style.width = progress + "%";
    progressText.textContent = progress + "%";

    const spans = passageElement.querySelectorAll("span");

    spans.forEach((span, index) => {
        span.classList.remove("correct", "incorrect", "current");

        if (index < stats.typed) {
            if (typingInput.value[index] === passage[index]) {
                span.classList.add("correct");
            } else {
                span.classList.add("incorrect");
            }
        }

        if (index === stats.typed) {
            span.classList.add("current");
        }
    });

    const current = passageElement.querySelector(".current");

    if (current) {
        current.scrollIntoView({
            block: "nearest",
            behavior: "smooth"
        });
    }
}

function finishGame() {
    if (!gameActive) return;

    gameActive = false;
    clearInterval(timerInterval);

    typingInput.disabled = true;

    $("gameStatus").textContent = "COMPLETED";

    const stats = calculateStats();

    lastScore = {
        name: player.name,
        year: player.year,
        branch: player.branch,
        wpm: stats.wpm,
        accuracy: stats.accuracy,
        errors: stats.errors,
        characters: stats.typed,
        date: new Date().toISOString()
    };

    showResults(lastScore);
}

function showResults(score) {
    gameSection.classList.add("hidden");
    resultSection.classList.remove("hidden");

    $("resultName").textContent =
        "Congratulations, " + score.name + "!";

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

function resetGame() {
    clearInterval(timerInterval);
    gameActive = false;
    startTime = null;

    gameSection.classList.add("hidden");
    resultSection.classList.add("hidden");
    registration.classList.remove("hidden");

    $("formError").textContent = "";
    playerName.focus();
}

$("startBtn").addEventListener("click", startGame);

typingInput.addEventListener("input", () => {
    if (!gameActive) return;

    if (startTime === null && typingInput.value.length > 0) {
        startTimer();
    }

    if (typingInput.value.length > passage.length) {
        typingInput.value = typingInput.value.slice(0, passage.length);
    }

    updateStats();

    if (typingInput.value.length === passage.length) {
        finishGame();
    }
});

typingInput.addEventListener("paste", event => {
    event.preventDefault();
});

$("restartBtn").addEventListener("click", () => {
    startGame();
});

$("againBtn").addEventListener("click", resetGame);

playerName.addEventListener("keydown", event => {
    if (event.key === "Enter") startGame();
});