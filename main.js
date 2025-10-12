// --- ПРАВИЛЬНЫЙ ЗАПУСК НАШЕГО ПРИЛОЖЕНИЯ ---
// Эта функция будет вызвана, когда вся страница полностью загрузится
window.addEventListener('load', () => {
    try {
        console.log("Страница загружена, запускаем приложение..."); // ШПИОН 1
        Telegram.WebApp.ready();
        startCourse();
    } catch (error) {
        // Эта ловушка поймает ошибку, если сам Telegram Web App не загрузился
        document.body.innerHTML = '<h1>Критическая ошибка инициализации:</h1><p>' + error.message + '</p>';
    }
});

// --- ГЛАВНАЯ ЛОГИКА ЗАПУСКА КУРСА ---
function startCourse() {
    console.log("startCourse запущена"); // ШПИОН 2

    // Проверяем, что мы в Telegram
    if (!Telegram.WebApp.initDataUnsafe || !Telegram.WebApp.initDataUnsafe.user || !Telegram.WebApp.initDataUnsafe.user.id) {
        console.log("Запущено в браузере или нет данных пользователя."); // ШПИОН 3
        document.getElementById('app').innerHTML = '<h1>Тестовый режим (браузер)</h1>';
        drawCourseMenu(2); // Показываем 2 открытых модуля для теста
        return;
    }

    const userId = Telegram.WebApp.initDataUnsafe.user.id.toString();
    console.log("Получен userId:", userId); // ШПИОН 4

    // Убедимся, что window.db существует
    if (!window.db) {
        console.error("ОШИБКА: Подключение к Firebase (window.db) не найдено!");
        document.getElementById('app').innerText = 'Ошибка: Не удалось подключиться к базе данных.';
        return;
    }

    const userDocRef = window.db.collection("users").doc(userId);

    userDocRef.get().then((doc) => {
        console.log("Получен ответ от Firestore"); // ШПИОН 5
        let unlockedModule = 0;

        if (doc.exists && typeof doc.data().unlocked_module !== 'undefined') {
            unlockedModule = doc.data().unlocked_module;
            console.log("Документ найден. unlocked_module =", unlockedModule); // ШПИОН 6
        } else {
            console.log("Документ не найден или в нём нет нужного поля. Создаем новый с unlocked_module = 0"); // ШПИОН 7
            userDocRef.set({ unlocked_module: 0 });
        }

        console.log("Вызываем drawCourseMenu с unlocked_module =", unlockedModule); // ШПИОН 8
        drawCourseMenu(unlockedModule);

    }).catch((error) => {
        console.error("Ошибка при чтении из Firestore:", error);
        document.getElementById('app').innerText = 'Ошибка загрузки прогресса: ' + error.message;
    });
}

// --- ФУНКЦИЯ ОТРИСОВКИ МЕНЮ ---
function drawCourseMenu(unlockedModule) {
    const menuContainer = document.getElementById('menu-container');
    if (!menuContainer) {
        console.error("ОШИБКА: Элемент #menu-container не найден на странице!");
        return;
    }
    console.log("Начинаем рисовать", unlockedModule, "открытых модулей.");
    menuContainer.innerHTML = ''; // Очищаем старое меню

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

// --- ОСТАЛЬНЫЕ ФУНКЦИИ (без изменений) ---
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