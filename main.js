// Эта функция будет вызвана только тогда, когда весь HTML-документ
// будет построен, но до загрузки картинок. Это быстро и надежно.
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM готов. Запускаем приложение...");

    // Дополнительная проверка, чтобы убедиться, что Firebase готов
    if (window.db) {
        console.log("Подключение к Firebase (db) найдено. Вызываем startCourse().");
        Telegram.WebApp.ready();
        startCourse();
    } else {
        // Если по какой-то причине Firebase еще не готов, ждем полной загрузки страницы
        console.warn("Подключение к Firebase (db) еще не готово. Ждем полной загрузки окна...");
        window.addEventListener('load', () => {
            console.log("Окно полностью загружено. Повторная попытка вызова startCourse().");
            if (window.db) {
                Telegram.WebApp.ready();
                startCourse();
            } else {
                console.error("КРИТИЧЕСКАЯ ОШИБКА: Подключение к Firebase так и не появилось.");
                document.getElementById('app').innerText = 'Критическая ошибка: не удалось подключиться к базе данных.';
            }
        });
    }
});


function startCourse() {
    console.log("startCourse() запущена.");

    if (!Telegram.WebApp.initDataUnsafe || !Telegram.WebApp.initDataUnsafe.user || !Telegram.WebApp.initDataUnsafe.user.id) {
        console.log("Запущено в браузере. Рисуем тестовое меню.");
        drawCourseMenu(2); // Показываем 2 открытых модуля для теста
        return;
    }

    const userId = Telegram.WebApp.initDataUnsafe.user.id.toString();
    console.log("Получен userId из Telegram:", userId);

    const userDocRef = window.db.collection("users").doc(userId);

    userDocRef.get().then((doc) => {
        let unlockedModule = 0;
        if (doc.exists && typeof doc.data().unlocked_module !== 'undefined') {
            unlockedModule = doc.data().unlocked_module;
        } else {
            userDocRef.set({ unlocked_module: 0 });
        }
        console.log("Получен прогресс из Firestore: unlocked_module =", unlockedModule);
        drawCourseMenu(unlockedModule);
    }).catch((error) => {
        console.error("Ошибка при чтении из Firestore:", error);
        document.getElementById('app').innerText = 'Ошибка загрузки прогресса: ' + error.message;
    });
}

function drawCourseMenu(unlockedModule) {
    const menuContainer = document.getElementById('menu-container');
    if (!menuContainer) {
        console.error("ОШИБКА: Элемент #menu-container не найден!");
        return;
    }
    console.log("Начинаем рисовать меню с", unlockedModule, "открытыми модулями.");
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