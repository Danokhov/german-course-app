// --- ГЛАВНАЯ ЛОГИКА ЗАПУСКА КУРСА ---
function startCourse() {
    try {
        // Мы находимся внутри try...catch, чтобы ловить ошибки Telegram
        if (!Telegram.WebApp.initDataUnsafe || !Telegram.WebApp.initDataUnsafe.user) {
            console.log("Запущено не в Telegram, показываем заглушку");
            document.getElementById('app').innerHTML = '<h1>Тестовый режим (браузер)</h1>';
            drawCourseMenu(2); // Показываем 2 открытых модуля для теста
            return;
        }

        const userId = Telegram.WebApp.initDataUnsafe.user.id.toString();
        // Используем window.db, так как db определена в index.html
        const userDocRef = window.db.collection("users").doc(userId);

        userDocRef.get().then((doc) => {
            let unlockedModule = 0;

            if (doc.exists && doc.data().unlocked_module) {
                unlockedModule = doc.data().unlocked_module;
            } else {
                userDocRef.set({ unlocked_module: 0 });
            }

            drawCourseMenu(unlockedModule);

        }).catch((error) => {
            document.getElementById('app').innerText = 'Ошибка Firestore: ' + error.message;
        });
    } catch (error) {
        document.body.innerHTML = '<h1>Ошибка в startCourse:</h1><p>' + error.message + '</p>';
    }
}

// ... (функции drawCourseMenu, openModule, completeModule остаются без изменений) ...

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

// --- ПРАВИЛЬНЫЙ ЗАПУСК НАШЕГО ПРИЛОЖЕНИЯ ---
// Этот код ждет, пока вся страница (включая скрипты Firebase в index.html)
// будет полностью загружена, и только потом вызывает startCourse().
window.addEventListener('load', () => {
    Telegram.WebApp.ready();
    startCourse();
});