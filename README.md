# 🧩 Sudoku Web Game

A beautiful, modern Sudoku game for the web with multiple difficulty levels and comprehensive features.

![Web Sudoku](https://img.shields.io/badge/Platform-Web-blue)
![Playwright](https://img.shields.io/badge/E2E%20Tests-33%20Passing-brightgreen)
![Responsive](https://img.shields.io/badge/Responsive-Yes-purple)

## ✨ Features

- 🎯 **Three Difficulty Levels** - Easy, Medium, and Hard
- 🎨 **Modern UI Design** - Beautiful gradients, smooth animations, and responsive layout
- ⏱️ **Timer** - Track how long it takes to solve each puzzle
- ❌ **Mistake Counter** - 3 strikes and you're out!
- 💡 **Hints** - Get help when you're stuck
- ↩️ **Undo** - Made a mistake? Go back!
- ✏️ **Notes Mode** - Add pencil marks to cells
- ⌨️ **Keyboard Support** - Navigate with arrow keys, type numbers directly
- 📱 **Responsive** - Works on desktop and mobile

## 🚀 Quick Start

### Run the Game

```bash
cd sudoku-web

# Install dependencies
bun install

# Start the server
bunx serve -l 3333 .
```

Then open [http://localhost:3333](http://localhost:3333) in your browser.

### Run Tests

```bash
bunx playwright test
```

## 🎮 How to Play

### Mouse/Touch Controls

1. **Select a cell** - Click on any empty cell
2. **Place a number** - Click a number on the number pad (1-9)
3. **Erase** - Click the ⌫ button to clear a cell
4. **Change difficulty** - Click Easy, Medium, or Hard
5. **New Game** - Click "New Game" to start fresh

### Keyboard Controls

| Key                | Action                        |
| ------------------ | ----------------------------- |
| `↑` `↓` `←` `→`    | Navigate between cells        |
| `1` - `9`          | Place number in selected cell |
| `0` or `Backspace` | Clear selected cell           |

### Game Features

| Button       | Description                                         |
| ------------ | --------------------------------------------------- |
| 💡 **Hint**  | Fills one random empty cell with the correct number |
| ↩️ **Undo**  | Reverts your last action                            |
| ✏️ **Notes** | Toggle notes mode to add pencil marks               |

## 📊 Difficulty Levels

| Level      | Empty Cells | Description             |
| ---------- | ----------- | ----------------------- |
| **Easy**   | 35          | Great for beginners     |
| **Medium** | 45          | A moderate challenge    |
| **Hard**   | 55          | For experienced players |

## 🎨 Visual Features

### Cell Highlighting

- **Selected Cell** - Blue border with light blue background
- **Same Row/Column/Box** - Subtle gray highlight
- **Same Number** - Darker highlight for matching numbers
- **Error** - Red background with shake animation
- **Correct** - Pop animation on valid placement
- **Hint** - Yellow pulse animation

### Color Coding

- **Gray text** - Fixed cells (original puzzle)
- **Purple text** - Your entries
- **Red text** - Invalid placements

## 🧪 Testing

The game includes comprehensive E2E tests using Playwright that simulate real user interactions.

### Running Tests

```bash
# Run all tests
bunx playwright test

# Run tests with browser visible
bunx playwright test --headed

# Run specific test file
bunx playwright test tests/sudoku.spec.ts
```

### Test Coverage (33 Tests)

#### Game Initialization

- ✅ Displays game title
- ✅ Shows difficulty buttons
- ✅ Easy selected by default
- ✅ 81 cells rendered
- ✅ Timer starts at 00:00
- ✅ Mistakes counter at 0/3
- ✅ Number pad visible
- ✅ Action buttons visible

#### Difficulty Selection

- ✅ Switch to Medium
- ✅ Switch to Hard
- ✅ Game resets on difficulty change
- ✅ More empty cells on higher difficulty

#### Cell Selection

- ✅ Cell highlights on click
- ✅ Row/column highlighting
- ✅ Selection changes on new click

#### Number Placement

- ✅ Place via number pad
- ✅ Place via keyboard
- ✅ Cannot modify fixed cells
- ✅ Clear with erase button
- ✅ Clear with Backspace

#### Game Mechanics

- ✅ Mistakes increment on wrong answer
- ✅ Undo single action
- ✅ Undo multiple actions
- ✅ Hint fills correct number
- ✅ Timer increments

#### Complete Playthrough

- ✅ Win by completing puzzle
- ✅ Game over on 3 mistakes
- ✅ Play again after winning

#### Keyboard Navigation

- ✅ Arrow key navigation
- ✅ Boundary checks

#### Notes Mode

- ✅ Toggle notes mode

## 📁 Project Structure

```
sudoku-web/
├── index.html           # Game HTML structure
├── styles.css           # Modern CSS styling
├── game.js              # Game logic and UI
├── package.json         # Dependencies
├── playwright.config.ts # Test configuration
├── tests/
│   └── sudoku.spec.ts   # E2E test suite
└── README.md            # This file
```

## 🔧 Technical Details

### Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Flexbox, Grid, Custom Properties, Animations
- **JavaScript** - ES6+ class-based architecture
- **Playwright** - E2E browser testing

### Game Architecture

```javascript
class SudokuGame {
  // State
  board          // 9x9 grid of cells
  solution       // Complete solution for validation
  selectedCell   // Currently selected cell
  difficulty     // easy | medium | hard
  mistakes       // Current mistake count
  timer          // Elapsed seconds
  notesMode      // Notes mode toggle
  history        // Undo stack

  // Core Methods
  generateSolvedBoard()  // Create valid complete board
  createPuzzle()         // Remove cells for puzzle
  placeNumber()          // Handle number input
  checkWin()             // Verify solution
  giveHint()             // Fill random empty cell
  undo()                 // Revert last action
}
```

### Sudoku Generation Algorithm

1. **Initialize** - Create empty 9x9 grid
2. **Solve** - Fill using recursive backtracking with randomization
3. **Remove** - Randomly remove cells based on difficulty
4. **Mark** - Tag remaining cells as "fixed"

## 🎯 Game Rules

1. Fill every row with numbers 1-9 (no duplicates)
2. Fill every column with numbers 1-9 (no duplicates)
3. Fill every 3x3 box with numbers 1-9 (no duplicates)
4. You have 3 chances - 3 wrong answers ends the game
5. Use hints wisely!

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## 📄 License

MIT
