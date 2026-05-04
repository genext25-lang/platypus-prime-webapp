// ========== ИНИЦИАЛИЗАЦИЯ ИГРЫ ==========

document.addEventListener('DOMContentLoaded', async () => {

    console.log('🦸‍♂️ Platypus Prime: Инициализация...');

    

    // Получаем параметры из URL

    const urlParams = new URLSearchParams(window.location.search);

    const userId = urlParams.get('user_id') || '12345'; // Для теста

    

    // Инициализируем состояние

    GameState.init(userId);

    

    // Скрываем экран загрузки

    setTimeout(() => {

        document.getElementById('loading-screen').classList.add('hidden');

        document.getElementById('game-screen').classList.remove('hidden');

        

        // Загружаем данные игрока

        GameState.loadPlayerData();

        

        console.log('✅ Игра готова!');

    }, 2000);

    

    // Обработка свайпов для навигации

    let touchStartX = 0;

    let touchStartY = 0;

    

    document.addEventListener('touchstart', (e) => {

        touchStartX = e.touches[0].clientX;

        touchStartY = e.touches[0].clientY;

    });

    

    document.addEventListener('touchend', (e) => {

        const touchEndX = e.changedTouches[0].clientX;

        const touchEndY = e.changedTouches[0].clientY;

        

        const deltaX = touchEndX - touchStartX;

        const deltaY = touchEndY - touchStartY;

        

        // Только если свайп был горизонтальным

        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {

            const screens = ['hero-screen', 'missions-screen', 'evolution-screen', 'boss-screen'];

            const currentIndex = screens.indexOf(GameState.currentScreen);

            

            if (deltaX > 0 && currentIndex > 0) {

                // Свайп вправо - предыдущий экран

                showScreen(screens[currentIndex - 1]);

            } else if (deltaX < 0 && currentIndex < screens.length - 1) {

                // Свайп влево - следующий экран

                showScreen(screens[currentIndex + 1]);

            }

        }

    });

});



// ========== СЛУЖЕБНЫЕ ФУНКЦИИ ==========



// Обработка ошибок

window.addEventListener('error', (event) => {

    console.error('Глобальная ошибка:', event.error);

    GameState.showNotification('Произошла ошибка. Попробуйте перезапустить игру.', 'error');

});



// Обработка неотловленных промисов

window.addEventListener('unhandledrejection', (event) => {

    console.error('Необработанная ошибка промиса:', event.reason);

    GameState.showNotification('Ошибка соединения с сервером.', 'error');

});



// Экспорт для тестирования

if (typeof module !== 'undefined' && module.exports) {

    module.exports = { GameState, GAME_CONFIG, API };

}