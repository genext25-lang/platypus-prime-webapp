// ========== ОСНОВНАЯ ИГРОВАЯ ЛОГИКА ==========



// Сбор ДНК (клик по герою)

function collectDNA() {

    if (!GameState.playerData) return;

    

    // Добавляем ДНК

    GameState.playerData.dna_points += GAME_CONFIG.DNA_PER_CLICK;

    

    // Эффект клика

    showClickEffect();

    createParticles(5);

    

    // Анимация героя

    const hero = document.getElementById('hero-character');

    hero.classList.add('hero-attack');

    setTimeout(() => hero.classList.remove('hero-attack'), 500);

    

    // Обновляем UI

    GameState.updateUI();

}



// Показать эффект клика

function showClickEffect() {

    const effect = document.getElementById('click-effect');

    effect.style.display = 'block';

    effect.style.animation = 'none';

    effect.offsetHeight; // reflow

    effect.style.animation = `float-up ${GAME_CONFIG.CLICK_EFFECT_DURATION}ms ease-out forwards`;

    

    setTimeout(() => {

        effect.style.display = 'none';

    }, GAME_CONFIG.CLICK_EFFECT_DURATION);

}



// Создать частицы

function createParticles(count) {

    const hero = document.getElementById('hero-character');

    const rect = hero.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;

    const centerY = rect.top + rect.height / 2;

    

    for (let i = 0; i < count; i++) {

        const particle = document.createElement('div');

        particle.className = 'particle';

        particle.textContent = '🧬';

        particle.style.left = centerX + 'px';

        particle.style.top = centerY + 'px';

        particle.style.setProperty('--x', getRandomInt(-100, 100) + 'px');

        particle.style.setProperty('--y', getRandomInt(-100, 0) + 'px');

        

        document.body.appendChild(particle);

        

        setTimeout(() => particle.remove(), 1000);

    }

}



// ========== МИССИИ ==========

let missionInProgress = false;



async function openMissions() {

    showScreen('missions-screen');

    await loadDistricts();

}



async function loadDistricts() {

    const container = document.getElementById('districts-container');

    container.innerHTML = '<p>Загрузка районов...</p>';

    

    // Имитация загрузки (в реальном проекте - API запрос)

    const districts = [

        { id: 1, name: 'Центральный парк', infection: 30, reward: 25 },

        { id: 2, name: 'Портовая зона', infection: 50, reward: 50 },

        { id: 3, name: 'Деловой центр', infection: 70, reward: 75 },

        { id: 4, name: 'Лабораторный комплекс', infection: 90, reward: 100 },

    ];

    

    container.innerHTML = '';

    

    districts.forEach(district => {

        const card = createDistrictCard(district);

        container.appendChild(card);

    });

}



function createDistrictCard(district) {

    const card = document.createElement('div');

    card.className = 'district-card glass-panel';

    card.innerHTML = `

        <h3>${district.name}</h3>

        <div class="infection-bar">

            <div class="infection-fill" style="width: ${district.infection}%"></div>

        </div>

        <p>Заражение: ${district.infection}%</p>

        <p>Награда: ${district.reward} 🧬</p>

        <button class="action-btn" onclick="startMission(${district.id})">

            ⚔️ Зачистить

        </button>

    `;

    return card;

}



async function startMission(districtId) {

    if (missionInProgress) return;

    if (GameState.playerData.energy < GAME_CONFIG.MISSION_ENERGY_COST) {

        showModal('Недостаточно энергии!', 'Подождите восстановления или купите энергию в магазине.');

        return;

    }

    

    missionInProgress = true;

    showModal('Миссия началась!', 'Утконос-герой отправляется на зачистку...', true);

    

    // Имитация выполнения миссии

    setTimeout(async () => {

        try {

            const response = await fetch(`${GAME_CONFIG.API_BASE_URL}/mission/complete`, {

                method: 'POST',

                headers: { 'Content-Type': 'application/json' },

                body: JSON.stringify({ user_id: GameState.userId })

            });

            

            if (response.ok) {

                const result = await response.json();

                

                if (result.success) {

                    // Обновляем данные

                    GameState.playerData = {

                        ...GameState.playerData,

                        dna_points: GameState.playerData.dna_points + result.dna_earned,

                        rescued_people: GameState.playerData.rescued_people + result.rescued_earned,

                        level: result.new_level,

                        experience: result.new_experience,

                        energy: GameState.playerData.energy - GAME_CONFIG.MISSION_ENERGY_COST

                    };

                    

                    GameState.updateUI();

                    

                    showModal(

                        '🎉 Миссия выполнена!',

                        `Получено: ${result.dna_earned} 🧬 ДНК\nСпасено: ${result.rescued_earned} 👥 людей${result.level_up ? '\n\n⬆️ ПОВЫШЕНИЕ УРОВНЯ!' : ''}`

                    );

                    

                    // Эффект при повышении уровня

                    if (result.level_up) {

                        createLevelUpEffect();

                    }

                }

            }

        } catch (error) {

            console.error('Ошибка миссии:', error);

            GameState.showNotification('Ошибка выполнения миссии', 'error');

        }

        

        missionInProgress = false;

        closeModal();

        await loadDistricts(); // Обновляем список районов

    }, 3000);

}



