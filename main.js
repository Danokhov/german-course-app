// --- ЗАПУСК НАШЕГО ПРИЛОЖЕНИЯ С "ЛОВУШКОЙ ДЛЯ ОШИБОК" ---
try {
    // Ждем, пока API Telegram Mini App будет полностью готово к работе
    Telegram.WebApp.ready();

    // --- ГЛАВНАЯ ЛОГИКА ЗАПУСКА КУРСА ---
    function startCourse() {
        if (!Telegram.WebApp.initDataUnsafe || !Telegram.WebApp.initDataUnsafe.user) {
            console.log("Запущено не в Telegram, показываем пустую заглушку");
            document.getElementById('app').innerHTML = '<h1>Тестовый режим (браузер)</h1>';
            drawCourseMenu(2); // Показываем 2 открытых модуля для теста в браузере
            return;
        }

        const userId = Telegram.WebApp.initDataUnsafe.user.id.toString();
        const userDocRef = db.collection("users").doc(userId);

        userDocRef.get().then((doc) => {
            let unlockedModule = 0; // По умолчанию всё заблокировано

            if (doc.exists && doc.data().unlocked_module) {
                unlockedModule = doc.data().unlocked_module;
            } else {
                userDocRef.set({ unlocked_module: 0 });
            }

            drawCourseMenu(unlockedModule);

        }).catch((error) => {
            // Если ошибка в Firestore, выводим её на экран
            document.getElementById('app').innerText = 'Ошибка Firestore: ' + error.message;
        });
    }

    // ... (остальные функции остаются без изменений) ...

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

    function openModule(moduleNumber) {
        const appContainer = document.getElementById('app');
        appContainer.innerHTML = `<h1>Упражнения: Модуль ${moduleNumber}</h1>`;

        const completeButton = document.createElement('button');
        completeButton.innerText = 'Я всё сделал, завершить модуль!';
        completeButton.onclick = () => completeModule(moduleNumber);

        appContainer.appendChild(completeButton);
    }

    function completeModule(completedModuleNumber) {
        alert(`Отлично! Упражнения для Модуля ${completedModuleNumber} пройдены. Возвращайтесь в чат-бот за новыми уроками!`);
        Telegram.WebApp.close();
    }

    // Вызываем главную функцию
    startCourse();

} catch (error) {
    // ▼▼▼ ЭТО И ЕСТЬ НАША "ЛОВУШКА" ▼▼▼
    // Если что-то сломалось, мы не покажем белый экран,
    // а выведем текст ошибки прямо на страницу.
    document.body.innerHTML = '<div style="font-family: monospace; padding: 20px;">' +
                              '<h1>Произошла ошибка:</h1>' +
                              '<p><strong>Сообщение:</strong> ' + error.message + '</p>' +
                              '<p><strong>Стек:</strong> ' + (error.stack || 'Нет стека') + '</p>' +
                              '</div>';
}