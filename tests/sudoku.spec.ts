import { test, expect } from "@playwright/test"

test.describe("Sudoku Web Game E2E Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
    await page.waitForSelector('[data-testid="sudoku-board"]')
  })

  test.describe("Game Initialization", () => {
    test("should display the game title", async ({ page }) => {
      await expect(page.locator("h1")).toHaveText("Sudoku")
    })

    test("should display difficulty buttons", async ({ page }) => {
      await expect(page.locator('[data-testid="difficulty-easy"]')).toBeVisible()
      await expect(page.locator('[data-testid="difficulty-medium"]')).toBeVisible()
      await expect(page.locator('[data-testid="difficulty-hard"]')).toBeVisible()
    })

    test("should have Easy selected by default", async ({ page }) => {
      await expect(page.locator('[data-testid="difficulty-easy"]')).toHaveClass(/active/)
    })

    test("should display 9x9 board with 81 cells", async ({ page }) => {
      const cells = page.locator(".cell")
      await expect(cells).toHaveCount(81)
    })

    test("should display timer starting at 00:00", async ({ page }) => {
      const timerValue = page.locator('[data-testid="timer-value"]')
      await expect(timerValue).toHaveText("00:00")
    })

    test("should display mistakes counter at 0/3", async ({ page }) => {
      await expect(page.locator('[data-testid="mistakes-value"]')).toHaveText("0/3")
    })

    test("should display number pad with numbers 1-9 and erase", async ({ page }) => {
      const numPad = page.locator('[data-testid="number-pad"]')
      await expect(numPad).toBeVisible()

      for (let i = 1; i <= 9; i++) {
        await expect(page.locator(`.num-btn[data-num="${i}"]`)).toBeVisible()
      }
      await expect(page.locator('[data-testid="erase-btn"]')).toBeVisible()
    })

    test("should display action buttons (Hint, Undo, Notes)", async ({ page }) => {
      await expect(page.locator('[data-testid="hint-btn"]')).toBeVisible()
      await expect(page.locator('[data-testid="undo-btn"]')).toBeVisible()
      await expect(page.locator('[data-testid="notes-btn"]')).toBeVisible()
    })
  })

  test.describe("Difficulty Selection", () => {
    test("should change difficulty to Medium when clicked", async ({ page }) => {
      await page.click('[data-testid="difficulty-medium"]')
      await expect(page.locator('[data-testid="difficulty-medium"]')).toHaveClass(/active/)
      await expect(page.locator('[data-testid="difficulty-easy"]')).not.toHaveClass(/active/)
    })

    test("should change difficulty to Hard when clicked", async ({ page }) => {
      await page.click('[data-testid="difficulty-hard"]')
      await expect(page.locator('[data-testid="difficulty-hard"]')).toHaveClass(/active/)
    })

    test("should reset game when difficulty changes", async ({ page }) => {
      // Wait for timer to advance
      await page.waitForTimeout(1100)
      const timerBefore = await page.locator('[data-testid="timer-value"]').textContent()

      // Change difficulty
      await page.click('[data-testid="difficulty-medium"]')

      // Timer should reset
      await expect(page.locator('[data-testid="timer-value"]')).toHaveText("00:00")
    })

    test("Medium difficulty has more empty cells than Easy", async ({ page }) => {
      // Count empty cells in Easy
      const easyEmptyCells = await page.locator(".cell:not(.fixed)").count()

      // Switch to Medium
      await page.click('[data-testid="difficulty-medium"]')
      await page.waitForTimeout(100)

      const mediumEmptyCells = await page.locator(".cell:not(.fixed)").count()

      expect(mediumEmptyCells).toBeGreaterThan(easyEmptyCells)
    })

    test("Hard difficulty has more empty cells than Medium", async ({ page }) => {
      // Switch to Medium first
      await page.click('[data-testid="difficulty-medium"]')
      await page.waitForTimeout(100)
      const mediumEmptyCells = await page.locator(".cell:not(.fixed)").count()

      // Switch to Hard
      await page.click('[data-testid="difficulty-hard"]')
      await page.waitForTimeout(100)
      const hardEmptyCells = await page.locator(".cell:not(.fixed)").count()

      expect(hardEmptyCells).toBeGreaterThan(mediumEmptyCells)
    })
  })

  test.describe("Cell Selection", () => {
    test("should highlight cell when clicked", async ({ page }) => {
      const cell = page.locator('[data-testid="cell-0-0"]')
      await cell.click()
      await expect(cell).toHaveClass(/selected/)
    })

    test("should highlight same row and column cells", async ({ page }) => {
      // Click on cell at row 4, col 4
      await page.click('[data-testid="cell-4-4"]')

      // Check same row cells are highlighted
      await expect(page.locator('[data-testid="cell-4-0"]')).toHaveClass(/same-row-col/)
      await expect(page.locator('[data-testid="cell-4-8"]')).toHaveClass(/same-row-col/)

      // Check same column cells are highlighted
      await expect(page.locator('[data-testid="cell-0-4"]')).toHaveClass(/same-row-col/)
      await expect(page.locator('[data-testid="cell-8-4"]')).toHaveClass(/same-row-col/)
    })

    test("should change selection when another cell is clicked", async ({ page }) => {
      const cell1 = page.locator('[data-testid="cell-0-0"]')
      const cell2 = page.locator('[data-testid="cell-5-5"]')

      await cell1.click()
      await expect(cell1).toHaveClass(/selected/)

      await cell2.click()
      await expect(cell2).toHaveClass(/selected/)
      await expect(cell1).not.toHaveClass(/selected/)
    })
  })

  test.describe("Number Placement", () => {
    test("should place number in empty cell using number pad", async ({ page }) => {
      // Find an empty cell
      const emptyCell = page.locator(".cell:not(.fixed)").first()
      await emptyCell.click()

      const row = await emptyCell.getAttribute("data-row")
      const col = await emptyCell.getAttribute("data-col")

      // Place a number
      await page.click('.num-btn[data-num="5"]')

      // Check if number was placed (might be correct or incorrect)
      const cellText = await emptyCell.textContent()
      expect(cellText?.trim()).toBe("5")
    })

    test("should place number using keyboard", async ({ page }) => {
      const emptyCell = page.locator(".cell:not(.fixed)").first()
      await emptyCell.click()

      await page.keyboard.press("7")

      const cellText = await emptyCell.textContent()
      expect(cellText?.trim()).toBe("7")
    })

    test("should not modify fixed cells", async ({ page }) => {
      const fixedCell = page.locator(".cell.fixed").first()
      const originalValue = await fixedCell.textContent()

      await fixedCell.click()
      await page.click('.num-btn[data-num="1"]')

      const newValue = await fixedCell.textContent()
      expect(newValue).toBe(originalValue)
    })

    test("should clear cell using erase button", async ({ page }) => {
      const emptyCell = page.locator(".cell:not(.fixed)").first()
      await emptyCell.click()

      // Place a number first
      await page.click('.num-btn[data-num="3"]')
      expect(await emptyCell.textContent()).toBe("3")

      // Erase
      await page.click('[data-testid="erase-btn"]')
      expect((await emptyCell.textContent())?.trim()).toBe("")
    })

    test("should clear cell using Backspace key", async ({ page }) => {
      const emptyCell = page.locator(".cell:not(.fixed)").first()
      await emptyCell.click()

      await page.keyboard.press("4")
      expect(await emptyCell.textContent()).toBe("4")

      await page.keyboard.press("Backspace")
      expect((await emptyCell.textContent())?.trim()).toBe("")
    })
  })

  test.describe("Mistakes Counter", () => {
    test("should increment mistakes when wrong number is placed", async ({ page }) => {
      // Get solution from the game object
      const solution = await page.evaluate(() => {
        return (window as any).sudokuGame.solution
      })

      // Find an empty cell and place wrong number
      const emptyCell = page.locator(".cell:not(.fixed)").first()
      await emptyCell.click()

      const row = parseInt((await emptyCell.getAttribute("data-row")) || "0")
      const col = parseInt((await emptyCell.getAttribute("data-col")) || "0")
      const correctNum = solution[row][col]
      const wrongNum = correctNum === 9 ? 1 : correctNum + 1

      await page.click(`.num-btn[data-num="${wrongNum}"]`)

      await expect(page.locator('[data-testid="mistakes-value"]')).toHaveText("1/3")
    })
  })

  test.describe("Undo Functionality", () => {
    test("should undo last number placement", async ({ page }) => {
      const emptyCell = page.locator(".cell:not(.fixed)").first()
      await emptyCell.click()

      // Place a number
      await page.click('.num-btn[data-num="8"]')
      expect(await emptyCell.textContent()).toBe("8")

      // Undo
      await page.click('[data-testid="undo-btn"]')
      expect((await emptyCell.textContent())?.trim()).toBe("")
    })

    test("should undo multiple actions", async ({ page }) => {
      // Get solution to place correct numbers
      const solution = await page.evaluate(() => {
        return (window as any).sudokuGame.solution
      })

      // Find 3 empty cells
      const emptyCells = page.locator(".cell:not(.fixed)")
      const cell1 = emptyCells.nth(0)
      const cell2 = emptyCells.nth(1)
      const cell3 = emptyCells.nth(2)

      const row1 = parseInt((await cell1.getAttribute("data-row")) || "0")
      const col1 = parseInt((await cell1.getAttribute("data-col")) || "0")
      const row2 = parseInt((await cell2.getAttribute("data-row")) || "0")
      const col2 = parseInt((await cell2.getAttribute("data-col")) || "0")
      const row3 = parseInt((await cell3.getAttribute("data-row")) || "0")
      const col3 = parseInt((await cell3.getAttribute("data-col")) || "0")

      // Place correct numbers in 3 cells
      await cell1.click()
      await page.click(`.num-btn[data-num="${solution[row1][col1]}"]`)

      await cell2.click()
      await page.click(`.num-btn[data-num="${solution[row2][col2]}"]`)

      await cell3.click()
      await page.click(`.num-btn[data-num="${solution[row3][col3]}"]`)

      // Verify values are placed
      expect(await cell3.textContent()).toBe(String(solution[row3][col3]))

      // Undo all 3
      await page.click('[data-testid="undo-btn"]')
      expect((await cell3.textContent())?.trim()).toBe("")

      await page.click('[data-testid="undo-btn"]')
      expect((await cell2.textContent())?.trim()).toBe("")

      await page.click('[data-testid="undo-btn"]')
      expect((await cell1.textContent())?.trim()).toBe("")
    })
  })

  test.describe("Hint Functionality", () => {
    test("should fill an empty cell with correct number when hint is used", async ({ page }) => {
      const emptyCountBefore = await page.locator(".cell:not(.fixed)").filter({ hasText: /^$/ }).count()

      await page.click('[data-testid="hint-btn"]')

      // Wait for hint animation
      await page.waitForTimeout(100)

      // One less empty cell should exist (cell now has value)
      const emptyCountAfter = await page.locator(".cell:not(.fixed)").filter({ hasText: /^$/ }).count()
      expect(emptyCountAfter).toBeLessThan(emptyCountBefore)
    })
  })

  test.describe("Timer", () => {
    test("should increment timer after 1 second", async ({ page }) => {
      await expect(page.locator('[data-testid="timer-value"]')).toHaveText("00:00")

      await page.waitForTimeout(1100)

      await expect(page.locator('[data-testid="timer-value"]')).not.toHaveText("00:00")
    })
  })

  test.describe("New Game", () => {
    test("should reset game when New Game is clicked", async ({ page }) => {
      // Make some changes
      const emptyCell = page.locator(".cell:not(.fixed)").first()
      await emptyCell.click()
      await page.click('.num-btn[data-num="5"]')

      // Wait for timer
      await page.waitForTimeout(1100)

      // Click new game
      await page.click('[data-testid="new-game-btn"]')

      // Timer should reset
      await expect(page.locator('[data-testid="timer-value"]')).toHaveText("00:00")

      // Mistakes should reset
      await expect(page.locator('[data-testid="mistakes-value"]')).toHaveText("0/3")
    })
  })

  test.describe("Complete Game Playthrough", () => {
    test("should complete the puzzle successfully by filling all cells correctly", async ({ page }) => {
      // Get the solution from the game
      const solution = await page.evaluate(() => {
        return (window as any).sudokuGame.solution
      })

      // Get all empty cells and fill them with correct values
      const emptyCells = page.locator(".cell:not(.fixed)")
      const count = await emptyCells.count()

      for (let i = 0; i < count; i++) {
        const cell = emptyCells.nth(i)
        await cell.click()

        const row = parseInt((await cell.getAttribute("data-row")) || "0")
        const col = parseInt((await cell.getAttribute("data-col")) || "0")
        const correctNum = solution[row][col]

        await page.click(`.num-btn[data-num="${correctNum}"]`)
      }

      // Should show congratulations message
      await expect(page.locator('[data-testid="message-overlay"]')).toBeVisible()
      await expect(page.locator('[data-testid="message-title"]')).toContainText("Congratulations")
    })

    test("should show game over when 3 mistakes are made", async ({ page }) => {
      const solution = await page.evaluate(() => {
        return (window as any).sudokuGame.solution
      })

      // Make 3 wrong placements
      const emptyCells = page.locator(".cell:not(.fixed)")

      for (let i = 0; i < 3; i++) {
        const cell = emptyCells.nth(i)
        await cell.click()

        const row = parseInt((await cell.getAttribute("data-row")) || "0")
        const col = parseInt((await cell.getAttribute("data-col")) || "0")
        const correctNum = solution[row][col]
        const wrongNum = correctNum === 9 ? 1 : correctNum + 1

        await page.click(`.num-btn[data-num="${wrongNum}"]`)
      }

      // Should show game over message
      await expect(page.locator('[data-testid="message-overlay"]')).toBeVisible()
      await expect(page.locator('[data-testid="message-title"]')).toContainText("Game Over")
    })

    test("should start new game when Play Again is clicked after winning", async ({ page }) => {
      // Get solution and complete the game
      const solution = await page.evaluate(() => {
        return (window as any).sudokuGame.solution
      })

      const emptyCells = page.locator(".cell:not(.fixed)")
      const count = await emptyCells.count()

      for (let i = 0; i < count; i++) {
        const cell = emptyCells.nth(i)
        await cell.click()

        const row = parseInt((await cell.getAttribute("data-row")) || "0")
        const col = parseInt((await cell.getAttribute("data-col")) || "0")
        const correctNum = solution[row][col]

        await page.click(`.num-btn[data-num="${correctNum}"]`)
      }

      // Wait for message
      await expect(page.locator('[data-testid="message-overlay"]')).toBeVisible()

      // Click Play Again
      await page.click('[data-testid="message-close-btn"]')

      // Message should be hidden
      await expect(page.locator('[data-testid="message-overlay"]')).not.toBeVisible()

      // Game should be reset
      await expect(page.locator('[data-testid="timer-value"]')).toHaveText("00:00")
      await expect(page.locator('[data-testid="mistakes-value"]')).toHaveText("0/3")
    })
  })

  test.describe("Keyboard Navigation", () => {
    test("should navigate with arrow keys", async ({ page }) => {
      // Select initial cell
      await page.click('[data-testid="cell-4-4"]')
      await expect(page.locator('[data-testid="cell-4-4"]')).toHaveClass(/selected/)

      // Press up arrow
      await page.keyboard.press("ArrowUp")
      await expect(page.locator('[data-testid="cell-3-4"]')).toHaveClass(/selected/)

      // Press right arrow
      await page.keyboard.press("ArrowRight")
      await expect(page.locator('[data-testid="cell-3-5"]')).toHaveClass(/selected/)

      // Press down arrow
      await page.keyboard.press("ArrowDown")
      await expect(page.locator('[data-testid="cell-4-5"]')).toHaveClass(/selected/)

      // Press left arrow
      await page.keyboard.press("ArrowLeft")
      await expect(page.locator('[data-testid="cell-4-4"]')).toHaveClass(/selected/)
    })

    test("should not go out of bounds with arrow keys", async ({ page }) => {
      // Select top-left cell
      await page.click('[data-testid="cell-0-0"]')

      // Try to go up and left
      await page.keyboard.press("ArrowUp")
      await page.keyboard.press("ArrowLeft")

      // Should still be at 0,0
      await expect(page.locator('[data-testid="cell-0-0"]')).toHaveClass(/selected/)

      // Select bottom-right cell
      await page.click('[data-testid="cell-8-8"]')

      // Try to go down and right
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("ArrowRight")

      // Should still be at 8,8
      await expect(page.locator('[data-testid="cell-8-8"]')).toHaveClass(/selected/)
    })
  })

  test.describe("Notes Mode", () => {
    test("should toggle notes mode when Notes button is clicked", async ({ page }) => {
      const notesBtn = page.locator('[data-testid="notes-btn"]')

      await notesBtn.click()
      await expect(notesBtn).toHaveClass(/active/)

      await notesBtn.click()
      await expect(notesBtn).not.toHaveClass(/active/)
    })
  })
})
