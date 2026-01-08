// Sudoku Web Game

class SudokuGame {
  constructor() {
    this.board = []
    this.solution = []
    this.selectedCell = null
    this.difficulty = "easy"
    this.mistakes = 0
    this.maxMistakes = 3
    this.timer = 0
    this.timerInterval = null
    this.notesMode = false
    this.history = []
    this.gameOver = false

    this.difficultyLevels = {
      easy: 35,
      medium: 45,
      hard: 55,
    }

    this.init()
  }

  init() {
    this.setupEventListeners()
    this.newGame()
  }

  setupEventListeners() {
    // Difficulty buttons
    document.querySelectorAll(".difficulty-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        document.querySelectorAll(".difficulty-btn").forEach((b) => b.classList.remove("active"))
        e.target.classList.add("active")
        this.difficulty = e.target.dataset.difficulty
        this.newGame()
      })
    })

    // New game button
    document.querySelector(".new-game-btn").addEventListener("click", () => {
      this.newGame()
    })

    // Number pad
    document.querySelectorAll(".num-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const num = parseInt(e.target.dataset.num)
        this.placeNumber(num)
      })
    })

    // Hint button
    document.querySelector(".hint-btn").addEventListener("click", () => {
      this.giveHint()
    })

    // Undo button
    document.querySelector(".undo-btn").addEventListener("click", () => {
      this.undo()
    })

    // Notes button
    document.querySelector(".notes-btn").addEventListener("click", (e) => {
      this.notesMode = !this.notesMode
      e.target.closest(".action-btn").classList.toggle("active", this.notesMode)
    })

    // Keyboard support
    document.addEventListener("keydown", (e) => {
      if (this.gameOver) return

      if (e.key >= "1" && e.key <= "9") {
        this.placeNumber(parseInt(e.key))
      } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
        this.placeNumber(0)
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowRight") {
        this.navigateWithArrows(e.key)
      }
    })

    // Message overlay close
    document.querySelector(".message-btn").addEventListener("click", () => {
      document.querySelector(".message-overlay").style.display = "none"
      this.newGame()
    })
  }

  generateSolvedBoard() {
    const board = Array(9)
      .fill(null)
      .map(() => Array(9).fill(0))

    const isValid = (board, row, col, num) => {
      for (let c = 0; c < 9; c++) {
        if (board[row][c] === num) return false
      }
      for (let r = 0; r < 9; r++) {
        if (board[r][col] === num) return false
      }
      const boxRow = Math.floor(row / 3) * 3
      const boxCol = Math.floor(col / 3) * 3
      for (let r = boxRow; r < boxRow + 3; r++) {
        for (let c = boxCol; c < boxCol + 3; c++) {
          if (board[r][c] === num) return false
        }
      }
      return true
    }

    const solve = (board) => {
      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          if (board[row][col] === 0) {
            const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5)
            for (const num of nums) {
              if (isValid(board, row, col, num)) {
                board[row][col] = num
                if (solve(board)) return true
                board[row][col] = 0
              }
            }
            return false
          }
        }
      }
      return true
    }

    solve(board)
    return board
  }

  createPuzzle(solvedBoard, cellsToRemove) {
    const puzzle = solvedBoard.map((row) =>
      row.map((val) => ({
        value: val,
        fixed: true,
        notes: [],
      })),
    )

    const positions = []
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        positions.push([r, c])
      }
    }

    // Shuffle positions
    for (let i = positions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[positions[i], positions[j]] = [positions[j], positions[i]]
    }

    for (let i = 0; i < cellsToRemove; i++) {
      const [r, c] = positions[i]
      puzzle[r][c] = { value: 0, fixed: false, notes: [] }
    }

    return puzzle
  }

  newGame() {
    this.gameOver = false
    this.mistakes = 0
    this.timer = 0
    this.history = []
    this.selectedCell = null
    this.notesMode = false

    document.querySelector(".notes-btn").closest(".action-btn").classList.remove("active")

    this.solution = this.generateSolvedBoard()
    const cellsToRemove = this.difficultyLevels[this.difficulty]
    this.board = this.createPuzzle(this.solution, cellsToRemove)

    this.renderBoard()
    this.updateMistakes()
    this.startTimer()
    this.updateNumberCounts()
  }

  renderBoard() {
    const boardEl = document.querySelector(".board")
    boardEl.innerHTML = ""

    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const cell = document.createElement("div")
        cell.className = "cell"
        cell.dataset.row = row
        cell.dataset.col = col
        cell.dataset.testid = `cell-${row}-${col}`

        const cellData = this.board[row][col]

        if (cellData.fixed) {
          cell.classList.add("fixed")
          cell.textContent = cellData.value
        } else if (cellData.value > 0) {
          cell.textContent = cellData.value
        } else if (cellData.notes.length > 0) {
          const notesDiv = document.createElement("div")
          notesDiv.className = "notes"
          for (let n = 1; n <= 9; n++) {
            const noteSpan = document.createElement("span")
            noteSpan.textContent = cellData.notes.includes(n) ? n : ""
            notesDiv.appendChild(noteSpan)
          }
          cell.appendChild(notesDiv)
        }

        cell.addEventListener("click", () => this.selectCell(row, col))
        boardEl.appendChild(cell)
      }
    }
  }

  selectCell(row, col) {
    if (this.gameOver) return

    // Remove previous selection highlights
    document.querySelectorAll(".cell").forEach((cell) => {
      cell.classList.remove("selected", "same-number", "same-row-col")
    })

    this.selectedCell = { row, col }
    const selectedValue = this.board[row][col].value

    // Highlight cells
    document.querySelectorAll(".cell").forEach((cell) => {
      const r = parseInt(cell.dataset.row)
      const c = parseInt(cell.dataset.col)

      if (r === row && c === col) {
        cell.classList.add("selected")
      } else if (
        r === row ||
        c === col ||
        (Math.floor(r / 3) === Math.floor(row / 3) && Math.floor(c / 3) === Math.floor(col / 3))
      ) {
        cell.classList.add("same-row-col")
      }

      if (selectedValue > 0 && this.board[r][c].value === selectedValue && !(r === row && c === col)) {
        cell.classList.add("same-number")
      }
    })
  }

  placeNumber(num) {
    if (!this.selectedCell || this.gameOver) return

    const { row, col } = this.selectedCell
    const cellData = this.board[row][col]

    if (cellData.fixed) return

    // Save to history for undo
    this.history.push({
      row,
      col,
      prevValue: cellData.value,
      prevNotes: [...cellData.notes],
    })

    if (this.notesMode && num > 0) {
      // Toggle note
      const noteIndex = cellData.notes.indexOf(num)
      if (noteIndex > -1) {
        cellData.notes.splice(noteIndex, 1)
      } else {
        cellData.notes.push(num)
        cellData.notes.sort((a, b) => a - b)
      }
      cellData.value = 0
    } else {
      cellData.value = num
      cellData.notes = []

      if (num > 0) {
        const cellEl = document.querySelector(`[data-row="${row}"][data-col="${col}"]`)

        if (num !== this.solution[row][col]) {
          // Wrong answer
          this.mistakes++
          this.updateMistakes()
          cellEl.classList.add("error")
          setTimeout(() => cellEl.classList.remove("error"), 300)

          if (this.mistakes >= this.maxMistakes) {
            this.endGame(false)
            return
          }
        } else {
          // Correct answer
          cellEl.classList.add("success")
          setTimeout(() => cellEl.classList.remove("success"), 300)

          // Remove this number from notes in same row/col/box
          this.removeNotesForNumber(row, col, num)
        }
      }
    }

    this.renderBoard()
    this.selectCell(row, col)
    this.updateNumberCounts()

    // Check for win
    if (this.checkWin()) {
      this.endGame(true)
    }
  }

  removeNotesForNumber(row, col, num) {
    // Same row
    for (let c = 0; c < 9; c++) {
      const idx = this.board[row][c].notes.indexOf(num)
      if (idx > -1) this.board[row][c].notes.splice(idx, 1)
    }
    // Same column
    for (let r = 0; r < 9; r++) {
      const idx = this.board[r][col].notes.indexOf(num)
      if (idx > -1) this.board[r][col].notes.splice(idx, 1)
    }
    // Same box
    const boxRow = Math.floor(row / 3) * 3
    const boxCol = Math.floor(col / 3) * 3
    for (let r = boxRow; r < boxRow + 3; r++) {
      for (let c = boxCol; c < boxCol + 3; c++) {
        const idx = this.board[r][c].notes.indexOf(num)
        if (idx > -1) this.board[r][c].notes.splice(idx, 1)
      }
    }
  }

  undo() {
    if (this.history.length === 0 || this.gameOver) return

    const last = this.history.pop()
    this.board[last.row][last.col].value = last.prevValue
    this.board[last.row][last.col].notes = last.prevNotes

    this.renderBoard()
    if (this.selectedCell) {
      this.selectCell(this.selectedCell.row, this.selectedCell.col)
    }
    this.updateNumberCounts()
  }

  giveHint() {
    if (this.gameOver) return

    // Find an empty cell
    const emptyCells = []
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (this.board[r][c].value === 0) {
          emptyCells.push({ row: r, col: c })
        }
      }
    }

    if (emptyCells.length === 0) return

    // Pick a random empty cell
    const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)]
    const correctNum = this.solution[row][col]

    // Save to history
    this.history.push({
      row,
      col,
      prevValue: this.board[row][col].value,
      prevNotes: [...this.board[row][col].notes],
    })

    this.board[row][col].value = correctNum
    this.board[row][col].notes = []

    this.renderBoard()
    this.selectCell(row, col)

    const cellEl = document.querySelector(`[data-row="${row}"][data-col="${col}"]`)
    cellEl.classList.add("hint")
    setTimeout(() => cellEl.classList.remove("hint"), 500)

    this.updateNumberCounts()

    if (this.checkWin()) {
      this.endGame(true)
    }
  }

  navigateWithArrows(key) {
    if (!this.selectedCell) {
      this.selectCell(0, 0)
      return
    }

    let { row, col } = this.selectedCell

    switch (key) {
      case "ArrowUp":
        row = Math.max(0, row - 1)
        break
      case "ArrowDown":
        row = Math.min(8, row + 1)
        break
      case "ArrowLeft":
        col = Math.max(0, col - 1)
        break
      case "ArrowRight":
        col = Math.min(8, col + 1)
        break
    }

    this.selectCell(row, col)
  }

  checkWin() {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (this.board[r][c].value !== this.solution[r][c]) {
          return false
        }
      }
    }
    return true
  }

  endGame(won) {
    this.gameOver = true
    clearInterval(this.timerInterval)

    const overlay = document.querySelector(".message-overlay")
    const title = document.querySelector(".message-title")
    const text = document.querySelector(".message-text")

    if (won) {
      title.textContent = "🎉 Congratulations!"
      text.textContent = `You solved the puzzle in ${this.formatTime(this.timer)}!`
    } else {
      title.textContent = "😔 Game Over"
      text.textContent = "You made too many mistakes. Try again!"
    }

    overlay.style.display = "flex"
  }

  startTimer() {
    clearInterval(this.timerInterval)
    this.timer = 0
    this.updateTimerDisplay()

    this.timerInterval = setInterval(() => {
      this.timer++
      this.updateTimerDisplay()
    }, 1000)
  }

  updateTimerDisplay() {
    document.querySelector(".timer-value").textContent = this.formatTime(this.timer)
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  updateMistakes() {
    document.querySelector(".mistakes-value").textContent = `${this.mistakes}/${this.maxMistakes}`
  }

  updateNumberCounts() {
    const counts = Array(10).fill(0)
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const val = this.board[r][c].value
        if (val > 0) counts[val]++
      }
    }

    document.querySelectorAll(".num-btn").forEach((btn) => {
      const num = parseInt(btn.dataset.num)
      if (num > 0 && counts[num] >= 9) {
        btn.classList.add("disabled")
      } else {
        btn.classList.remove("disabled")
      }
    })
  }
}

// Initialize game when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.sudokuGame = new SudokuGame()
})
