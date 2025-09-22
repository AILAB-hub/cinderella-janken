/**
 * Main Game Logic System
 * シンデレラじゃんけん - メインゲームロジック
 * じゃんけんゲームとキャラクター変身システムを管理
 */

class CinderellaJankenGame {
    constructor() {
        this.gameState = {
            currentLevel: 1,
            maxLevel: 5,
            currentRound: 0,
            maxRounds: 10,
            wins: 0,
            losses: 0,
            draws: 0,
            difficulty: 'normal',
            timeRemaining: 180, // 3分
            gameStartTime: null,
            isGameActive: false,
            currentScene: 'title',
            dialogueIndex: 0
        };

        this.gameSettings = {};
        this.timer = null;
        this.callbacks = {};
    }

    /**
     * ゲーム初期化
     */
    async initialize(difficulty = 'normal') {
        try {
            console.log('ゲーム初期化中...');
            
            this.gameState.difficulty = difficulty;
            this.gameSettings = await this.loadDifficultySettings(difficulty);
            
            // 初期値設定
            this.gameState.currentLevel = 1;
            this.gameState.currentRound = 0;
            this.gameState.wins = 0;
            this.gameState.losses = 0;
            this.gameState.draws = 0;
            this.gameState.timeRemaining = this.gameSettings.time_limit || 180;
            this.gameState.isGameActive = false;
            
            console.log('ゲーム初期化完了:', this.gameState);
            return true;
        } catch (error) {
            console.error('ゲーム初期化エラー:', error);
            return false;
        }
    }

    /**
     * 難易度設定を読み込み
     */
    async loadDifficultySettings(difficulty) {
        const settings = {};
        
        // 基本設定
        const difficultyData = await csvManager.getDifficulty(difficulty);
        if (difficultyData) {
            settings.ai_win_rate = parseFloat(difficultyData.ai_win_rate);
            settings.time_limit = parseInt(difficultyData.time_limit);
            settings.hint_enabled = difficultyData.hint_enabled === 'true';
            settings.ai_strategy = parseInt(difficultyData.ai_strategy);
        }

        // ゲームバランス値を取得
        settings.max_rounds = await csvManager.getGameBalance('max_rounds', difficulty) || 10;
        settings.bonus_consecutive = await csvManager.getGameBalance('bonus_consecutive', difficulty) || 5;
        
        return settings;
    }

    /**
     * ゲーム開始
     */
    startGame() {
        this.gameState.isGameActive = true;
        this.gameState.gameStartTime = Date.now();
        this.gameState.currentRound = 1;
        this.startTimer();
        
        this.triggerCallback('gameStarted');
        console.log('ゲーム開始！');
    }

    /**
     * タイマー開始
     */
    startTimer() {
        if (this.timer) {
            clearInterval(this.timer);
        }

        this.timer = setInterval(() => {
            if (this.gameState.isGameActive) {
                this.gameState.timeRemaining--;
                this.triggerCallback('timerUpdate', this.gameState.timeRemaining);

                if (this.gameState.timeRemaining <= 0) {
                    this.endGame('timeout');
                }
            }
        }, 1000);
    }

    /**
     * タイマー停止
     */
    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    /**
     * じゃんけん実行
     */
    async playJanken(playerChoice) {
        if (!this.gameState.isGameActive) {
            console.warn('ゲームが非アクティブです');
            return null;
        }

        console.log(`じゃんけん実行: プレイヤー = ${playerChoice}`);

        const aiChoice = await this.getAIChoice();
        const result = await this.determineWinner(playerChoice, aiChoice);
        
        // 結果を記録
        this.updateGameStats(result.result);
        
        // 変身処理
        if (result.result === 'win') {
            await this.levelUp();
        } else if (result.result === 'lose') {
            await this.levelDown();
        }

        // 結果表示
        this.triggerCallback('roundResult', {
            playerChoice,
            aiChoice,
            result: result.result,
            message: result.result_text,
            currentLevel: this.gameState.currentLevel
        });

        // ラウンド進行
        this.gameState.currentRound++;
        
        // ゲーム終了判定
        if (this.gameState.currentRound > this.gameState.maxRounds) {
            this.endGame('completed');
        }

        return result;
    }

    /**
     * AIの選択を決定
     */
    async getAIChoice() {
        const choices = ['rock', 'paper', 'scissors'];
        const strategyLevel = this.gameSettings.ai_strategy || 2;
        
        // 戦略レベルに応じた判断
        if (Math.random() < (strategyLevel / 4)) {
            return this.getStrategicChoice();
        } else {
            return choices[Math.floor(Math.random() * choices.length)];
        }
    }

    /**
     * 戦略的なAI選択
     */
    getStrategicChoice() {
        const choices = ['rock', 'paper', 'scissors'];
        
        // プレイヤーの過去の手を分析（簡単な実装）
        // 実際のゲームでは、より複雑な戦略を実装可能
        
        return choices[Math.floor(Math.random() * choices.length)];
    }

    /**
     * じゃんけんの勝敗判定
     */
    async determineWinner(playerChoice, aiChoice) {
        const rule = await csvManager.getJankenRule(playerChoice, aiChoice);
        
        if (rule) {
            return {
                result: rule.result,
                transformation_change: parseInt(rule.transformation_change),
                score_change: parseInt(rule.score_change),
                special_effect: rule.special_effect,
                result_text: rule.result_text
            };
        }

        // フォールバック
        return this.calculateJankenResult(playerChoice, aiChoice);
    }

