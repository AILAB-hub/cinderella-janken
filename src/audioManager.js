/**
 * Audio Management System
 * シンデレラじゃんけん - オーディオ管理システム
 * BGMと効果音の再生・管理を行う
 */

class AudioManager {
    constructor() {
        this.bgmPlayer = document.getElementById('bgmPlayer');
        this.sfxPlayer = document.getElementById('sfxPlayer');
        
        this.currentBGM = null;
        this.soundCache = new Map();
        this.isInitialized = false;
        
        this.settings = {
            bgmVolume: 0.7,
            sfxVolume: 0.8,
            isMuted: false,
            isBGMEnabled: true,
            isSFXEnabled: true
        };

        this.loadSettings();
        this.init();
    }

    /**
     * オーディオマネージャー初期化
     */
    async init() {
        try {
            // ユーザーインタラクション後の初期化
            document.addEventListener('click', this.initializeAudio.bind(this), { once: true });
            document.addEventListener('keydown', this.initializeAudio.bind(this), { once: true });
            
            console.log('Audio Manager 初期化完了');
        } catch (error) {
            console.error('Audio Manager 初期化エラー:', error);
        }
    }

    /**
     * オーディオコンテキスト初期化（ユーザーインタラクション後）
     */
    async initializeAudio() {
        if (this.isInitialized) return;

        try {
            // BGMプレイヤー設定
            if (this.bgmPlayer) {
                this.bgmPlayer.volume = this.settings.bgmVolume;
                this.bgmPlayer.loop = true;
            }

            // SFXプレイヤー設定
            if (this.sfxPlayer) {
                this.sfxPlayer.volume = this.settings.sfxVolume;
            }

            // 音声データ事前読み込み
            await this.preloadAudioData();

            this.isInitialized = true;
            console.log('オーディオシステム初期化完了');
        } catch (error) {
            console.error('オーディオ初期化エラー:', error);
        }
    }

    /**
     * 音声データ事前読み込み
     */
    async preloadAudioData() {
        try {
            const soundEffects = await csvManager.loadCSV('sound_effects.csv');
            
            console.log('音声データ事前読み込み開始...');
            
            // 重要な音声のみ事前読み込み
            const prioritySounds = soundEffects.filter(sound => 
                sound.category === 'ui' || sound.trigger_event === 'button_press'
            );

            for (const sound of prioritySounds) {
                await this.preloadSound(sound.file_name);
            }

            console.log('優先音声データ読み込み完了');
        } catch (error) {
            console.error('音声データ事前読み込みエラー:', error);
        }
    }

    /**
     * 個別音声事前読み込み
     */
    async preloadSound(filename) {
        return new Promise((resolve, reject) => {
            const audio = new Audio();
            audio.addEventListener('canplaythrough', () => {
                this.soundCache.set(filename, audio);
                resolve();
            });
            audio.addEventListener('error', reject);
            audio.src = `audio/sfx/${filename}`;
            audio.load();
        });
    }

    /**
     * BGM再生
     */
    async playBGM(soundId, fadeIn = true) {
        if (!this.settings.isBGMEnabled || this.settings.isMuted) {
            return;
        }

        try {
            const soundData = await csvManager.getSoundEffect(soundId);
            if (!soundData || soundData.sound_type !== 'bgm') {
                console.warn(`BGMが見つかりません: ${soundId}`);
                return;
            }

            // 現在のBGMを停止
            if (this.currentBGM) {
                await this.stopBGM(true);
            }

            console.log(`BGM再生: ${soundId}`);

            if (this.bgmPlayer) {
                this.bgmPlayer.src = `audio/bgm/${soundData.file_name}`;
                this.bgmPlayer.volume = fadeIn ? 0 : parseFloat(soundData.volume) * this.settings.bgmVolume;
                this.bgmPlayer.loop = soundData.loop === 'true';

                await this.bgmPlayer.play();
                this.currentBGM = soundId;

                // フェードイン
                if (fadeIn) {
                    await this.fadeVolume(
                        this.bgmPlayer, 
                        0, 
                        parseFloat(soundData.volume) * this.settings.bgmVolume,
                        parseInt(soundData.fade_in) || 1000
                    );
                }
            }
        } catch (error) {
            console.error(`BGM再生エラー (${soundId}):`, error);
        }
    }

