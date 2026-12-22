const passages = [
    `In today's fast-moving digital world, technology has become an essential part of our everyday lives. From online banking to artificial intelligence, almost everything depends on computers, networks, and software applications. A programmer must not only write code but also understand logic, solve problems, and think creatively. Imagine a situation where a computer system suddenly displays the message "ERROR 404: PAGE NOT FOUND!" during an important presentation. Would you panic, or would you calmly investigate the problem?

A successful developer knows that even a tiny mistake can create a major issue. For example, changing x = 10 to x == 10 may completely change the meaning of a program. Similarly, a missing semicolon, incorrect bracket, or misplaced quotation mark can stop an application from working correctly. In programming, attention to detail is just as important as knowledge.

During a coding competition, participants may face unexpected challenges. One team might solve 15 questions in 20 minutes, while another team may solve only 10 questions but achieve 100% accuracy. Which team deserves to win? The answer depends on the competition rules, but accuracy, consistency, and smart decision-making should never be ignored.

Let's consider a simple example: a shopping application displays the following bill - Product A: Rs. 249.50, Product B: Rs. 399.00, and Product C: Rs. 150.75. The total amount should be Rs. 799.25. However, due to a calculation error, the application shows Rs. 7,992.50! A small decimal-point mistake has created a huge difference. This is why every developer must test their applications before releasing them to the public.

Cybersecurity is another important part of the digital world. Never share your password, OTP, or personal information with unknown people. A strong password should contain uppercase letters, lowercase letters, numbers, and special characters such as @, #, $, and !. For example, Tech@2027#Ninja is more complex than password123.

Finally, remember these five rules: stay focused, read instructions carefully, avoid unnecessary mistakes, manage your time wisely, and never give up when a problem seems difficult. Whether you are a beginner or an experienced programmer, every challenge is an opportunity to improve your skills. Technology changes every day, but the importance of discipline, patience, and accuracy remains the same. Your speed makes you competitive, but your accuracy makes you a winner!`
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
        if (character === "\n") span.classList.add("newline");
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
    $("formError").textContent = "";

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
    passageElement.scrollTop = 0;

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

// Phone keyboards insert curly quotes; count them as straight quotes
function getTyped() {
    return typingInput.value.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
}

function calculateStats() {
    const typed = getTyped();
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
        ? Math.min(1, Math.max(5 / 60, (Date.now() - startTime) / 60000))
        : 1;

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
            if (getTyped()[index] === passage[index]) {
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
        // scroll only the passage box, never the whole page
        passageElement.scrollTop =
            current.offsetTop - passageElement.clientHeight / 3;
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