// ========== ЭВОЛЮЦИЯ ==========

async function synthesizeMutation() {

    if (GameState.playerData.dna_points < GAME_CONFIG.MUTATION_COST) {

        showModal('Недостаточно ДНК!', `Нужно ${GAME_CONFIG.MUTATION_COST} 🧬, у вас ${GameState.playerData.dna_points} 🧬`);

        return;

    }

    

    showModal('Синтез мутации...', 'Генетический конструктор работает...', true);

    

    try {

        const response = await fetch(`${GAME_CONFIG.API_BASE_URL}/mutation/synthesize`, {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

            body: JSON.stringify({ user_id: GameState.userId })

        });

        

        if (response.ok) {

            const result = await response.json();

            

            if (result.success) {

                GameState.playerData.dna_points -= result.dna_spent;

                GameState.playerData.mutations = GameState.playerData.mutations || [];

                GameState.playerData.mutations.push(result.mutation);

                

                GameState.updateUI();

                updateMutationsList();

                

                showModal(

                    '🎉 Новая мутация!',

                    `Получена мутация: ${result.mutation.name}\nТип: ${result.mutation.type}\nСила: ${result.mutation.power}`

                );

                

                createSynthesisEffect();

            }

        }

    } catch (error) {

        console.error('Ошибка синтеза:', error);

        GameState.showNotification('Ошибка синтеза мутации', 'error');

    }

    

    closeModal();

}



function updateMutationsList() {

    const list = document.getElementById('mutations-list');

    if (!GameState.playerData?.mutations) {

        list.innerHTML = '<p>У вас пока нет мутаций</p>';

        return;

    }

    

    list.innerHTML = '<h3>Ваши мутации:</h3>';

    

    GameState.playerData.mutations.forEach(mutation => {

        const card = document.createElement('div');

        card.className = 'mutation-card glass-panel';

        card.innerHTML = `

            <div class="mutation-icon">

                ${getMutationEmoji(mutation.type)}

            </div>

            <div class="mutation-info">

                <h4>${mutation.name}</h4>

                <p>Тип: ${mutation.type} | Уровень: ${mutation.level}</p>

            </div>

        `;

        list.appendChild(card);

    });

}



function getMutationEmoji(type) {

    const emojis = {

        'attack': '⚔️',

        'defense': '🛡️',

        'special': '✨',

        'heal': '💚',

        'legendary': '👑'

    };

    return emojis[type] || '🔮';

}



// ========== ВИЗУАЛЬНЫЕ ЭФФЕКТЫ ==========

function createLevelUpEffect() {

    const hero = document.getElementById('hero-character');

    hero.style.filter = 'brightness(2)';

    

    // Создаем салют из частиц

    for (let i = 0; i < 20; i++) {

        setTimeout(() => {

            createParticles(10);

        }, i * 100);

    }

    

    setTimeout(() => {

        hero.style.filter = '';

    }, 1000);

    

    GameState.showNotification('🎉 ПОВЫШЕНИЕ УРОВНЯ! 🎉', 'success');

}



function createSynthesisEffect() {

    const hero = document.getElementById('hero-character');

    hero.classList.add('hero-attack');

    

    // Фиолетовое свечение

    hero.style.boxShadow = '0 0 50px rgba(185, 0, 255, 0.8)';

    

    setTimeout(() => {

        hero.classList.remove('hero-attack');

        hero.style.boxShadow = '';

    }, 1000);

}