    /**
     * じゃんけん結果計算（フォールバック）
     */
    calculateJankenResult(player, ai) {
        if (player === ai) {
            return {
                result: 'draw',
                transformation_change: 0,
                score_change: 0,
                special_effect: 'sparkle_neutral',
                result_text: '引き分けです'
            };
        }

        const winConditions = {
            'rock': 'scissors',
            'paper': 'rock',
            'scissors': 'paper'
        };

        const isWin = winConditions[player] === ai;
        
        return {
            result: isWin ? 'win' : 'lose',
            transformation_change: isWin ? 1 : -1,
            score_change: isWin ? 10 : -10,
            special_effect: isWin ? 'burst_celebration' : 'fade_disappointment',
            result_text: isWin ? '勝利です！' : '負けです...'
        };
    }

    /**
     * レベルアップ
     */
    async levelUp() {
        if (this.gameState.currentLevel < this.gameState.maxLevel) {
            this.gameState.currentLevel++;
            
            console.log(`レベルアップ！現在のレベル: ${this.gameState.currentLevel}`);
            
            // 変身アニメーション
            this.triggerCallback('levelUp', {
                newLevel: this.gameState.currentLevel,
                characterData: await this.getCurrentCharacterData()
            });

            // 変身時の会話
            const dialogueId = `level_up_${this.gameState.currentLevel}`;
            const dialogue = await csvManager.getDialogue(dialogueId);
            
            if (dialogue) {
                this.triggerCallback('showDialogue', dialogue);
            }
        }
    }

    /**
     * レベルダウン
     */
    async levelDown() {
        if (this.gameState.currentLevel > 1) {
            this.gameState.currentLevel--;
            
            console.log(`レベルダウン。現在のレベル: ${this.gameState.currentLevel}`);
            
            this.triggerCallback('levelDown', {
                newLevel: this.gameState.currentLevel,
                characterData: await this.getCurrentCharacterData()
            });
        }
    }

    /**
     * 現在のキャラクターデータを取得
     */
    async getCurrentCharacterData() {
        return await csvManager.getCharacterLevel('cinderella', this.gameState.currentLevel);
    }

    /**
     * ゲーム統計更新
     */
    updateGameStats(result) {
        switch (result) {
            case 'win':
                this.gameState.wins++;
                break;
            case 'lose':
                this.gameState.losses++;
                break;
            case 'draw':
                this.gameState.draws++;
                break;
        }
    }

    /**
     * ゲーム終了
     */
    async endGame(reason = 'completed') {
        this.gameState.isGameActive = false;
        this.stopTimer();

        console.log(`ゲーム終了: ${reason}`);

        const winRate = this.getWinRate();
        const endingData = await csvManager.determineEnding(
            this.gameState.currentLevel,
            winRate,
            this.gameState.currentRound
        );

        const gameResult = {
            reason,
            finalLevel: this.gameState.currentLevel,
            wins: this.gameState.wins,
            losses: this.gameState.losses,
            draws: this.gameState.draws,
            winRate,
            totalRounds: this.gameState.currentRound - 1,
            timeUsed: this.gameSettings.time_limit - this.gameState.timeRemaining,
            endingData
        };

        this.triggerCallback('gameEnded', gameResult);
        
        // 統計情報を保存
        this.saveGameStats(gameResult);

        return gameResult;
    }

    /**
     * 勝率計算
     */
    getWinRate() {
        const totalGames = this.gameState.wins + this.gameState.losses;
        return totalGames > 0 ? this.gameState.wins / totalGames : 0;
    }

    /**
     * ゲーム統計保存
     */
    saveGameStats(result) {
        try {
            const stats = JSON.parse(localStorage.getItem('cinderellaJankenStats') || '[]');
            stats.push({
                ...result,
                difficulty: this.gameState.difficulty,
                timestamp: Date.now()
            });
            
            // 最新100試合まで保存
            if (stats.length > 100) {
                stats.splice(0, stats.length - 100);
            }
            
            localStorage.setItem('cinderellaJankenStats', JSON.stringify(stats));
            console.log('ゲーム統計を保存しました');
        } catch (error) {
            console.error('ゲーム統計保存エラー:', error);
        }
    }

    /**
     * ゲーム統計読み込み
     */
    loadGameStats() {
        try {
            return JSON.parse(localStorage.getItem('cinderellaJankenStats') || '[]');
        } catch (error) {
            console.error('ゲーム統計読み込みエラー:', error);
            return [];
        }
    }

    /**
     * ゲームリセット
     */
    resetGame() {
        this.stopTimer();
        
        this.gameState.currentLevel = 1;
        this.gameState.currentRound = 0;
        this.gameState.wins = 0;
        this.gameState.losses = 0;
        this.gameState.draws = 0;
        this.gameState.isGameActive = false;
        this.gameState.timeRemaining = this.gameSettings.time_limit || 180;
        
        console.log('ゲームがリセットされました');
        this.triggerCallback('gameReset');
    }

    /**
     * コールバック登録
     */
    on(event, callback) {
        if (!this.callbacks[event]) {
            this.callbacks[event] = [];
        }
        this.callbacks[event].push(callback);
    }

    /**
     * コールバック実行
     */
    triggerCallback(event, data = null) {
        if (this.callbacks[event]) {
            this.callbacks[event].forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`コールバックエラー (${event}):`, error);
                }
            });
        }
    }

    /**
     * デバッグ情報取得
     */
    getDebugInfo() {
        return {
            gameState: { ...this.gameState },
            gameSettings: { ...this.gameSettings },
            callbacks: Object.keys(this.callbacks)
        };
    }
}

// グローバルゲームインスタンス
window.game = new CinderellaJankenGame();