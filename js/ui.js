// ========== УПРАВЛЕНИЕ ИНТЕРФЕЙСОМ ==========



// Переключение экранов

function showScreen(screenId) {

    // Скрываем все экраны

    document.querySelectorAll('.game-section').forEach(section => {

        section.classList.add('hidden');

    });

    

    // Показываем нужный

    const screen = document.getElementById(screenId);

    if (screen) {

        screen.classList.remove('hidden');

        GameState.currentScreen = screenId;

        

        // Обновляем навигацию

        document.querySelectorAll('.nav-btn').forEach(btn => {

            btn.classList.remove('active');

        });

        

        // Находим соответствующую кнопку

        const navButtons = document.querySelectorAll('.nav-btn');

        navButtons.forEach(btn => {

            const targetScreen = btn.getAttribute('onclick')?.match(/'([^']+)'/)?.[1];

            if (targetScreen === screenId) {

                btn.classList.add('active');

            }

        });

        

        // Загружаем данные для экрана

        if (screenId === 'missions-screen') {

            loadDistricts();

        } else if (screenId === 'evolution-screen') {

            updateMutationsList();

        } else if (screenId === 'boss-screen') {

            loadBossInfo();

        }

    }

}



// Модальные окна

function showModal(title, message, showLoader = false) {

    const overlay = document.getElementById('modal-overlay');

    const content = document.getElementById('modal-content');

    

    content.innerHTML = `

        <h2>${title}</h2>

        <p>${message}</p>

        ${showLoader ? '<div class="loading-spinner"></div>' : ''}

        <button class="primary-btn" onclick="closeModal()">OK</button>

    `;

    

    overlay.classList.remove('hidden');

}



function closeModal() {

    document.getElementById('modal-overlay').classList.add('hidden');

}



// Покупка в магазине

async function buyItem(itemId, starsAmount) {

    if (GameState.playerData.stars_balance < starsAmount) {

        showModal('Недостаточно Stars!', 'Купите Stars через Telegram');

        return;

    }

    

    try {

        const result = await API.shop.purchase(itemId, starsAmount);

        

        if (result.success) {

            GameState.playerData.stars_balance -= starsAmount;

            GameState.updateUI();

            

            showModal('✅ Покупка успешна!', `Куплено: ${result.item}\nОсталось Stars: ${GameState.playerData.stars_balance}`);

        }

    } catch (error) {

        GameState.showNotification('Ошибка покупки', 'error');

    }

}



// ========== ОБРАБОТЧИКИ СОБЫТИЙ ==========



// Клик по герою

document.addEventListener('DOMContentLoaded', () => {

    const hero = document.getElementById('hero-character');

    

    hero.addEventListener('click', (e) => {

        e.preventDefault();

        collectDNA();

    });

    

    // Обработка touch событий для мобильных

    hero.addEventListener('touchstart', (e) => {

        e.preventDefault();

        collectDNA();

    });

    

    // Закрытие модального окна по клику вне его

    document.getElementById('modal-overlay').addEventListener('click', (e) => {

        if (e.target === e.currentTarget) {

            closeModal();

        }

    });

    

    // Интеграция с Telegram WebApp

    initTelegramWebApp();

});



// ========== ИНТЕГРАЦИЯ TELEGRAM ==========

function initTelegramWebApp() {

    if (window.Telegram?.WebApp) {

        const tg = window.Telegram.WebApp;

        

        // Разворачиваем на весь экран

        tg.expand();

        

        // Настраиваем тему

        tg.ready();

        

        // Обработка платежей

        tg.onEvent('invoiceClosed', (data) => {

            if (data.status === 'paid') {

                GameState.showNotification('✅ Платёж успешен! Звёзды начислены.', 'success');

                GameState.loadPlayerData();

            }

        });

        

        // Настройка главной кнопки

        tg.MainButton.setText('🦸 ИГРАТЬ')

            .show()

            .onClick(() => {

                collectDNA();

            });

    }

}



// Отправка платежа через Telegram Stars

function processTelegramPayment(starsAmount) {

    if (window.Telegram?.WebApp) {

        const tg = window.Telegram.WebApp;

        

        tg.openInvoice({

            title: 'Platypus Prime Stars',

            description: `Покупка ${starsAmount} Stars`,

            payload: JSON.stringify({

                user_id: GameState.userId,

                stars: starsAmount

            }),

            provider_token: '', // Не нужно для Stars

            currency: 'XTR', // Telegram Stars

            prices: [{

                label: 'Stars Pack',

                amount: starsAmount

            }]

        });

    } else {

        showModal('Ошибка', 'Платежи доступны только в Telegram');

    }

}