    /**
     * BGM停止
     */
    async stopBGM(fadeOut = true) {
        if (!this.bgmPlayer || !this.currentBGM) return;

        try {
            if (fadeOut) {
                await this.fadeVolume(this.bgmPlayer, this.bgmPlayer.volume, 0, 1000);
            }

            this.bgmPlayer.pause();
            this.bgmPlayer.currentTime = 0;
            this.currentBGM = null;

            console.log('BGM停止');
        } catch (error) {
            console.error('BGM停止エラー:', error);
        }
    }

    /**
     * 効果音再生
     */
    async playSFX(soundId) {
        if (!this.settings.isSFXEnabled || this.settings.isMuted) {
            return;
        }

        try {
            const soundData = await csvManager.getSoundEffect(soundId);
            if (!soundData || soundData.sound_type !== 'sfx') {
                console.warn(`効果音が見つかりません: ${soundId}`);
                return;
            }

            console.log(`効果音再生: ${soundId}`);

            // キャッシュから取得または新規作成
            let audio = this.soundCache.get(soundData.file_name);
            
            if (!audio) {
                audio = new Audio(`audio/sfx/${soundData.file_name}`);
                this.soundCache.set(soundData.file_name, audio);
            }

            // 音量設定
            audio.volume = parseFloat(soundData.volume) * this.settings.sfxVolume;
            
            // 再生位置リセット
            audio.currentTime = 0;
            
            await audio.play();

        } catch (error) {
            console.error(`効果音再生エラー (${soundId}):`, error);
        }
    }

    /**
     * UI効果音再生（頻繁に使用される音）
     */
    async playUISFX(eventType) {
        const soundMap = {
            'button_press': 'button_click',
            'text_advance': 'dialogue_beep',
            'player_win': 'victory_fanfare',
            'player_lose': 'defeat_sound',
            'level_up': 'transformation'
        };

        const soundId = soundMap[eventType];
        if (soundId) {
            await this.playSFX(soundId);
        }
    }

    /**
     * シーン別BGM再生
     */
    async playSceneBGM(sceneId) {
        const sceneData = await csvManager.getScene(sceneId);
        if (sceneData && sceneData.bgm_file) {
            // BGMファイル名からsound_idを特定
            const bgmId = sceneData.bgm_file.replace('.mp3', '').replace('_', '_bgm');
            await this.playBGM(bgmId);
        }
    }

    /**
     * エンディング別BGM再生
     */
    async playEndingBGM(endingId) {
        const bgmId = `${endingId}_bgm`;
        await this.playBGM(bgmId);
    }

    /**
     * ボリュームフェード
     */
    async fadeVolume(audioElement, startVolume, endVolume, duration) {
        return new Promise(resolve => {
            const steps = 50;
            const stepDuration = duration / steps;
            const volumeStep = (endVolume - startVolume) / steps;
            
            let currentStep = 0;
            
            const fadeInterval = setInterval(() => {
                currentStep++;
                const newVolume = startVolume + (volumeStep * currentStep);
                
                audioElement.volume = Math.max(0, Math.min(1, newVolume));
                
                if (currentStep >= steps) {
                    clearInterval(fadeInterval);
                    audioElement.volume = endVolume;
                    resolve();
                }
            }, stepDuration);
        });
    }

    /**
     * BGM音量設定
     */
    setBGMVolume(volume) {
        this.settings.bgmVolume = Math.max(0, Math.min(1, volume));
        if (this.bgmPlayer) {
            this.bgmPlayer.volume = this.settings.bgmVolume;
        }
        this.saveSettings();
    }

    /**
     * 効果音音量設定
     */
    setSFXVolume(volume) {
        this.settings.sfxVolume = Math.max(0, Math.min(1, volume));
        this.saveSettings();
    }

    /**
     * ミュート切り替え
     */
    toggleMute() {
        this.settings.isMuted = !this.settings.isMuted;
        
        if (this.settings.isMuted) {
            if (this.bgmPlayer) this.bgmPlayer.volume = 0;
        } else {
            if (this.bgmPlayer) this.bgmPlayer.volume = this.settings.bgmVolume;
        }
        
        this.saveSettings();
        return this.settings.isMuted;
    }

