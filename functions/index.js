const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

exports.unlockModule = functions.region("europe-west1").https.onRequest(async (req, res) => {
    const userId = req.body.userId;
    const moduleToUnlock = req.body.moduleToUnlock;

    if (!userId || !moduleToUnlock) {
        console.error("Отсутствует userId или moduleToUnlock");
        res.status(400).send("Ошибка: Не переданы userId или moduleToUnlock.");
        return;
    }

    try {
        await db.collection("users").doc(String(userId)).set({
            unlocked_module: Number(moduleToUnlock)
        }, { merge: true });

        console.log(`Модуль ${moduleToUnlock} успешно открыт для пользователя ${userId}`);
        res.status(200).send("Прогресс успешно обновлен!");

    } catch (error) {
        console.error("Ошибка при записи в Firestore:", error);
        res.status(500).send("Внутренняя ошибка сервера.");
    }
});