# 🌟 シンデレラじゃんけん (Cinderella Rock-Paper-Scissors) 🌟

A magical transformation rock-paper-scissors game where players help Cinderella transform from rags to riches through winning magical janken matches.

## 📖 Game Overview

**シンデレラじゃんけん** is an innovative twist on the classic rock-paper-scissors game. Unlike traditional "yakyuuken" games, this game focuses on positive transformation - each victory helps Cinderella become more beautiful, progressing through 5 levels of costume changes from tattered clothes to a magnificent princess gown.

### 🎮 Core Features

- **4 Essential Screens**: Title, Dialogue, Main Game, Multi-Ending
- **5-Level Transformation System**: Character progression through costume changes
- **4 Different Endings**: Princess, Lady, Maid, Commoner based on performance
- **CSV-Driven Architecture**: All game data externalized for easy modification
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Rich Audio System**: BGM and sound effects for immersive experience
- **Magical Visual Effects**: Particle systems and transformation animations

## 🎯 Gameplay

1. **Choose Difficulty**: Easy (やさしい), Normal (ふつう), or Hard (むずかしい)
2. **Watch Introduction**: Fairy Godmother explains the magical transformation system
3. **Play Rock-Paper-Scissors**: Win to level up Cinderella's appearance
4. **Manage Time/Rounds**: Complete within time limit or maximum rounds
5. **Reach Your Ending**: 4 different endings based on final level and win rate

### 📊 Ending Conditions

- **🏰 Princess Ending**: Level 5 + 70% win rate
- **💃 Lady Ending**: Level 4 + 50% win rate  
- **👗 Maid Ending**: Level 2-3
- **❤️ Commoner Ending**: Level 1 (focuses on inner beauty)

## 🏗️ Technical Architecture

### Core Systems

1. **CSV Data Management** (`csvManager.js`)
   - 18 CSV files for complete data externalization
   - Caching system for performance
   - Easy modification without code changes

2. **Game Logic** (`gameLogic.js`)
   - Rock-paper-scissors mechanics
   - AI difficulty scaling
   - Character transformation system
   - Statistics tracking

3. **UI Management** (`uiManager.js`)
   - Screen transitions and animations
   - Character sprite management
   - Particle effect system
   - Responsive layout handling

4. **Audio System** (`audioManager.js`)
   - BGM and SFX management
   - Volume controls and muting
   - Scene-based music switching

### 📊 CSV Data Structure

The game uses 18 CSV files for complete data externalization:

- `scenes.csv` - Scene backgrounds, BGM, lighting effects
- `characters.csv` - Character definitions and properties
- `dialogues.csv` - All conversation text with emotions
- `character_levels.csv` - Transformation appearances and effects
- `endings.csv` - Ending conditions and content
- `ui_elements.csv` - Button positions and states
- `game_balance.csv` - Difficulty values and gameplay tuning
- `sound_effects.csv` - Audio file definitions
- `janken_rules.csv` - Rock-paper-scissors logic
- `magic_effects.csv` - Particle effect definitions
- And 8 more files covering UI layouts, animations, fonts, etc.

## 🚀 Setup Instructions

### Prerequisites

- Modern web browser with JavaScript enabled
- Local web server (for file access - browsers block local file:// access)

### Quick Start

1. **Clone/Download** the project files
2. **Set up a local server**:
   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Node.js (if you have it)
   npx serve .
   
   # Using PHP (if you have it)
   php -S localhost:8000
   ```
3. **Open browser** and navigate to `http://localhost:8000`
4. **Enjoy the game!**

### 🎨 Adding Assets

The game currently uses CSS-based placeholder graphics. To add real assets:

#### Character Images
Place character sprite images in:
```
images/characters/cinderella/
├── cinderella_lv1_dress.png (400x600px, transparent background)
├── cinderella_lv1_hair.png
├── cinderella_lv2_dress.png
├── cinderella_lv2_hair.png
├── cinderella_lv2_apron.png
├── ... (continue for levels 3-5)
```

#### Background Images
```
images/backgrounds/
├── castle_night.jpg (1920x1080px)
├── forest_magic.jpg
├── garden_day.jpg
├── ballroom.jpg
├── party_room.jpg
├── cozy_room.jpg
└── simple_room.jpg
```

#### Audio Files
```
audio/
├── bgm/
│   ├── title_theme.mp3
│   ├── game_theme.mp3
│   ├── victory_grand.mp3
│   └── ...
└── sfx/
    ├── click.wav
    ├── magic_sparkle.mp3
    ├── victory.mp3
    └── ...
```

## 🎨 Customization

### Modifying Game Data

All game content can be modified by editing CSV files in the `data/` directory:

- **Change dialogue**: Edit `dialogues.csv`
- **Adjust difficulty**: Modify `game_balance.csv`
- **Add new costumes**: Update `character_levels.csv`
- **Create new endings**: Edit `endings.csv`

### Adding New Languages

Create new dialogue CSV files with translated text while keeping the same structure.

### Difficulty Tuning

Modify `game_balance.csv` to adjust:
- AI win rates per difficulty
- Time limits
- Point requirements
- Bonus values

## 🔧 Development

### Debug Mode

Press `Ctrl + `` (backtick) to toggle debug mode showing:
- Game state information
- Audio system status
- Performance metrics
- CSV cache status

### Additional Controls

- `Ctrl + M`: Toggle audio mute
- `Space`: Advance dialogue (in dialogue scenes)

## 📱 Browser Compatibility

- **Chrome/Edge**: Fully supported
- **Firefox**: Fully supported
- **Safari**: Supported (iOS 12+)
- **Mobile browsers**: Responsive design optimized

## 🎯 Game Design Philosophy

This game inverts the traditional "yakyuuken" concept by focusing on:

1. **Positive Transformation**: Victory leads to beauty and empowerment
2. **Multiple Success Paths**: 4 different "good" endings
3. **Skill and Luck Balance**: Strategic AI with randomness
4. **Accessibility**: Easy to learn, multiple difficulty options
5. **Replayability**: Different endings encourage multiple playthroughs

## 📊 Performance Optimization

- CSV data caching for fast loading
- Particle system with automatic cleanup
- Responsive image loading
- Audio preloading for critical sounds
- Minimal DOM manipulation

## 🛠️ Future Enhancements

Potential additions (modify CSV files to implement):

- **New Characters**: Add prince, stepmother, stepsisters
- **Seasonal Themes**: Holiday-specific costumes and backgrounds
- **Achievement System**: Track player accomplishments
- **Multiplayer Mode**: Local or online competition
- **Mini-Games**: Dress-up, decoration, dancing
- **Voice Acting**: Add character voices

## 📄 License

This project is a demonstration implementation based on the provided specifications. All character and story elements are inspired by the classic Cinderella fairy tale.

## 🎮 Playing Tips

- **Easy Mode**: Perfect for learning the game mechanics
- **Normal Mode**: Balanced challenge for most players  
- **Hard Mode**: Requires strategy and quick thinking
- **Ending Collection**: Try different strategies to see all endings
- **Statistics**: Check your improvement over multiple plays

---

**Created with**: HTML5, CSS3, JavaScript ES6+, CSV data architecture

**Inspired by**: Classic fairy tales and the magic of transformation

Enjoy helping Cinderella achieve her dreams! ✨👑