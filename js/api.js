// ========== API КЛИЕНТ ==========

const API = {

    // Базовые настройки

    baseURL: GAME_CONFIG.API_BASE_URL,

    

    // Хедеры

    getHeaders() {

        return {

            'Content-Type': 'application/json',

            'X-User-Id': GameState.userId,

            'X-Telegram-Init-Data': window.Telegram?.WebApp?.initData || ''

        };

    },

    

    // GET запрос

    async get(endpoint) {

        try {

            const response = await fetch(`${this.baseURL}${endpoint}`, {

                method: 'GET',

                headers: this.getHeaders()

            });

            

            if (!response.ok) {

                throw new Error(`HTTP ${response.status}`);

            }

            

            return await response.json();

        } catch (error) {

            console.error(`API GET ${endpoint} failed:`, error);

            throw error;

        }

    },

    

    // POST запрос

    async post(endpoint, data = {}) {

        try {

            const response = await fetch(`${this.baseURL}${endpoint}`, {

                method: 'POST',

                headers: this.getHeaders(),

                body: JSON.stringify(data)

            });

            

            if (!response.ok) {

                throw new Error(`HTTP ${response.status}`);

            }

            

            return await response.json();

        } catch (error) {

            console.error(`API POST ${endpoint} failed:`, error);

            throw error;

        }

    },

    

    // Методы для игрока

    player: {

        get() {

            return API.get(`/player/${GameState.userId}`);

        },

        

        update(data) {

            return API.post('/player/update', data);

        }

    },

    

    // Методы для миссий

    missions: {

        getAvailable() {

            return API.get('/missions/available');

        },

        

        complete(missionId) {

            return API.post('/mission/complete', {

                user_id: GameState.userId,

                mission_id: missionId

            });

        }

    },

    

    // Методы для мутаций

    mutations: {

        getPlayerMutations() {

            return API.get('/mutations/player');

        },

        

        synthesize() {

            return API.post('/mutation/synthesize', {

                user_id: GameState.userId

            });

        }

    },

    

    // Методы для боссов

    boss: {

        getCurrent() {

            return API.get('/boss/current');

        },

        

        attack(bossId) {

            return API.post('/boss/attack', {

                user_id: GameState.userId,

                boss_id: bossId

            });

        },

        

        getLeaderboard(bossId) {

            return API.get(`/boss/${bossId}/leaderboard`);

        }

    },

    

    // Методы для магазина

    shop: {

        getItems() {

            return API.get('/shop/items');

        },

        

        purchase(itemId, starsAmount) {

            return API.post('/shop/purchase', {

                user_id: GameState.userId,

                item_id: itemId,

                stars_amount: starsAmount

            });

        }

    },

    

    // Методы для рейтинга

    leaderboard: {

        get(period = 'weekly') {

            return API.get(`/leaderboard?period=${period}`);

        }

    }

};