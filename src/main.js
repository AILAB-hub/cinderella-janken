/**
 * Main Application Controller
 * シンデレラじゃんけん - メインアプリケーション
 * 全システムの初期化と統合を行う
 */

class CinderellaJankenApp {
    constructor() {
        this.isInitialized = false;
        this.loadingProgress = 0;
        this.systemsReady = {
            csv: false,
            game: false,
            ui: false,
            audio: false
        };
    }

    /**
     * アプリケーション開始
     */
    async start() {
        console.log('🌟 シンデレラじゃんけん 開始 🌟');
        
        try {
            await this.showLoadingScreen();
            await this.initializeSystems();
            await this.setupEventListeners();
            await this.startApplication();
            
            console.log('✨ アプリケーション初期化完了 ✨');
        } catch (error) {
            console.error('アプリケーション初期化エラー:', error);
            this.showErrorScreen(error);
        }
    }

    /**
     * ローディング画面表示
     */
    async showLoadingScreen() {
        // 簡単なローディング表示
        const loadingDiv = document.createElement('div');
        loadingDiv.id = 'loadingScreen';
        loadingDiv.innerHTML = `
            <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                        background: linear-gradient(135deg, #191970 0%, #4B0082 100%); 
                        display: flex; flex-direction: column; justify-content: center; 
                        align-items: center; z-index: 1000; color: white; font-family: sans-serif;">
                <h1 style="font-size: 2.5rem; margin-bottom: 2rem; color: #FFD700;">
                    🌟 シンデレラじゃんけん 🌟
                </h1>
                <div style="width: 300px; height: 20px; background: rgba(255,255,255,0.3); 
                           border-radius: 10px; overflow: hidden; margin-bottom: 1rem;">
                    <div id="loadingProgress" style="width: 0%; height: 100%; 
                         background: linear-gradient(90deg, #FFD700, #FFA500); 
                         border-radius: 10px; transition: width 0.3s ease;"></div>
                </div>
                <p id="loadingText" style="font-size: 1.2rem;">初期化中...</p>
            </div>
        `;
        document.body.appendChild(loadingDiv);
    }

