// Firebase Realtime Database
const { initializeApp, getApps, cert } = require("firebase-admin/app");
const { getDatabase } = require("firebase-admin/database");

function database() {
    const key = process.env.FIREBASE_SERVICE_ACCOUNT;
    const url = process.env.FIREBASE_DATABASE_URL;
    if (!key || !url) {
        throw new Error("Missing: " + (key ? "" : "FIREBASE_SERVICE_ACCOUNT ") + (url ? "" : "FIREBASE_DATABASE_URL"));
    }
    if (!getApps().length) {
        initializeApp({ credential: cert(JSON.parse(key)), databaseURL: url });
    }
    return getDatabase();
}

module.exports = async ([command, table, id, value]) => {
    if (command === "HSET") {
        const safeId = id.replace(/[.#$\/\[\]]/g, "");
        await database().ref(table + "/" + safeId).set(value);
        return 1;
    }
    const snapshot = await database().ref(table).get();
    return Object.entries(snapshot.val() || {}).flat();
};
