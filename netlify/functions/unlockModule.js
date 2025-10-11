const admin = require("firebase-admin");

// ▼▼▼ НАЧАЛО СЕКЦИИ С КЛЮЧАМИ ▼▼▼
// Ваши ключи уже вставлены сюда
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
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