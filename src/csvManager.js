/**
 * CSV Data Management System
 * シンデレラじゃんけん - CSV管理システム
 * 全ゲームデータの読み込み・管理を行う
 */

class CSVManager {
    constructor() {
        this.cache = new Map();
        this.dataPath = 'data/';
        this.isLoading = false;
        this.loadingPromises = new Map();
    }

    /**
     * CSVファイルを読み込み、キャッシュに保存
     * @param {string} filename - CSVファイル名
     * @returns {Promise<Array>} パースされたCSVデータ
     */
    async loadCSV(filename) {
        // キャッシュから取得
        if (this.cache.has(filename)) {
            return this.cache.get(filename);
        }

        // 既に読み込み中の場合は既存のPromiseを返す
        if (this.loadingPromises.has(filename)) {
            return this.loadingPromises.get(filename);
        }

        // 新しい読み込み処理
        const loadPromise = this._loadCSVFile(filename);
        this.loadingPromises.set(filename, loadPromise);

        try {
            const data = await loadPromise;
            this.cache.set(filename, data);
            this.loadingPromises.delete(filename);
            return data;
        } catch (error) {
            this.loadingPromises.delete(filename);
            console.error(`CSV読み込みエラー: ${filename}`, error);
            return [];
        }
    }

    /**
     * CSVファイルの実際の読み込み処理
     * @private
     */
    async _loadCSVFile(filename) {
        const response = await fetch(`${this.dataPath}${filename}`);
        if (!response.ok) {
            throw new Error(`Failed to load ${filename}: ${response.status}`);
        }
        
        const csvText = await response.text();
        return this.parseCSV(csvText);
    }

    /**
     * CSV文字列をオブジェクト配列にパース
     * @param {string} csvText - CSV文字列
     * @returns {Array<Object>} パースされたデータ
     */
    parseCSV(csvText) {
        const lines = csvText.split('\n').filter(line => line.trim() !== '');
        if (lines.length === 0) return [];

        const headers = lines[0].split(',').map(header => header.trim());
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = this._parseCSVLine(lines[i]);
            if (values.length === 0) continue;

            const row = {};
            headers.forEach((header, index) => {
                row[header] = values[index] ? values[index].trim() : '';
            });
            data.push(row);
        }

