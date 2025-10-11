const admin = require("firebase-admin");

// ▼▼▼ ВАЖНО: Убедитесь, что вы вставили сюда свои ключи ▼▼▼
// из JSON-файла, который вы скачали из Firebase
const serviceAccount = {
  "type": "service_account",
  "project_id": "mnemo-deu",
  "private_key_id": "...",    // <-- Скопируйте из файла
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n", // <-- Скопируйте из файла
  "client_email": "firebase-adminsdk-...@mnemo-deu.iam.gserviceaccount.com", // <-- Скопируйте из файла
  "client_id": "...",         // <-- Скопируйте из файла
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "..." // <-- Скопируйте из файла
};
// ▲▲▲ КОНЕЦ СЕКЦИИ С КЛЮЧАМИ ▲▲▲

// Инициализируем подключение к Firebase
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}
const db = admin.firestore();

// Основная логика функции для Netlify
exports.handler = async function(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const body = JSON.parse(event.body);
    const userId = body.userId;
    const moduleToUnlock = body.moduleToUnlock;

    if (!userId || !moduleToUnlock) {
      return { statusCode: 400, body: "Ошибка: userId или moduleToUnlock не переданы." };
    }

    await db.collection("users").doc(String(userId)).set({
        unlocked_module: Number(moduleToUnlock)
    }, { merge: true });

    return { statusCode: 200, body: "Прогресс успешно обновлен!" };

  } catch (error) {
    console.error("Ошибка:", error);
    return { statusCode: 500, body: "Внутренняя ошибка сервера." };
  }
};