    /**
     * BGM有効/無効切り替え
     */
    toggleBGM() {
        this.settings.isBGMEnabled = !this.settings.isBGMEnabled;
        
        if (!this.settings.isBGMEnabled && this.currentBGM) {
            this.stopBGM(false);
        }
        
        this.saveSettings();
        return this.settings.isBGMEnabled;
    }

    /**
     * 効果音有効/無効切り替え
     */
    toggleSFX() {
        this.settings.isSFXEnabled = !this.settings.isSFXEnabled;
        this.saveSettings();
        return this.settings.isSFXEnabled;
    }

    /**
     * 設定保存
     */
    saveSettings() {
        try {
            localStorage.setItem('cinderellaJankenAudioSettings', JSON.stringify(this.settings));
        } catch (error) {
            console.error('オーディオ設定保存エラー:', error);
        }
    }

    /**
     * 設定読み込み
     */
    loadSettings() {
        try {
            const saved = localStorage.getItem('cinderellaJankenAudioSettings');
            if (saved) {
                this.settings = { ...this.settings, ...JSON.parse(saved) };
            }
        } catch (error) {
            console.error('オーディオ設定読み込みエラー:', error);
        }
    }

    /**
     * クロスフェード（BGM間の滑らかな切り替え）
     */
    async crossfadeBGM(newSoundId, duration = 2000) {
        if (!this.currentBGM) {
            await this.playBGM(newSoundId);
            return;
        }

        const oldPlayer = this.bgmPlayer;
        const newPlayer = new Audio();
        
        try {
            const soundData = await csvManager.getSoundEffect(newSoundId);
            if (!soundData) return;

            newPlayer.src = `audio/bgm/${soundData.file_name}`;
            newPlayer.volume = 0;
            newPlayer.loop = soundData.loop === 'true';

            await newPlayer.play();

            // クロスフェード実行
            await Promise.all([
                this.fadeVolume(oldPlayer, oldPlayer.volume, 0, duration),
                this.fadeVolume(newPlayer, 0, parseFloat(soundData.volume) * this.settings.bgmVolume, duration)
            ]);

            // 古いプレイヤー停止
            oldPlayer.pause();
            oldPlayer.currentTime = 0;

            // 新しいプレイヤーをメインに設定
            this.bgmPlayer = newPlayer;
            this.currentBGM = newSoundId;

            console.log(`BGMクロスフェード完了: ${newSoundId}`);
        } catch (error) {
            console.error('BGMクロスフェードエラー:', error);
        }
    }

    /**
     * 環境音再生
     */
    async playAmbientSound(sceneId) {
        const sceneData = await csvManager.getScene(sceneId);
        if (sceneData && sceneData.ambient_sound && sceneData.ambient_sound !== 'none') {
            // 環境音の実装
            console.log(`環境音再生: ${sceneData.ambient_sound}`);
        }
    }

    /**
     * オーディオ設定取得
     */
    getSettings() {
        return { ...this.settings };
    }

    /**
     * デバッグ情報取得
     */
    getDebugInfo() {
        return {
            isInitialized: this.isInitialized,
            currentBGM: this.currentBGM,
            cacheSize: this.soundCache.size,
            settings: this.settings,
            bgmPlayerState: this.bgmPlayer ? {
                src: this.bgmPlayer.src,
                volume: this.bgmPlayer.volume,
                paused: this.bgmPlayer.paused,
                currentTime: this.bgmPlayer.currentTime
            } : null
        };
    }

    /**
     * キャッシュクリア
     */
    clearCache() {
        this.soundCache.clear();
        console.log('オーディオキャッシュをクリアしました');
    }

    /**
     * リソース解放
     */
    dispose() {
        this.stopBGM(false);
        this.clearCache();
        
        if (this.bgmPlayer) {
            this.bgmPlayer.src = '';
        }
        if (this.sfxPlayer) {
            this.sfxPlayer.src = '';
        }
        
        console.log('AudioManager リソース解放完了');
    }
}

// グローバルオーディオマネージャーインスタンス
window.audioManager = new AudioManager();