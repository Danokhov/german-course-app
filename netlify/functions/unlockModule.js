const admin = require("firebase-admin");

// ▼▼▼ ВАША СЕКЦИЯ С КЛЮЧАМИ ОСТАЁТСЯ БЕЗ ИЗМЕНЕНИЙ ▼▼▼
const serviceAccount = {
  // ... здесь ваши ключи, не трогайте их ...
};
// ▲▲▲ КОНЕЦ СЕКЦИИ С КЛЮЧАМИ ▲▲▲

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}
const db = admin.firestore();

// Основная логика функции
exports.handler = async function(event) {
  try {
    // ▼▼▼ ИЗМЕНЕНИЕ ЗДЕСЬ ▼▼▼
    // Получаем данные не из "тела", а из параметров URL
    const userId = event.queryStringParameters.userId;
    const moduleToUnlock = event.queryStringParameters.moduleToUnlock;
    // ▲▲▲ КОНЕЦ ИЗМЕНЕНИЯ ▲▲▲

    if (!userId || !moduleToUnlock) {
      return { statusCode: 400, body: "Ошибка: userId или moduleToUnlock не переданы в URL." };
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