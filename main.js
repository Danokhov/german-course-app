// Ждем, пока API Telegram Mini App будет полностью готово к работе
Telegram.WebApp.ready();

// --- ГЛАВНАЯ ЛОГИКА ЗАПУСКА КУРСА ---
function startCourse() {
    if (!Telegram.WebApp.initDataUnsafe || !Telegram.WebApp.initDataUnsafe.user) {
        console.log("Запущено не в Telegram, показываем пустую заглушку");
        drawCourseMenu(0); // Показываем все модули заблокированными
        return;
    }

    const userId = Telegram.WebApp.initDataUnsafe.user.id.toString();
    const userDocRef = db.collection("users").doc(userId);

    userDocRef.get().then((doc) => {
        let unlockedModule = 0; // По умолчанию всё заблокировано

        if (doc.exists && doc.data().unlocked_module) {
            // Если пользователь есть в базе, берем его реальный прогресс
            unlockedModule = doc.data().unlocked_module;
        } else {
            // Если пользователя нет, создаем ему запись с нулевым прогрессом
            userDocRef.set({ unlocked_module: 0 });
        }

        // Рисуем меню на основе актуальных данных
        drawCourseMenu(unlockedModule);

    }).catch((error) => {
        console.error("Ошибка Firestore: ", error);
        document.getElementById('app').innerText = 'Ошибка загрузки прогресса.';
    });
}

/**
 * Рисует меню модулей в контейнере #menu-container
 * @param {number} unlockedModule - Номер последнего доступного модуля.
 */
function drawCourseMenu(unlockedModule) {
    const menuContainer = document.getElementById('menu-container');
    if (!menuContainer) return;
    menuContainer.innerHTML = '';

    for (let i = 1; i <= 11; i++) {
        const button = document.createElement('button');
        button.innerText = `Модуль ${i}`;

        if (i <= unlockedModule) {
            button.disabled = false;
            button.onclick = () => openModule(i);
        } else {
            button.disabled = true;
            button.innerText += " 🔒";
        }
        menuContainer.appendChild(button);
    }
}

/**
 * Открывает экран с упражнениями для выбранного модуля.
 * @param {number} moduleNumber - Номер модуля для открытия.
 */
function openModule(moduleNumber) {
    const appContainer = document.getElementById('app');
    appContainer.innerHTML = `<h1>Упражнения: Модуль ${moduleNumber}</h1>`; // Очищаем и ставим заголовок

    // TODO: Здесь будет логика отображения ваших реальных упражнений

    const completeButton = document.createElement('button');
    completeButton.innerText = 'Я всё сделал, завершить модуль!';
    completeButton.onclick = () => completeModule(moduleNumber);

    appContainer.appendChild(completeButton);
}

/**
 * Сообщает пользователю о завершении модуля и просит вернуться в бота.
 * @param {number} completedModuleNumber - Номер модуля, который был пройден.
 */
function completeModule(completedModuleNumber) {
    alert(`Отлично! Упражнения для Модуля ${completedModuleNumber} пройдены. Возвращайтесь в чат-бот за новыми уроками!`);
    Telegram.WebApp.close();
}


// --- ЗАПУСК НАШЕГО ПРИЛОЖЕНИЯ ---
// Вызываем главную функцию, когда страница полностью загрузилась
// и Firebase готов к работе (переменная db определена)
if (window.db) {
    startCourse();
} else {
    // Если Firebase не успел загрузиться, ждем события window.onload
    window.onload = startCourse;
}