        return data;
    }

    /**
     * CSV行をパース（カンマと引用符を適切に処理）
     * @private
     */
    _parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            const nextChar = line[i + 1];

            if (char === '"') {
                if (inQuotes && nextChar === '"') {
                    current += '"';
                    i++; // Skip next quote
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (char === ',' && !inQuotes) {
                result.push(current);
                current = '';
            } else {
                current += char;
            }
        }

        result.push(current);
        return result;
    }

    /**
     * 全CSVファイルを事前に読み込み
     */
    async preloadAllData() {
        const csvFiles = [
            'scenes.csv',
            'characters.csv',
            'dialogues.csv',
            'character_levels.csv',
            'endings.csv',
            'ui_elements.csv',
            'ui_panels.csv',
            'ui_icons.csv',
            'click_areas.csv',
            'ui_animations.csv',
            'ui_fonts.csv',
            'ui_responsive.csv',
            'game_balance.csv',
            'sound_effects.csv',
            'janken_rules.csv',
            'costume_data.csv',
            'magic_effects.csv',
            'difficulty_settings.csv'
        ];

        console.log('CSV データの事前読み込みを開始...');
        
        try {
            await Promise.all(csvFiles.map(file => this.loadCSV(file)));
            console.log('CSV データの事前読み込みが完了しました');
            return true;
        } catch (error) {
            console.error('CSV データの事前読み込みに失敗しました:', error);
            return false;
        }
    }

    // === 各データタイプ専用の取得メソッド ===

    /**
     * シーン情報を取得
     */
    async getScene(sceneId) {
        const scenes = await this.loadCSV('scenes.csv');
        return scenes.find(scene => scene.scene_id === sceneId);
    }

    /**
     * キャラクター情報を取得
     */
    async getCharacter(characterId) {
        const characters = await this.loadCSV('characters.csv');
        return characters.find(char => char.character_id === characterId);
    }

    /**
     * 会話データを取得
     */
    async getDialogue(dialogueId) {
        const dialogues = await this.loadCSV('dialogues.csv');
        return dialogues.find(dialogue => dialogue.dialogue_id === dialogueId);
    }

    /**
     * キャラクターレベル情報を取得
     */
    async getCharacterLevel(characterId, level) {
        const levels = await this.loadCSV('character_levels.csv');
        return levels.find(item => 
            item.character_id === characterId && 
            parseInt(item.level) === level
        );
    }

    /**
     * エンディング情報を取得
     */
    async getEnding(endingId) {
        const endings = await this.loadCSV('endings.csv');
        return endings.find(ending => ending.ending_id === endingId);
    }

    /**
     * 難易度設定を取得
     */
    async getDifficulty(difficultyId) {
        const difficulties = await this.loadCSV('difficulty_settings.csv');
        return difficulties.find(diff => diff.difficulty_id === difficultyId);
    }

    /**
     * じゃんけんルールを取得
     */
    async getJankenRule(playerChoice, opponentChoice) {
        const rules = await this.loadCSV('janken_rules.csv');
        return rules.find(rule => 
            rule.player_choice === playerChoice && 
            rule.opponent_choice === opponentChoice
        );
    }

    /**
     * ゲームバランス値を取得
     */
    async getGameBalance(balanceId, difficulty = 'all') {
        const balances = await this.loadCSV('game_balance.csv');
        const balance = balances.find(item => 
            item.balance_id === balanceId && 
            (item.difficulty === difficulty || item.difficulty === 'all')
        );
        
        if (!balance) return null;

        // 型変換
        switch (balance.value_type) {
            case 'integer':
                return parseInt(balance.base_value);
            case 'float':
                return parseFloat(balance.base_value);
            case 'boolean':
                return balance.base_value === 'true';
            default:
                return balance.base_value;
        }
    }

    /**
     * エンディング条件をチェック
     */
    async determineEnding(finalLevel, winRate, totalRounds) {
        const endings = await this.loadCSV('endings.csv');
        
        // 優先度順にソート
        const sortedEndings = endings.sort((a, b) => 
            parseInt(a.priority) - parseInt(b.priority)
        );

        for (const ending of sortedEndings) {
            const minLevel = parseInt(ending.min_level);
            const maxLevel = parseInt(ending.max_level);
            const minWinRate = parseFloat(ending.min_win_rate);
            const maxWinRate = parseFloat(ending.max_win_rate);

            if (finalLevel >= minLevel && finalLevel <= maxLevel &&
                winRate >= minWinRate && winRate <= maxWinRate) {
                return ending;
            }
        }

        // デフォルトエンディング
        return sortedEndings[sortedEndings.length - 1];
    }

    /**
     * 魔法エフェクトを取得
     */
    async getMagicEffect(effectId) {
        const effects = await this.loadCSV('magic_effects.csv');
        return effects.find(effect => effect.effect_id === effectId);
    }

    /**
     * サウンドエフェクト情報を取得
     */
    async getSoundEffect(soundId) {
        const sounds = await this.loadCSV('sound_effects.csv');
        return sounds.find(sound => sound.sound_id === soundId);
    }

    /**
     * UI要素情報を取得
     */
    async getUIElement(elementId) {
        const elements = await this.loadCSV('ui_elements.csv');
        return elements.find(element => element.element_id === elementId);
    }

    /**
     * キャッシュをクリア
     */
    clearCache() {
        this.cache.clear();
        this.loadingPromises.clear();
        console.log('CSV キャッシュがクリアされました');
    }

    /**
     * キャッシュサイズを取得
     */
    getCacheSize() {
        return this.cache.size;
    }

    /**
     * キャッシュ状況を表示
     */
    logCacheStatus() {
        console.log('CSV キャッシュ状況:');
        for (const [filename, data] of this.cache.entries()) {
            console.log(`  ${filename}: ${data.length} 件のデータ`);
        }
    }
}

// グローバルインスタンス
window.csvManager = new CSVManager();