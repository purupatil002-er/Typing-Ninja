// Upstash Redis through its REST API (no packages needed)
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

module.exports = async command => {
       if (!key || !url) throw new Error("Missing: " + (key ? "" : "FIREBASE_SERVICE_ACCOUNT ") + (url ? "" : "FIREBASE_DATABASE_URL"));
    const response = await fetch(url, {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
        body: JSON.stringify(command)
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    return data.result;
};