    /**
     * ローディング進捗更新
     */
    updateLoadingProgress(progress, text) {
        this.loadingProgress = progress;
        
        const progressBar = document.getElementById('loadingProgress');
        const loadingText = document.getElementById('loadingText');
        
        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }
        if (loadingText) {
            loadingText.textContent = text;
        }
    }

    /**
     * システム初期化
     */
    async initializeSystems() {
        console.log('システム初期化開始...');

        // 1. CSV データ管理システム
        this.updateLoadingProgress(10, 'データファイル読み込み中...');
        try {
            await csvManager.preloadAllData();
            this.systemsReady.csv = true;
            console.log('✅ CSV データ管理システム初期化完了');
        } catch (error) {
            console.error('❌ CSV データ管理システム初期化エラー:', error);
            throw new Error('データファイルの読み込みに失敗しました');
        }

        // 2. ゲームロジック初期化
        this.updateLoadingProgress(30, 'ゲームシステム初期化中...');
        try {
            // ゲームロジックは後で初期化（難易度選択後）
            this.systemsReady.game = true;
            console.log('✅ ゲームロジック準備完了');
        } catch (error) {
            console.error('❌ ゲームロジック初期化エラー:', error);
            throw new Error('ゲームシステムの初期化に失敗しました');
        }

        // 3. UI管理システム
        this.updateLoadingProgress(60, 'ユーザーインターフェース準備中...');
        try {
            // UI Managerは既に初期化済み
            this.systemsReady.ui = true;
            console.log('✅ UI管理システム初期化完了');
        } catch (error) {
            console.error('❌ UI管理システム初期化エラー:', error);
            throw new Error('UIシステムの初期化に失敗しました');
        }

        // 4. オーディオシステム
        this.updateLoadingProgress(80, 'オーディオシステム準備中...');
        try {
            // Audio Managerは既に初期化済み（ユーザーインタラクション待ち）
            this.systemsReady.audio = true;
            console.log('✅ オーディオシステム準備完了');
        } catch (error) {
            console.error('❌ オーディオシステム初期化エラー:', error);
            // オーディオエラーは致命的ではない
            console.warn('オーディオなしで続行します');
        }

        this.updateLoadingProgress(90, '最終調整中...');
        
        // 少し待ってからローディング完了
        await this.sleep(500);
    }

    /**
     * イベントリスナー設定
     */
    async setupEventListeners() {
        // グローバルイベント
        window.addEventListener('error', this.handleGlobalError.bind(this));
        window.addEventListener('unhandledrejection', this.handleUnhandledRejection.bind(this));
        
        // ページ離脱時の処理
        window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));

        // キーボードショートカット
        document.addEventListener('keydown', this.handleKeyboardShortcuts.bind(this));

        // UI イベント統合
        this.setupUIEventIntegration();

        console.log('✅ イベントリスナー設定完了');
    }

    /**
     * UI イベント統合
     */
    setupUIEventIntegration() {
        // ゲームイベントとオーディオの連携
        game.on('gameStarted', () => {
            audioManager.playSceneBGM('game_main');
        });

        game.on('roundResult', (data) => {
            audioManager.playUISFX(data.result === 'win' ? 'player_win' : 
                                  data.result === 'lose' ? 'player_lose' : 'draw');
        });

        game.on('levelUp', () => {
            audioManager.playUISFX('level_up');
        });

        game.on('gameEnded', (result) => {
            audioManager.playEndingBGM(result.endingData.ending_id);
        });

        // UI操作音
        document.addEventListener('click', (e) => {
            if (e.target.matches('button, .menu-btn, .janken-btn, .next-btn, .ending-btn')) {
                audioManager.playUISFX('button_press');
            }
        });
    }

    /**
     * アプリケーション開始
     */
    async startApplication() {
        this.updateLoadingProgress(100, '開始準備完了！');
        
        // ローディング画面フェードアウト
        await this.hideLoadingScreen();
        
        // タイトル画面表示
        await uiManager.showScreen('title');
        
        // タイトルBGM開始
        audioManager.playSceneBGM('title');
        
        this.isInitialized = true;
        
        // デバッグ情報表示
        this.logSystemStatus();
    }

    /**
     * ローディング画面非表示
     */
    async hideLoadingScreen() {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.style.transition = 'opacity 1s ease-out';
            loadingScreen.style.opacity = '0';
            
            await this.sleep(1000);
            
            loadingScreen.remove();
        }
    }

    /**
     * エラー画面表示
     */
    showErrorScreen(error) {
        const errorDiv = document.createElement('div');
        errorDiv.innerHTML = `
            <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                        background: #8B0000; display: flex; flex-direction: column; 
                        justify-content: center; align-items: center; z-index: 1000; 
                        color: white; font-family: sans-serif; text-align: center;">
                <h1 style="font-size: 2rem; margin-bottom: 2rem;">⚠️ エラーが発生しました</h1>
                <p style="font-size: 1.2rem; margin-bottom: 2rem;">${error.message}</p>
                <button onclick="window.location.reload()" 
                        style="background: #FFD700; color: #000; border: none; 
                               padding: 1rem 2rem; border-radius: 10px; 
                               font-size: 1.1rem; cursor: pointer;">
                    再読み込み
                </button>
            </div>
        `;
        document.body.appendChild(errorDiv);
    }

    /**
     * キーボードショートカット処理
     */
    handleKeyboardShortcuts(event) {
        // デバッグ用ショートカット
        if (event.ctrlKey && event.key === '`') {
            this.toggleDebugMode();
            event.preventDefault();
        }

        // 音声切り替え
        if (event.ctrlKey && event.key === 'm') {
            audioManager.toggleMute();
            event.preventDefault();
        }

        // スクリーンショット機能（将来の拡張用）
        if (event.ctrlKey && event.shiftKey && event.key === 'S') {
            this.takeScreenshot();
            event.preventDefault();
        }
    }

    /**
     * デバッグモード切り替え
     */
    toggleDebugMode() {
        if (window.debugMode) {
            this.hideDebugInfo();
            window.debugMode = false;
        } else {
            this.showDebugInfo();
            window.debugMode = true;
        }
    }

    /**
     * デバッグ情報表示
     */
    showDebugInfo() {
        if (document.getElementById('debugPanel')) return;

        const debugPanel = document.createElement('div');
        debugPanel.id = 'debugPanel';
        debugPanel.style.cssText = `
            position: fixed; top: 10px; right: 10px; width: 300px; 
            background: rgba(0,0,0,0.8); color: white; padding: 10px; 
            border-radius: 5px; font-family: monospace; font-size: 12px; 
            z-index: 9999; max-height: 400px; overflow-y: auto;
        `;

        const updateDebugInfo = () => {
            const gameInfo = game.getDebugInfo();
            const audioInfo = audioManager.getDebugInfo();
            
            debugPanel.innerHTML = `
                <h4>🔧 Debug Info</h4>
                <strong>Game State:</strong><br>
                Level: ${gameInfo.gameState.currentLevel}<br>
                Round: ${gameInfo.gameState.currentRound}<br>
                Active: ${gameInfo.gameState.isGameActive}<br>
                <strong>Audio:</strong><br>
                BGM: ${audioInfo.currentBGM || 'None'}<br>
                Cache: ${audioInfo.cacheSize} sounds<br>
                <strong>CSV:</strong><br>
                Cache: ${csvManager.getCacheSize()} files<br>
                <strong>UI:</strong><br>
                Screen: ${uiManager.currentScreen}<br>
                <strong>Performance:</strong><br>
                Memory: ${this.getMemoryInfo()}<br>
                <hr style="margin: 5px 0;">
                <small>Ctrl+` to toggle</small>
            `;
        };

        updateDebugInfo();
        setInterval(updateDebugInfo, 1000);

        document.body.appendChild(debugPanel);
    }

    /**
     * デバッグ情報非表示
     */
    hideDebugInfo() {
        const debugPanel = document.getElementById('debugPanel');
        if (debugPanel) {
            debugPanel.remove();
        }
    }

    /**
     * メモリ情報取得
     */
    getMemoryInfo() {
        if (performance.memory) {
            const used = Math.round(performance.memory.usedJSHeapSize / 1048576);
            return `${used}MB`;
        }
        return 'N/A';
    }

    /**
     * スクリーンショット機能
     */
    takeScreenshot() {
        // HTML2Canvas などのライブラリを使用して実装可能
        console.log('スクリーンショット機能（未実装）');
    }

    /**
     * システム状況ログ
     */
    logSystemStatus() {
        console.log('📊 システム状況:');
        console.log('CSV Manager:', this.systemsReady.csv ? '✅' : '❌');
        console.log('Game Logic:', this.systemsReady.game ? '✅' : '❌');
        console.log('UI Manager:', this.systemsReady.ui ? '✅' : '❌');
        console.log('Audio Manager:', this.systemsReady.audio ? '✅' : '❌');
        
        csvManager.logCacheStatus();
        console.log('Audio Debug:', audioManager.getDebugInfo());
    }

    /**
     * グローバルエラーハンドラ
     */
    handleGlobalError(event) {
        console.error('グローバルエラー:', event.error);
        // 必要に応じてエラーレポート送信
    }

    /**
     * 未処理Promise拒否ハンドラ
     */
    handleUnhandledRejection(event) {
        console.error('未処理Promise拒否:', event.reason);
        event.preventDefault();
    }

    /**
     * ページ離脱前処理
     */
    handleBeforeUnload(event) {
        // ゲーム進行状況の保存
        if (game.gameState.isGameActive) {
            event.preventDefault();
            event.returnValue = 'ゲーム中です。本当に離脱しますか？';
            return event.returnValue;
        }
    }

    /**
     * ユーティリティ: スリープ
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * アプリケーション終了処理
     */
    shutdown() {
        console.log('アプリケーション終了処理...');
        
        // タイマー停止
        game.stopTimer();
        
        // オーディオリソース解放
        audioManager.dispose();
        
        // キャッシュクリア
        csvManager.clearCache();
        audioManager.clearCache();
        
        console.log('✅ アプリケーション終了処理完了');
    }
}

// アプリケーション初期化
document.addEventListener('DOMContentLoaded', async () => {
    // グローバルアプリケーションインスタンス
    window.app = new CinderellaJankenApp();
    
    try {
        await app.start();
    } catch (error) {
        console.error('アプリケーション開始エラー:', error);
    }
});

// ページ離脱時のクリーンアップ
window.addEventListener('beforeunload', () => {
    if (window.app) {
        app.shutdown();
    }
});