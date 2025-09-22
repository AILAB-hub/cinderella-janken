# Contributing to シンデレラじゃんけん

Thank you for your interest in contributing to the Cinderella Janken game! This document provides guidelines for contributing to the project.

## 🎯 Ways to Contribute

### 1. **Game Content** (No coding required!)
- **Translations**: Add new language support by creating translated CSV files
- **Character Art**: Create sprite images for characters and costumes
- **Background Art**: Design scene backgrounds and environments
- **Audio**: Compose BGM tracks and sound effects
- **Story Content**: Write new dialogue, endings, or character interactions

### 2. **Code Improvements**
- Bug fixes and performance optimizations
- New features and game mechanics
- UI/UX enhancements
- Mobile responsiveness improvements
- Accessibility features

### 3. **Documentation**
- Improve README and setup instructions
- Add code comments and documentation
- Create tutorials and guides
- Write development documentation

## 📁 Project Structure

```
📦 cinderella-janken/
├── 📂 data/          # CSV game data (easy to modify!)
├── 📂 src/           # JavaScript source code
├── 📂 css/           # Stylesheets
├── 📂 images/        # Character sprites and backgrounds
├── 📂 audio/         # BGM and sound effects
├── 📄 index.html     # Main game file
└── 📄 README.md      # Project documentation
```

## 🎨 Adding Assets

### Character Images
Place character sprites in appropriate directories:
- `images/characters/cinderella/` - Character costume levels
- `images/characters/godmother/` - Fairy Godmother sprites
- `images/characters/prince/` - Prince character

**Format Requirements:**
- PNG format with transparent background
- 400x600px for characters
- Consistent art style

### Background Images
- Location: `images/backgrounds/`
- Format: JPG or PNG
- Resolution: 1920x1080px recommended
- Scenes: castle, forest, garden, ballroom, cozy room, simple room

### Audio Files
- BGM: `audio/bgm/` (MP3 format, loopable)
- SFX: `audio/sfx/` (WAV or MP3, short duration)
- Volume: Normalized to prevent clipping

## 📝 Modifying Game Content

### CSV Files (No Programming Required!)

The game uses CSV files for all content. You can modify the game by editing these files:

#### Key Files:
- `dialogues.csv` - All character conversations
- `character_levels.csv` - Costume progression and descriptions
- `endings.csv` - Different ending scenarios
- `game_balance.csv` - Difficulty settings and timing
- `difficulty_settings.csv` - AI behavior and challenges

#### CSV Editing Tips:
1. Use a spreadsheet program (Excel, Google Sheets, LibreOffice Calc)
2. Keep the header row intact
3. Don't use commas in text content (use semicolons instead)
4. Test changes by running the game locally

### Adding New Languages

1. Copy existing CSV files
2. Translate text content while keeping IDs the same
3. Create a new language selector in the UI
4. Update character name translations if needed

Example for Japanese to English translation:
```csv
dialogue_id,scene_id,character_id,text,emotion,voice_speed,display_speed,next_dialogue
intro_01,dialogue_intro,godmother,"Hello, Cinderella. Let's use magical janken to make you beautiful!",smile,normal,slow,intro_02
```

## 🐛 Bug Reports

When reporting bugs, please include:

1. **Description**: What went wrong?
2. **Steps to Reproduce**: How can we recreate the issue?
3. **Expected Behavior**: What should have happened?
4. **Environment**: Browser, OS, device type
5. **Screenshots**: If applicable

### Bug Report Template:
```markdown
## Bug Description
Brief description of the issue

## Steps to Reproduce
1. Step one
2. Step two
3. Step three

## Expected Behavior
What should happen

## Actual Behavior
What actually happens

## Environment
- Browser: Chrome 91.0
- OS: Windows 10
- Device: Desktop

## Additional Information
Any other relevant details
```

## 💻 Code Contributions

### Setting Up Development Environment

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/cinderella-janken.git
   cd cinderella-janken
   ```

2. **Start local server**
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Or Node.js
   npx serve .
   ```

3. **Open in browser**
   Navigate to `http://localhost:8000`

### Code Style Guidelines

#### JavaScript
- Use ES6+ features
- Camel case for variables and functions
- Pascal case for classes
- Comprehensive error handling
- JSDoc comments for functions

#### CSS
- Use meaningful class names
- Follow BEM methodology when possible
- Mobile-first responsive design
- Consistent spacing and indentation

#### Example Code Style:
```javascript
/**
 * Handles character transformation animation
 * @param {Object} characterData - Character level data
 * @param {number} newLevel - Target transformation level
 * @returns {Promise} Animation completion promise
 */
async function playTransformationAnimation(characterData, newLevel) {
    try {
        // Implementation here
    } catch (error) {
        console.error('Transformation animation failed:', error);
    }
}
```

### Pull Request Process

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-new-feature
   ```
3. **Make your changes**
4. **Test thoroughly**
5. **Commit with descriptive messages**
   ```bash
   git commit -m "Add magical sparkle effect to transformation"
   ```
6. **Push to your fork**
   ```bash
   git push origin feature/amazing-new-feature
   ```
7. **Create a Pull Request**

### Pull Request Guidelines

#### Title Format:
- `feat: Add new character transformation level`
- `fix: Resolve audio playback issue on mobile`
- `docs: Update installation instructions`
- `style: Improve button hover animations`

#### Description Template:
```markdown
## Changes Made
- List of changes
- Another change

## Testing
- How you tested the changes
- What browsers/devices you tested on

## Screenshots
(If applicable)

## Additional Notes
Any other relevant information
```

## 🌟 Feature Requests

We welcome feature requests! Please use the GitHub Issues template:

1. **Feature Description**: What would you like to see?
2. **Use Case**: Why is this feature important?
3. **Proposed Implementation**: How might this work?
4. **Alternatives**: Are there other ways to achieve this?

## 📋 Development Roadmap

### Current Priorities:
1. **Asset Creation**: Character sprites and backgrounds
2. **Audio Content**: BGM and sound effects
3. **Language Support**: Multiple language translations
4. **Mobile Optimization**: Touch controls and performance

### Future Features:
- Multiplayer mode
- Achievement system
- Character customization
- Story mode expansion
- Voice acting integration

## 🤝 Community Guidelines

- **Be Respectful**: Treat all contributors with kindness
- **Be Constructive**: Provide helpful feedback and suggestions
- **Be Patient**: Remember that contributors volunteer their time
- **Have Fun**: This is a magical game project - enjoy the process!

## 📞 Getting Help

- **GitHub Issues**: For bugs and feature requests
- **Discussions**: For general questions and ideas
- **Discord**: (Coming soon) Real-time chat and collaboration

## 🏆 Recognition

Contributors will be recognized in:
- Project README credits section
- In-game credits screen
- GitHub contributors page
- Special contributor badges

Thank you for helping make シンデレラじゃんけん even more magical! ✨👑