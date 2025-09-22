/**
 * UI Management System
 * シンデレラじゃんけん - UI管理システム
 * 4つの必須画面とアニメーションを管理
 */

class UIManager {
    constructor() {
        this.currentScreen = null;
        this.currentDialogue = null;
        this.animationQueue = [];
        this.isAnimating = false;
        this.characterSprites = new Map();
        this.particleSystems = new Map();
        
        this.screens = {
            title: document.getElementById('titleScreen'),
            dialogue: document.getElementById('dialogueScreen'),
            game: document.getElementById('gameScreen'),
            ending: document.getElementById('endingScreen')
        };

        this.init();
    }

    /**
     * UI Manager 初期化
     */
    init() {
        this.setupEventListeners();
        this.showScreen('title');
        this.initializeParticleSystem();
        console.log('UI Manager 初期化完了');
    }

    /**
     * イベントリスナー設定
     */
    setupEventListeners() {
        // タイトル画面
        this.setupTitleScreenEvents();
        
        // 会話画面
        this.setupDialogueScreenEvents();
        
        // ゲーム画面
        this.setupGameScreenEvents();
        
        // エンディング画面
        this.setupEndingScreenEvents();

        // ゲームロジックからのイベント
        this.setupGameLogicEvents();
    }

    /**
     * タイトル画面イベント設定
     */
    setupTitleScreenEvents() {
        const startBtn = document.querySelector('.start-btn');
        const difficultyButtons = document.querySelectorAll('.difficulty-btn');
        const storyBtn = document.querySelector('[data-action="showStory"]');

        startBtn?.addEventListener('click', () => {
            this.showDifficultySelection();
        });

        difficultyButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const difficulty = e.target.dataset.difficulty;
                this.startNewGame(difficulty);
            });
        });

        storyBtn?.addEventListener('click', () => {
            this.showStoryIntroduction();
        });
    }

    /**
     * 会話画面イベント設定
     */
    setupDialogueScreenEvents() {
        const nextBtn = document.getElementById('nextButton');
        
        nextBtn?.addEventListener('click', () => {
            this.advanceDialogue();
        });

        // スペースキーでも進行可能
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && this.currentScreen === 'dialogue') {
                e.preventDefault();
                this.advanceDialogue();
            }
        });
    }

    /**
     * ゲーム画面イベント設定
     */
    setupGameScreenEvents() {
        const jankenButtons = document.querySelectorAll('.janken-btn');
        const nextRoundBtn = document.getElementById('nextRoundBtn');

        jankenButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const choice = e.currentTarget.dataset.choice;
                this.handleJankenChoice(choice);
            });
        });

        nextRoundBtn?.addEventListener('click', () => {
            this.hideResultPanel();
        });
    }

    /**
     * エンディング画面イベント設定
     */
    setupEndingScreenEvents() {
        const backToTitleBtn = document.querySelector('[data-action="backToTitle"]');
        const playAgainBtn = document.querySelector('[data-action="playAgain"]');

        backToTitleBtn?.addEventListener('click', () => {
            this.showScreen('title');
        });

        playAgainBtn?.addEventListener('click', () => {
            this.startNewGame(game.gameState.difficulty);
        });
    }

    /**
     * ゲームロジックイベント設定
     */
    setupGameLogicEvents() {
        game.on('gameStarted', () => {
            this.updateGameUI();
        });

        game.on('roundResult', (data) => {
            this.showRoundResult(data);
        });

        game.on('levelUp', (data) => {
            this.playTransformationAnimation(data);
        });

        game.on('levelDown', (data) => {
            this.updateCharacterDisplay(data);
        });

        game.on('gameEnded', (data) => {
            this.showEnding(data);
        });

        game.on('timerUpdate', (timeRemaining) => {
            this.updateTimer(timeRemaining);
        });
    }

    /**
     * 画面切り替え
     */
    async showScreen(screenName, animationType = 'fade') {
        if (this.currentScreen === screenName) return;

        console.log(`画面切り替え: ${this.currentScreen} → ${screenName}`);

        const newScreen = this.screens[screenName];
        if (!newScreen) {
            console.error(`未知の画面: ${screenName}`);
            return;
        }

        // 現在の画面をフェードアウト
        if (this.currentScreen) {
            const currentScreenElement = this.screens[this.currentScreen];
            await this.animateScreenTransition(currentScreenElement, 'out', animationType);
            currentScreenElement.classList.remove('active');
        }

        // 新しい画面をフェードイン
        this.currentScreen = screenName;
        newScreen.classList.add('active');
        await this.animateScreenTransition(newScreen, 'in', animationType);

        // 画面固有の初期化
        this.initializeScreen(screenName);
    }

    /**
     * 画面遷移アニメーション
     */
    async animateScreenTransition(element, direction, type = 'fade') {
        return new Promise(resolve => {
            element.style.transition = 'all 1s ease-in-out';
            
            if (direction === 'out') {
                element.style.opacity = '0';
                element.style.transform = 'translateY(-20px)';
            } else {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }

            setTimeout(resolve, 1000);
        });
    }

    /**
     * 画面初期化
     */
    initializeScreen(screenName) {
        switch (screenName) {
            case 'title':
                this.initializeTitleScreen();
                break;
            case 'dialogue':
                this.initializeDialogueScreen();
                break;
            case 'game':
                this.initializeGameScreen();
                break;
            case 'ending':
                this.initializeEndingScreen();
                break;
        }
    }

    /**
     * タイトル画面初期化
     */
    initializeTitleScreen() {
        this.startBackgroundAnimation('title');
        this.hideDifficultySelection();
    }

    /**
     * 難易度選択表示
     */
    showDifficultySelection() {
        const difficultyButtons = document.querySelector('.difficulty-buttons');
        const startBtn = document.querySelector('.start-btn');
        
        if (difficultyButtons && startBtn) {
            startBtn.style.display = 'none';
            difficultyButtons.classList.remove('hidden');
            
            // アニメーション
            difficultyButtons.style.animation = 'fadeIn 0.5s ease-out';
        }
    }

    /**
     * 難易度選択非表示
     */
    hideDifficultySelection() {
        const difficultyButtons = document.querySelector('.difficulty-buttons');
        const startBtn = document.querySelector('.start-btn');
        
        if (difficultyButtons && startBtn) {
            difficultyButtons.classList.add('hidden');
            startBtn.style.display = 'block';
        }
    }

    /**
     * 新しいゲーム開始
     */
    async startNewGame(difficulty) {
        console.log(`新しいゲーム開始: ${difficulty}`);
        
        await game.initialize(difficulty);
        await this.showStoryIntroduction();
    }

    /**
     * ストーリー紹介
     */
    async showStoryIntroduction() {
        await this.showScreen('dialogue');
        await this.startDialogueSequence('intro_01');
    }

    /**
     * 会話シーケンス開始
     */
    async startDialogueSequence(startDialogueId) {
        this.currentDialogue = startDialogueId;
        await this.displayDialogue(startDialogueId);
    }

    /**
     * 会話表示
     */
    async displayDialogue(dialogueId) {
        const dialogue = await csvManager.getDialogue(dialogueId);
        if (!dialogue) {
            console.error(`会話データが見つかりません: ${dialogueId}`);
            return;
        }

        console.log(`会話表示: ${dialogueId}`);

        // キャラクター表示
        await this.updateCharacterSprites(dialogue);

        // テキストアニメーション
        await this.animateDialogueText(dialogue.text);

        // 次の会話データを保存
        this.currentDialogue = dialogue.next_dialogue;
    }

    /**
     * キャラクタースプライト更新
     */
    async updateCharacterSprites(dialogue) {
        const characterData = await csvManager.getCharacter(dialogue.character_id);
        if (!characterData) return;

        const isLeft = dialogue.character_id === 'cinderella';
        const spriteElement = isLeft ? 
            document.getElementById('cinderellaSprite') : 
            document.getElementById('godmotherSprite');

        if (spriteElement) {
            // 感情表現アニメーション
            spriteElement.className = `character-sprite character-emotion-${dialogue.emotion}`;
            
            // スプライト画像設定（実際の画像がある場合）
            // spriteElement.style.backgroundImage = `url(${characterData.base_image_path}...)`;
        }
    }

    /**
     * 会話テキストアニメーション
     */
    async animateDialogueText(text) {
        const textElement = document.getElementById('dialogueText');
        if (!textElement) return;

        return new Promise(resolve => {
            textElement.textContent = '';
            textElement.classList.add('typewriter-effect');

            let i = 0;
            const timer = setInterval(() => {
                if (i < text.length) {
                    textElement.textContent += text.charAt(i);
                    i++;
                } else {
                    clearInterval(timer);
                    textElement.classList.remove('typewriter-effect');
                    textElement.classList.add('complete');
                    resolve();
                }
            }, 50);
        });
    }

    /**
     * 会話進行
     */
    async advanceDialogue() {
        if (!this.currentDialogue || this.currentDialogue === 'none') {
            // 会話終了、ゲーム画面へ
            if (this.currentDialogue !== 'game_start') {
                await this.showScreen('game');
                game.startGame();
            }
            return;
        }

        if (this.currentDialogue === 'game_start') {
            await this.showScreen('game');
            game.startGame();
            return;
        }

        await this.displayDialogue(this.currentDialogue);
    }

    /**
     * ゲーム画面初期化
     */
    initializeGameScreen() {
        this.updateGameUI();
        this.updateCharacterDisplay();
    }

    /**
     * ゲームUI更新
     */
    updateGameUI() {
        // ラウンド数更新
        const currentRoundElement = document.getElementById('currentRound');
        const maxRoundsElement = document.getElementById('maxRounds');
        
        if (currentRoundElement) {
            currentRoundElement.textContent = game.gameState.currentRound;
        }
        if (maxRoundsElement) {
            maxRoundsElement.textContent = game.gameState.maxRounds;
        }

        // レベル表示更新
        this.updateLevelDisplay();
        
        // タイマー更新
        this.updateTimer(game.gameState.timeRemaining);
    }

    /**
     * レベル表示更新
     */
    updateLevelDisplay() {
        const levelProgress = document.getElementById('levelProgress');
        const levelText = document.getElementById('levelText');
        
        const progress = (game.gameState.currentLevel / game.gameState.maxLevel) * 100;
        
        if (levelProgress) {
            levelProgress.style.width = `${progress}%`;
            levelProgress.classList.add('animate');
        }
        
        if (levelText) {
            levelText.textContent = `${game.gameState.currentLevel}/${game.gameState.maxLevel}`;
        }
    }

    /**
     * キャラクター表示更新
     */
    async updateCharacterDisplay(data = null) {
        const characterElement = document.getElementById('cinderellaGameSprite');
        if (!characterElement) return;

        const level = data ? data.newLevel : game.gameState.currentLevel;
        const characterData = await csvManager.getCharacterLevel('cinderella', level);
        
        if (characterData) {
            // 実際の画像がある場合のスプライト設定
            // characterElement.style.backgroundImage = `url(${characterData.image_file})`;
            
            console.log(`キャラクター表示更新: レベル ${level} - ${characterData.costume_name}`);
        }
    }

    /**
     * タイマー更新
     */
    updateTimer(timeRemaining) {
        const timerElement = document.getElementById('timeRemaining');
        if (!timerElement) return;

        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        // 時間警告
        if (timeRemaining <= 30) {
            timerElement.style.color = '#FF4500';
            timerElement.style.animation = 'shake 0.5s ease-in-out';
        }
    }

    /**
     * じゃんけん選択処理
     */
    async handleJankenChoice(choice) {
        console.log(`じゃんけん選択: ${choice}`);
        
        // ボタンを無効化
        this.disableJankenButtons();
        
        // じゃんけん実行
        await game.playJanken(choice);
    }

    /**
     * じゃんけんボタン無効化
     */
    disableJankenButtons() {
        const buttons = document.querySelectorAll('.janken-btn');
        buttons.forEach(btn => {
            btn.disabled = true;
            btn.style.opacity = '0.5';
        });
    }

    /**
     * じゃんけんボタン有効化
     */
    enableJankenButtons() {
        const buttons = document.querySelectorAll('.janken-btn');
        buttons.forEach(btn => {
            btn.disabled = false;
            btn.style.opacity = '1';
        });
    }

    /**
     * ラウンド結果表示
     */
    async showRoundResult(data) {
        const resultPanel = document.getElementById('resultPanel');
        const resultTitle = document.getElementById('resultTitle');
        const resultMessage = document.getElementById('resultMessage');
        const playerChoiceIcon = document.getElementById('playerChoiceIcon');
        const aiChoiceIcon = document.getElementById('aiChoiceIcon');

        if (!resultPanel) return;

        // アイコン設定
        const choiceIcons = {
            rock: '✊',
            paper: '✋',
            scissors: '✌️'
        };

        if (playerChoiceIcon) {
            playerChoiceIcon.textContent = choiceIcons[data.playerChoice];
        }
        if (aiChoiceIcon) {
            aiChoiceIcon.textContent = choiceIcons[data.aiChoice];
        }

        // 結果メッセージ
        if (resultTitle) {
            resultTitle.textContent = data.result === 'win' ? '勝利！' : 
                                      data.result === 'lose' ? '敗北...' : '引き分け';
            resultTitle.style.color = data.result === 'win' ? '#32CD32' : 
                                      data.result === 'lose' ? '#FF4500' : '#FFD700';
        }

        if (resultMessage) {
            resultMessage.textContent = data.message;
        }

        // パネル表示
        resultPanel.classList.remove('hidden');
        resultPanel.style.animation = 'fadeIn 0.5s ease-out';

        // エフェクト再生
        this.playResultEffect(data.result);
    }

    /**
     * 結果パネル非表示
     */
    hideResultPanel() {
        const resultPanel = document.getElementById('resultPanel');
        if (resultPanel) {
            resultPanel.classList.add('hidden');
        }
        
        this.enableJankenButtons();
        this.updateGameUI();
    }

    /**
     * 変身アニメーション
     */
    async playTransformationAnimation(data) {
        const characterElement = document.getElementById('cinderellaGameSprite');
        const effectElement = characterElement?.querySelector('.transformation-effect');
        
        if (effectElement) {
            // 変身エフェクト再生
            effectElement.style.opacity = '1';
            effectElement.style.animation = 'transformationGlow 3s ease-in-out';

            // パーティクルエフェクト
            this.createParticleEffect('transformation_burst', characterElement);

            setTimeout(() => {
                effectElement.style.opacity = '0';
                effectElement.style.animation = '';
            }, 3000);
        }

        // キャラクター表示更新
        await this.updateCharacterDisplay(data);

        console.log(`変身アニメーション完了: レベル ${data.newLevel}`);
    }

    /**
     * 結果エフェクト再生
     */
    playResultEffect(result) {
        const effectName = {
            win: 'victory_sparkle',
            lose: 'defeat_fade',
            draw: 'neutral_glow'
        }[result];

        if (effectName) {
            this.createParticleEffect(effectName);
        }
    }

    /**
     * エンディング表示
     */
    async showEnding(gameResult) {
        await this.showScreen('ending');
        
        const endingTitle = document.getElementById('endingTitle');
        const endingMessage = document.getElementById('endingMessage');
        const endingCharacter = document.getElementById('endingCharacter');
        const endingBg = document.getElementById('endingBg');

        const ending = gameResult.endingData;
        
        if (endingTitle) {
            endingTitle.textContent = ending.title_text;
        }
        
        if (endingMessage) {
            endingMessage.textContent = ending.description;
        }

        // エンディング専用会話
        const endingDialogueId = `ending_${ending.ending_id}_1`;
        const dialogue = await csvManager.getDialogue(endingDialogueId);
        
        if (dialogue) {
            setTimeout(() => {
                this.displayEndingDialogue(endingDialogueId);
            }, 2000);
        }

        // エンディング専用エフェクト
        if (ending.ending_id === 'princess') {
            this.createParticleEffect('princess_fireworks');
        }

        console.log(`エンディング表示: ${ending.ending_name}`);
    }

    /**
     * エンディング会話表示
     */
    async displayEndingDialogue(dialogueId) {
        // エンディング用の会話表示ロジック
        // 実装が必要
    }

    /**
     * パーティクルエフェクト作成
     */
    async createParticleEffect(effectId, targetElement = null) {
        const effectData = await csvManager.getMagicEffect(effectId);
        if (!effectData) return;

        const container = targetElement || document.body;
        const particleCount = parseInt(effectData.particle_count);
        const duration = parseInt(effectData.duration);

        console.log(`パーティクルエフェクト: ${effectId}`);

        for (let i = 0; i < particleCount; i++) {
            setTimeout(() => {
                this.createSingleParticle(effectData, container);
            }, i * 50);
        }
    }

    /**
     * 単一パーティクル作成
     */
    createSingleParticle(effectData, container) {
        const particle = document.createElement('div');
        particle.className = `particle particle-${effectData.effect_name}`;
        
        // ランダム位置
        const x = Math.random() * container.offsetWidth;
        const y = Math.random() * container.offsetHeight;
        
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        particle.style.backgroundColor = effectData.color_start;
        
        container.appendChild(particle);

        // アニメーション後削除
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
        }, parseInt(effectData.duration));
    }

    /**
     * 背景アニメーション開始
     */
    startBackgroundAnimation(screenType) {
        // 背景固有のアニメーション
        switch (screenType) {
            case 'title':
                this.animateTitleStars();
                break;
        }
    }

    /**
     * タイトル星アニメーション
     */
    animateTitleStars() {
        const stars = document.querySelectorAll('.star');
        stars.forEach(star => {
            const delay = Math.random() * 2000;
            star.style.animationDelay = `${delay}ms`;
        });
    }

    /**
     * パーティクルシステム初期化
     */
    initializeParticleSystem() {
        // パーティクルシステムの初期化
        console.log('パーティクルシステム初期化完了');
    }
}

// グローバルUIマネージャーインスタンス
window.uiManager = new UIManager();