const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();
const ADMIN_CODE = defineSecret("ADMIN_CODE");

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://rikcat012359.github.io",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store, max-age=0"
};

exports.getPublicConfig = onRequest({ cors: ["https://rikcat012359.github.io"] }, async (req, res) => {
  res.set(corsHeaders);
  if (req.method === "OPTIONS") return res.status(204).send("");
  if (req.method !== "GET") return res.status(405).json({ error: "Método não permitido." });

  try {
    const snap = await db.doc("publicConfig/firebase").get();
    const apiKey = snap.exists && snap.get("apiKey");
    if (typeof apiKey === "string" && apiKey.startsWith("AIza")) {
      return res.status(200).json({ apiKey });
    }
    return res.status(200).json({ apiKey: "AIzaSyA14M0LLw3ZVOYPXZQ3ZyAV5GDt3tJbM9Y" });
  } catch (error) {
    console.error("getPublicConfig:", error);
    return res.status(500).json({ error: "Não foi possível carregar a configuração." });
  }
});

exports.updatePublicConfig = onRequest({ cors: ["https://rikcat012359.github.io"], secrets: [ADMIN_CODE] }, async (req, res) => {
  res.set(corsHeaders);
  if (req.method === "OPTIONS") return res.status(204).send("");
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido." });

  const { code, apiKey } = req.body || {};
  if (typeof code !== "string" || code !== ADMIN_CODE.value()) {
    return res.status(403).json({ error: "Código administrativo incorreto." });
  }
  if (typeof apiKey !== "string" || !/^AIza[\\w-]{30,}$/.test(apiKey)) {
    return res.status(400).json({ error: "A chave Firebase informada não tem o formato esperado." });
  }

  try {
    await db.doc("publicConfig/firebase").set({
      apiKey,
      updatedAt: FieldValue.serverTimestamp()
    });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("updatePublicConfig:", error);
    return res.status(500).json({ error: "Não foi possível salvar a configuração." });
  }
});
