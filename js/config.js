// ========== КОНФИГУРАЦИЯ ИГРЫ ==========

const GAME_CONFIG = {

    // API endpoints

    API_BASE_URL: window.location.origin.includes('localhost') 

        ? 'http://localhost:5000/api' 

        : 'https://your-server.com/api',

    

    // Игровые параметры

    ENERGY_REGEN_RATE: 1,        // Энергии в минуту

    MAX_ENERGY: 100,

    MISSION_ENERGY_COST: 10,

    DNA_PER_CLICK: 1,

    DNA_PER_MISSION: 25,

    RESCUED_PER_MISSION: 10,

    MUTATION_COST: 50,

    BOSS_ENERGY_COST: 5,

    

    // Премиум множители

    PREMIUM_MULTIPLIER: 1.5,

    

    // Время обновления (мс)

    ENERGY_UPDATE_INTERVAL: 60000,  // 1 минута

    SAVE_INTERVAL: 30000,           // 30 секунд

    

    // Анимации

    CLICK_EFFECT_DURATION: 1000,

    PARTICLE_COUNT: 10,

};



// ========== СОСТОЯНИЕ ИГРЫ ==========

const GameState = {

    userId: null,

    playerData: null,

    currentScreen: 'hero-screen',

    isPremium: false,

    lastSave: null,

    

    // Инициализация

    init(userId) {

        this.userId = userId;

        this.loadPlayerData();

        this.startEnergyRegen();

        this.startAutoSave();

    },

    

    // Загрузка данных игрока

    async loadPlayerData() {

        try {

            const response = await fetch(`${GAME_CONFIG.API_BASE_URL}/player/${this.userId}`);

            if (response.ok) {

                this.playerData = await response.json();

                this.isPremium = this.playerData.is_premium;

                this.updateUI();

            }

        } catch (error) {

            console.error('Ошибка загрузки данных:', error);

            this.showNotification('Ошибка соединения с сервером', 'error');

        }

    },

    

    // Обновление UI

    updateUI() {

        if (!this.playerData) return;

        

        const p = this.playerData;

        document.getElementById('dna-count').textContent = p.dna_points || 0;

        document.getElementById('energy-count').textContent = `${p.energy}/${p.max_energy}`;

        document.getElementById('stars-count').textContent = p.stars_balance || 0;

        document.getElementById('level-number').textContent = p.level || 1;

        

        // Обновление опыта

        const expNeeded = this.calculateExpForLevel(p.level);

        const expPercent = ((p.experience || 0) / expNeeded) * 100;

        document.getElementById('exp-fill').style.width = `${expPercent}%`;

        

        // Премиум статус

        if (p.is_premium) {

            document.body.classList.add('premium-active');

        }

    },

    

    // Расчет опыта для уровня

    calculateExpForLevel(level) {

        return Math.floor(100 * Math.pow(level, 1.5));

    },

    

    // Регенерация энергии

    startEnergyRegen() {

        setInterval(() => {

            if (this.playerData && this.playerData.energy < this.playerData.max_energy) {

                this.playerData.energy = Math.min(

                    this.playerData.energy + GAME_CONFIG.ENERGY_REGEN_RATE,

                    this.playerData.max_energy

                );

                this.updateUI();

            }

        }, GAME_CONFIG.ENERGY_UPDATE_INTERVAL);

    },

    

    // Автосохранение

    startAutoSave() {

        setInterval(() => {

            this.saveProgress();

        }, GAME_CONFIG.SAVE_INTERVAL);

    },

    

    // Сохранение прогресса

    async saveProgress() {

        if (!this.playerData) return;

        

        try {

            await fetch(`${GAME_CONFIG.API_BASE_URL}/save`, {

                method: 'POST',

                headers: { 'Content-Type': 'application/json' },

                body: JSON.stringify({

                    user_id: this.userId,

                    data: this.playerData

                })

            });

            this.lastSave = Date.now();

        } catch (error) {

            console.error('Ошибка сохранения:', error);

        }

    },

    

    // Показать уведомление

    showNotification(message, type = 'info') {

        const container = document.getElementById('notifications');

        const notification = document.createElement('div');

        notification.className = `notification ${type}`;

        notification.textContent = message;

        container.appendChild(notification);

        

        setTimeout(() => {

            notification.remove();

        }, 3000);

    }

};



// ========== УТИЛИТЫ ==========

function formatNumber(num) {

    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';

    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';

    return num.toString();

}



function getRandomInt(min, max) {

    return Math.floor(Math.random() * (max - min + 1)) + min;

}