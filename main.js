// --- ШАГ 1: ВСТАВЬТЕ СЮДА ВАШИ КЛЮЧИ ---
// Замените этот объект на тот, что вы скопировали из Firebase
const firebaseConfig = {
   apiKey: "AIzaSyCn_rxnVtptaoy_vsYK94Bd_5ZSHlNQDAw",
  authDomain: "starke-verben.firebaseapp.com",
  projectId: "starke-verben",
  storageBucket: "starke-verben.firebasestorage.app",
  messagingSenderId: "1040211231541",
  appId: "1:1040211231541:web:852b4cc17514c52064827c"
};

// --- ШАГ 2: ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ ---
// Этот код не меняем
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// --- ШАГ 3: ОСНОВНАЯ ЛОГИКА ПРИЛОЖЕНИЯ ---
// Этот код мы уже разбирали, он управляет прогрессом

Telegram.WebApp.ready();

function startCourse() {
    if (!Telegram.WebApp.initDataUnsafe || !Telegram.WebApp.initDataUnsafe.user) {
        console.log("Запущено не в Telegram");
        // Для теста в браузере рисуем меню с доступом к 1 модулю
        drawCourseMenu(1); 
        return;
    }

    const userId = Telegram.WebApp.initDataUnsafe.user.id.toString();
    const userDocRef = db.collection("users").doc(userId);

    userDocRef.get().then((doc) => {
        let unlockedModule = 1;
        if (doc.exists) {
            unlockedModule = doc.data().unlocked_module;
        } else {
            userDocRef.set({ unlocked_module: 1 });
        }
        drawCourseMenu(unlockedModule);
    }).catch((error) => {
        console.error("Ошибка Firestore: ", error);
        document.getElementById('app').innerText = 'Ошибка загрузки прогресса.';
    });
}

function drawCourseMenu(unlockedModule) {
    const menuContainer = document.getElementById('menu-container');
    if (!menuContainer) return;
    menuContainer.innerHTML = '';

    for (let i = 1; i <= 11; i++) {
        const button = document.createElement('button');
        button.innerText = `Модуль ${i}`;

        if (i <= unlockedModule) {
            button.disabled = false;
            // ✅ НОВАЯ СТРОКА: Добавляем обработчик клика
            button.onclick = () => openModule(i); 
        } else {
            button.disabled = true;
            button.innerText += " 🔒";
        }
        menuContainer.appendChild(button);
    }
}

// Запускаем основную логику
startCourse();

// --- ЛОГИКА УПРАЖНЕНИЙ И ПРОГРЕССА ---

/**
 * Открывает экран с упражнениями для выбранного модуля.
 * @param {number} moduleNumber - Номер модуля для открытия.
 */
function openModule(moduleNumber) {
    console.log(`Открываем модуль номер ${moduleNumber}`);
    
    // Прячем главное меню
    const menuContainer = document.getElementById('menu-container');
    menuContainer.style.display = 'none';
    
    // Меняем заголовок
    document.querySelector('h1').innerText = `Упражнения: Модуль ${moduleNumber}`;
    
    // TODO: Здесь будет логика отображения ваших упражнений
    // А пока для теста создадим кнопку "Завершить модуль"
    
    const appContainer = document.getElementById('app');
    const completeButton = document.createElement('button');
    completeButton.innerText = 'Я всё сделал, завершить модуль!';
    completeButton.onclick = () => completeModule(moduleNumber);
    
    appContainer.appendChild(completeButton);
}


/**
 * Сохраняет прогресс пользователя после завершения модуля.
 * @param {number} completedModuleNumber - Номер модуля, который был пройден.
 */
/**
 * Сообщает пользователю о завершении модуля и просит вернуться в бота.
 * @param {number} completedModuleNumber - Номер модуля, который был пройден.
 */
function completeModule(completedModuleNumber) {
    // Просто показываем сообщение
    alert(`Отлично! Упражнения для Модуля ${completedModuleNumber} пройдены. Возвращайтесь в чат-бот за новыми уроками!`);

    // Закрываем Mini App, чтобы пользователь вернулся в чат
    Telegram.WebApp.close();
}

    const userId = Telegram.WebApp.initDataUnsafe.user.id.toString();
    const newUnlockedModule = completedModuleNumber + 1; // Открываем следующий модуль

    // Обновляем данные в Firestore
    db.collection("users").doc(userId).set({
        unlocked_module: newUnlockedModule
    }).then(() => {
        alert(`Поздравляем! Модуль ${completedModuleNumber} пройден. Вам открыт доступ к следующему!`);
        // Перезагружаем страницу, чтобы показать обновленное меню
        window.location.reload();
    }).catch((error) => {
        console.error("Ошибка сохранения прогресса: ", error);
        alert("Произошла ошибка при сохранении вашего прогресса.");
    });
}