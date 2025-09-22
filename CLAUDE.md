# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a "Cinderella Janken" (Rock-Paper-Scissors) game project - a magical transformation game where players help Cinderella transform from rags to riches through winning rock-paper-scissors matches. The project is currently in specification phase, with a comprehensive Japanese specification document (`仕様書.txt`) that defines the complete game design.

## Game Concept

- **Genre**: Casual Rock-Paper-Scissors game with transformation mechanics
- **Platform**: Electron-based desktop application
- **Theme**: Cinderella fairy tale with magical transformation elements
- **Target**: All ages, 15-20 minute play sessions

## Architecture Overview

The specification defines a complete game structure built around:

### Core Systems
1. **CSV-Driven Configuration**: All game data externalized to 18 CSV files for easy modification
2. **4 Essential Screens**: Title, Dialogue, Main Game, Multi-Ending
3. **5-Level Transformation System**: Character progression through costume changes
4. **4 Ending Branches**: Different outcomes based on performance

### Key Components
- **Main Game Logic**: Rock-paper-scissors mechanics with AI difficulty scaling
- **Character System**: Cinderella with 5 transformation levels and emotion expressions
- **UI System**: Responsive design with animation effects and particle systems
- **Audio System**: BGM and sound effects tied to game events
- **Save System**: LocalStorage-based progress tracking

### CSV Data Structure
The game uses 18 CSV files for complete data externalization:
- `scenes.csv` - Scene backgrounds, BGM, lighting
- `characters.csv` - Character definitions and scaling
- `dialogues.csv` - All conversation text with emotions
- `character_levels.csv` - Transformation appearances
- `endings.csv` - Ending conditions and content
- `ui_elements.csv` - Button positions and states
- `game_balance.csv` - Difficulty and numerical values
- And 11 more covering animations, sounds, effects, etc.

## Development Commands

Since this is a specification-only project currently, no build commands exist yet. The specification suggests:
- HTML5/CSS3/JavaScript implementation
- Electron for desktop deployment
- No framework dependencies mentioned

## Implementation Notes

### Priority Development Phases
1. **Phase 1**: Basic UI and CSV system
2. **Phase 2**: Game logic and character display
3. **Phase 3**: Animations and audio
4. **Phase 4**: Endings and save system
5. **Phase 5**: Polish and balancing

### Required Features for Success
- 4 complete screens with proper navigation
- 100% CSV externalization of all data
- 4 distinct ending experiences
- Transformation animation system
- Responsive UI design

### File Structure (Planned)
```
/images
  /backgrounds - Scene backgrounds (1920x1080)
  /characters - Character sprites and transformations
  /ui - Buttons, panels, icons, effects
/audio
  /bgm - Background music files
  /sfx - Sound effects and UI sounds
/data
  *.csv - All game configuration files
/src
  - Main game logic and classes
```

When implementing this project, prioritize the CSV data system first as it drives all other components. The specification provides complete sample data structures and relationships between systems.