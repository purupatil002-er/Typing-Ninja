const db = require("./_db");

module.exports = async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
        const read = async key => {
            const flat = await db(["HGETALL", key]);
            const out = {};
            for (let i = 0; i < flat.length; i += 2) out[flat[i]] = JSON.parse(flat[i + 1]);
            return out;
        };
        const [live, done] = await Promise.all([read("live"), read("done")]);
        // drop students whose page stopped sending, and let final scores replace live ones
        for (const id in live) if (Date.now() - live[id].at > 15000) delete live[id];
        const rows = Object.values({ ...live, ...done }).sort((a, b) =>
            b.wpm - a.wpm || b.accuracy - a.accuracy || a.errors - b.errors);
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
