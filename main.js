// --- ПРАВИЛЬНЫЙ ЗАПУСК НАШЕГО ПРИЛОЖЕНИЯ ---
window.addEventListener('load', () => {
    Telegram.WebApp.ready();
    startCourse();
});

// ▼▼▼ ВСТАВЬТЕ СЮДА ВАШИ ССЫЛКИ С TILDA ▼▼▼
const moduleLinks = {
    1: "https://mnemo-deutsch.de/modul1",
    2: "https://mnemo-deutsch.de/modul1",
    3: "...", // и так далее для всех 11 модулей
    // ...
    11: "..."
};
// ▲▲▲ КОНЕЦ СЕКЦИИ СО ССЫЛКАМИ ▲▲▲

// --- ГЛАВНАЯ ЛОГИКА ЗАПУСКА КУРСА ---
function startCourse() {
    if (!Telegram.WebApp.initDataUnsafe || !Telegram.WebApp.initDataUnsafe.user || !Telegram.WebApp.initDataUnsafe.user.id) {
        console.log("Запущено в браузере. Рисуем тестовое меню.");
        showMainMenu(2); // Показываем 2 открытых модуля для теста
        return;
    }

    const userId = Telegram.WebApp.initDataUnsafe.user.id.toString();

    if (!window.db) {
        document.getElementById('app').innerText = 'Ошибка: Не удалось подключиться к базе данных.';
        return;
    }

    const userDocRef = window.db.collection("users").doc(userId);

    userDocRef.get().then((doc) => {
        let unlockedModule = 0;
        if (doc.exists && typeof doc.data().unlocked_module !== 'undefined') {
            unlockedModule = doc.data().unlocked_module;
        } else {
            userDocRef.set({ unlocked_module: 0 });
        }
        showMainMenu(unlockedModule);
    }).catch((error) => {
        document.getElementById('app').innerText = 'Ошибка загрузки прогресса: ' + error.message;
    });
}

// --- ФУНКЦИЯ ОТРИСОВКИ ГЛАВНОГО МЕНЮ ---
function showMainMenu(unlockedModule) {
    const appContainer = document.getElementById('app');
    // Возвращаем исходную структуру HTML
    appContainer.innerHTML = `
        <h1>Модули курса</h1>
        <div id="menu-container"></div>
    `;

    const menuContainer = document.getElementById('menu-container');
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

// --- ОТКРЫТИЕ УПРАЖНЕНИЙ С TILDA ---
function openModule(moduleNumber) {
    const link = moduleLinks[moduleNumber];
    if (!link) {
        alert("Ссылка для этого модуля не найдена!");
        return;
    }

    const appContainer = document.getElementById('app');
    // Заменяем содержимое на iframe, который загружает страницу Tilda
    appContainer.innerHTML = `
        <button id="backButton">← Назад к модулям</button>
        <iframe src="${link}" style="width: 100%; height: 90vh; border: none;"></iframe>
    `;

    // Добавляем обработчик для кнопки "Назад"
    document.getElementById('backButton').onclick = () => {
        // Чтобы вернуться, просто перезапускаем приложение
        // Это самый простой способ вернуться в исходное состояние
        window.location.reload(); 
    };
}