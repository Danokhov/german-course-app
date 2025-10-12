const admin = require("firebase-admin");

exports.handler = async function(event) {
  console.log("--- ФУНКЦИЯ ЗАПУЩЕНА ---"); // ШПИОН 1

  try {
    // ▼▼▼ СОБИРАЕМ КЛЮЧИ ИЗ БЕЗОПАСНЫХ ПЕРЕМЕННЫХ NETLIFY ▼▼▼
    const serviceAccount = {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    };
    console.log("Ключи собраны. Project ID:", serviceAccount.projectId); // ШПИОН 2

    // Инициализируем подключение к Firebase
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
      console.log("Firebase успешно инициализирован."); // ШПИОН 3
    }
    const db = admin.firestore();

    // Получаем данные из URL
    const userId = event.queryStringParameters.userId;
    const moduleToUnlock = event.queryStringParameters.moduleToUnlock;
    console.log("Получены параметры: userId =", userId, ", moduleToUnlock =", moduleToUnlock); // ШПИОН 4

    if (!userId || !moduleToUnlock) {
      console.error("Ошибка: userId или moduleToUnlock не переданы.");
      return { statusCode: 400, body: "Ошибка: userId или moduleToUnlock не переданы." };
    }

    // Записываем в базу
    await db.collection("users").doc(String(userId)).set({
        unlocked_module: Number(moduleToUnlock)
    }, { merge: true });
    console.log("Данные успешно записаны в Firestore!"); // ШПИОН 5

    return { statusCode: 200, body: "Прогресс успешно обновлен!" };

  } catch (error) {
    // Если что-то сломалось, теперь мы это увидим
    console.error("!!! КРИТИЧЕСКАЯ ОШИБКА:", error); // ШПИОН 6
    return {
      statusCode: 500,
      body: "Внутренняя ошибка сервера: " + error.message
    };
  }
};