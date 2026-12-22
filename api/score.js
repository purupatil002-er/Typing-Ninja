// Runs on Vercel's server. Students' browsers never receive this file.
const PASSAGE = `In today's fast-moving digital world, technology has become an essential part of our everyday lives. From online banking to artificial intelligence, almost everything depends on computers, networks, and software applications. A programmer must not only write code but also understand logic, solve problems, and think creatively. Imagine a situation where a computer system suddenly displays the message "ERROR 404: PAGE NOT FOUND!" during an important presentation. Would you panic, or would you calmly investigate the problem?

A successful developer knows that even a tiny mistake can create a major issue. For example, changing x = 10 to x == 10 may completely change the meaning of a program. Similarly, a missing semicolon, incorrect bracket, or misplaced quotation mark can stop an application from working correctly. In programming, attention to detail is just as important as knowledge.

During a coding competition, participants may face unexpected challenges. One team might solve 15 questions in 20 minutes, while another team may solve only 10 questions but achieve 100% accuracy. Which team deserves to win? The answer depends on the competition rules, but accuracy, consistency, and smart decision-making should never be ignored.

Let's consider a simple example: a shopping application displays the following bill - Product A: Rs. 249.50, Product B: Rs. 399.00, and Product C: Rs. 150.75. The total amount should be Rs. 799.25. However, due to a calculation error, the application shows Rs. 7,992.50! A small decimal-point mistake has created a huge difference. This is why every developer must test their applications before releasing them to the public.

Cybersecurity is another important part of the digital world. Never share your password, OTP, or personal information with unknown people. A strong password should contain uppercase letters, lowercase letters, numbers, and special characters such as @, #, $, and !. For example, Tech@2027#Ninja is more complex than password123.

Finally, remember these five rules: stay focused, read instructions carefully, avoid unnecessary mistakes, manage your time wisely, and never give up when a problem seems difficult. Whether you are a beginner or an experienced programmer, every challenge is an opportunity to improve your skills. Technology changes every day, but the importance of discipline, patience, and accuracy remains the same. Your speed makes you competitive, but your accuracy makes you a winner!`;

// Line breaks, extra spaces, curly quotes, dashes and the rupee sign are not penalised
const clean = text => text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u20B9\s*/g, "Rs. ")
    .replace(/\s+/g, " ")
    .trim();

// Fewest character mistakes (wrong, missing or extra) against the start of the passage
function countErrors(typed, target) {
    let prev = Array.from({ length: target.length + 1 }, (_, j) => j);
    for (let i = 1; i <= typed.length; i++) {
        const row = [i];
        for (let j = 1; j <= target.length; j++) {
            row[j] = Math.min(
                prev[j - 1] + (typed[i - 1] === target[j - 1] ? 0 : 1),
                prev[j] + 1,
                row[j - 1] + 1
            );
        }
        prev = row;
    }
    return Math.min(...prev);
}

const db = require("./_db");

module.exports = async (req, res) => {
    const { typed, seconds, id, name, year, branch, done } = req.body || {};
    if (req.method !== "POST" || typeof typed !== "string" || typed.length > 4000 || typeof id !== "string") {
        return res.status(400).json({ error: "Invalid request" });
    }
    const text = clean(typed);
    const errors = countErrors(text, clean(PASSAGE));
    const correct = Math.max(0, text.length - errors);
    const minutes = Math.min(300, Math.max(5, Number(seconds) || 300)) / 60;
    const score = {
        wpm: Math.round(correct / 5 / minutes),
        accuracy: text.length ? Math.round(correct / (correct + errors) * 100) : 0,
        errors,
        characters: text.length
    };
    const text40 = value => String(value || "").slice(0, 40);
    try {
        const key = done ? "done" : "live";
        await db(["HSET", key, id.slice(0, 50), JSON.stringify({
            name: text40(name), year: text40(year), branch: text40(branch),
            ...score, done: !!done, at: Date.now()
        })]);
        score.saved = true;
    } catch (error) {
        score.saved = false;
    }
    res.status(200).json(score);
};
