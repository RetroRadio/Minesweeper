# Minesweeper Solver Algorithm Specification

## ⚠️ CRITICAL: This algorithm MUST be implemented correctly

The core feature of this Minesweeper game is that **every board is solvable through logic alone**. This document provides a detailed specification for implementing the board validator/solver.

---

## Overview

When generating a board:
1. Place mines randomly (after first click, avoiding first click area)
2. **Run the solver algorithm on the board**
3. If the solver can complete the board using only logic → Board is VALID ✅
4. If the solver gets stuck and requires a guess → Board is INVALID ❌, regenerate
5. Repeat until valid board found (max 100 attempts)

---

## The Solver Algorithm

The solver must simulate a human player using only logical deduction. It should NOT use backtracking, brute force, or probability unless those are the only options (which means the board is invalid).

### Algorithm Structure

```
function isBoardSolvable(board, mines):
    knownSafeCells = set of revealed cells
    knownMineCells = set of mine positions (for validation only)
    uncertainCells = set of all unrevealed cells
    
    while uncertainCells is not empty:
        madeProgress = false
        
        # Try each solving technique in order
        if applySinglePointLogic():
            madeProgress = true
            continue
            
        if applySubsetReduction():
            madeProgress = true
            continue
            
        if applyTankSolver():
            madeProgress = true
            continue
        
        # If no technique made progress, board requires guessing
        if not madeProgress:
            return false  # BOARD IS INVALID
    
    return true  # BOARD IS VALID
```

---

## Solving Techniques (In Order of Complexity)

### 1. Single Point Logic (Simple Deduction)

This is the most basic technique. For each revealed number cell:

**Rule 1: All Mines Identified**
- If (number of adjacent unrevealed cells) == (cell's number - number of adjacent flags)
- Then: All remaining unrevealed adjacent cells are mines
- Mark them as mines

**Rule 2: All Mines Accounted For**
- If (number of adjacent flags) == (cell's number)
- Then: All remaining unrevealed adjacent cells are safe
- Mark them as safe and reveal them

**Example:**
```
? ? ?
? 2 ?    The 2 has exactly 2 unrevealed neighbors
1 ▓ 1    → Both ? cells must be mines

? 2 ?
? ▓ ?    The 2 has 1 flag and 2 unrevealed neighbors
? 1 ?    → The remaining 2 ? cells are safe
```

**Implementation:**
```javascript
function applySinglePointLogic(board, knownSafe, knownMines, uncertain) {
    let madeProgress = false;
    
    for each revealed cell with number N:
        adjacentCells = getAdjacentCells(cell)
        adjacentMines = adjacentCells that are in knownMines
        adjacentUncertain = adjacentCells that are in uncertain
        adjacentSafe = adjacentCells that are in knownSafe
        
        minesNeeded = N - adjacentMines.length
        
        // Rule 1: All remaining cells must be mines
        if (adjacentUncertain.length == minesNeeded and minesNeeded > 0):
            for each cell in adjacentUncertain:
                knownMines.add(cell)
                uncertain.remove(cell)
                madeProgress = true
        
        // Rule 2: All mines found, rest are safe
        if (minesNeeded == 0 and adjacentUncertain.length > 0):
            for each cell in adjacentUncertain:
                knownSafe.add(cell)
                uncertain.remove(cell)
                revealCell(cell)  // This may create new numbers to analyze
                madeProgress = true
    
    return madeProgress
}
```

---

### 2. Subset Reduction (Intermediate Logic)

This technique compares constraints from multiple cells to find hidden deductions.

**Rule: Subset Elimination**
- If cell A says "X of these cells are mines"
- And cell B says "Y of a larger set (containing A's set) are mines"
- Then: (Y - X) mines are in (B's set - A's set)

**Example:**
```
? ? ? ?
2 2 1 ?    Cell 1: "2 mines in {A,B,C}"
▓ A B C    Cell 2: "2 mines in {A,B,C,D}"
           Cell 3: "1 mine in {B,C,D}"
           
Analysis:
- Cell 1 says: 2 mines in {A,B,C}
- Cell 3 says: 1 mine in {B,C,D}
- Since {B,C} is shared, and cell 3 only needs 1 mine total in a bigger set
- This means: If 2 mines are in {A,B,C}, then A must be a mine (otherwise we'd need 2 in {B,C} which contradicts cell 3)
```

**Implementation:**
```javascript
function applySubsetReduction(board, knownSafe, knownMines, uncertain) {
    let madeProgress = false;
    
    // Get all constraints (number cells with uncertain neighbors)
    constraints = []
    for each revealed cell with number N:
        adjacentUncertain = getAdjacentCells(cell) that are in uncertain
        adjacentMines = getAdjacentCells(cell) that are in knownMines
        if adjacentUncertain.length > 0:
            minesNeeded = N - adjacentMines.length
            constraints.push({cells: adjacentUncertain, minesNeeded: minesNeeded})
    
    // Compare each pair of constraints
    for each constraint A:
        for each constraint B:
            if A == B: continue
            
            // Check if A's cells are a subset of B's cells
            if A.cells is subset of B.cells:
                // Cells only in B
                onlyInB = B.cells - A.cells
                minesInOnlyB = B.minesNeeded - A.minesNeeded
                
                // If all cells in onlyInB must be mines
                if onlyInB.length == minesInOnlyB and minesInOnlyB > 0:
                    for each cell in onlyInB:
                        knownMines.add(cell)
                        uncertain.remove(cell)
                        madeProgress = true
                
                // If no mines can be in onlyInB
                if minesInOnlyB == 0 and onlyInB.length > 0:
                    for each cell in onlyInB:
                        knownSafe.add(cell)
                        uncertain.remove(cell)
                        revealCell(cell)
                        madeProgress = true
    
    return madeProgress
}
```

---

### 3. Tank Solver (Advanced Logic)

This is the most complex technique. It uses constraint satisfaction and considers all possible mine configurations.

**Algorithm:**
1. Identify all "boundary" cells (uncertain cells adjacent to revealed numbers)
2. Generate all possible mine configurations for these boundary cells
3. Filter configurations that satisfy all number constraints
4. Find cells that are mines in ALL valid configurations → mark as mines
5. Find cells that are safe in ALL valid configurations → mark as safe

**Example:**
```
? ? ?
1 ? 1    The middle ? could be a mine or safe
? ? ?    But analyzing all configurations of the surrounding ?'s
         might reveal that certain corner cells MUST be mines/safe

After generating all valid configurations:
- If cell X is a mine in 100% of valid configs → X is definitely a mine
- If cell X is safe in 100% of valid configs → X is definitely safe
- If cell X varies between configs → Cannot determine yet (but may not be a 50/50)
```

**Implementation:**
```javascript
function applyTankSolver(board, knownSafe, knownMines, uncertain) {
    let madeProgress = false;
    
    // Step 1: Find boundary (uncertain cells adjacent to numbers)
    boundary = new Set()
    for each revealed cell with number N:
        for each adjacentCell in getAdjacentCells(cell):
            if adjacentCell in uncertain:
                boundary.add(adjacentCell)
    
    if boundary.length == 0:
        return false
    
    // Limit tank solver to reasonable boundary size
    if boundary.length > 20:
        // Too complex, try a smaller region or skip
        return false
    
    // Step 2: Generate all possible mine configurations
    boundaryArray = Array.from(boundary)
    totalMines = count of total mines on board - knownMines.length
    maxMinesInBoundary = min(totalMines, boundary.length)
    
    validConfigurations = []
    
    // Try all combinations of mine placements in boundary
    for mineCount from 0 to maxMinesInBoundary:
        for each combination of mineCount cells from boundaryArray:
            config = {mines: combination, safe: boundaryArray - combination}
            
            // Step 3: Check if this configuration satisfies all constraints
            if isValidConfiguration(config, board):
                validConfigurations.push(config)
    
    if validConfigurations.length == 0:
        // No valid configurations - board might be invalid
        return false
    
    // Step 4: Find cells that are mines/safe in ALL configurations
    for each cell in boundaryArray:
        mineInAll = true
        safeInAll = true
        
        for each config in validConfigurations:
            if cell not in config.mines:
                mineInAll = false
            if cell not in config.safe:
                safeInAll = false
        
        if mineInAll:
            knownMines.add(cell)
            uncertain.remove(cell)
            madeProgress = true
        else if safeInAll:
            knownSafe.add(cell)
            uncertain.remove(cell)
            revealCell(cell)
            madeProgress = true
    
    return madeProgress
}

function isValidConfiguration(config, board):
    // Check if this mine placement satisfies all revealed numbers
    for each revealed cell with number N:
        adjacentCells = getAdjacentCells(cell)
        mineCount = 0
        
        for each adjCell in adjacentCells:
            if adjCell in config.mines or adjCell in knownMines:
                mineCount++
        
        if mineCount != N:
            return false  // This configuration violates a constraint
    
    return true
```

---

## Complete Validation Function

```javascript
function validateBoard(board, minePositions, firstClickPosition) {
    // Initialize solver state
    knownSafe = new Set([firstClickPosition])
    knownMines = new Set()  // Don't use actual mine positions - solver shouldn't know
    uncertain = new Set(all cells except firstClickPosition)
    
    // Reveal first click and surrounding area (flood fill empty cells)
    revealCell(firstClickPosition)
    while (there are cells to reveal):
        // Auto-reveal creates more known safe cells and numbers
        processRevealedCells()
    
    // Main solving loop
    maxIterations = 1000  // Prevent infinite loops
    iterations = 0
    
    while (uncertain.length > 0 and iterations < maxIterations):
        iterations++
        madeProgress = false
        
        // Try techniques in order of efficiency
        if applySinglePointLogic(board, knownSafe, knownMines, uncertain):
            madeProgress = true
            continue
        
        if applySubsetReduction(board, knownSafe, knownMines, uncertain):
            madeProgress = true
            continue
        
        if applyTankSolver(board, knownSafe, knownMines, uncertain):
            madeProgress = true
            continue
        
        // No technique made progress - board requires guessing
        if not madeProgress:
            console.log("Board requires guessing - regenerating")
            console.log(`Uncertain cells remaining: ${uncertain.size}`)
            return false  // INVALID BOARD
    
    // Check if we successfully identified all mines
    if knownSafe.size + minePositions.length == totalCells:
        console.log("Board is solvable!")
        return true  // VALID BOARD
    
    return false  // Something went wrong
}
```

---

## Testing the Solver

### Test 1: Simple Board
Create a board with obvious patterns and verify solver completes it.

### Test 2: Complex Board
Create a board with subset reduction scenarios.

### Test 3: Known 50/50 Patterns
Create boards with known 50/50 patterns and verify the solver rejects them:

```
? ? ?
? 2 ?   This is a classic 50/50
? ? ?   (with appropriate surrounding context)
```

### Test 4: Mass Generation
```javascript
function testSolverAccuracy() {
    validBoards = 0
    invalidBoards = 0
    
    for i from 1 to 100:
        board = generateRandomBoard()
        if validateBoard(board):
            validBoards++
            // Manually verify a few of these are actually solvable
        else:
            invalidBoards++
    
    console.log(`Valid: ${validBoards}, Invalid: ${invalidBoards}`)
    
    // Should see a mix - if validBoards is 100, solver might be too lenient
    // If validBoards is 0, solver might be too strict or broken
}
```

---

## Common Mistakes to Avoid

### ❌ Mistake 1: Using Mine Positions in Solver
```javascript
// WRONG - solver shouldn't know where mines actually are
if (cell.isMine) {
    knownMines.add(cell)
}
```

The solver must deduce mine positions using ONLY the numbers visible on revealed cells.

### ❌ Mistake 2: Only Using Single Point Logic
Single point logic is not sufficient. You MUST implement subset reduction and tank solver.

### ❌ Mistake 3: Not Regenerating on Failure
```javascript
// WRONG
if (!validateBoard(board)) {
    return board  // Returns unsolvable board
}

// CORRECT
attempts = 0
while (attempts < 100) {
    board = generateBoard()
    if (validateBoard(board)) {
        return board
    }
    attempts++
}
```

### ❌ Mistake 4: Infinite Loops
Always have a maximum iteration count in your solving loop.

### ❌ Mistake 5: Tank Solver on Entire Board
Don't try to run tank solver on all uncertain cells - limit to boundary cells adjacent to numbers.

---

## Debugging Tips

### Add Logging
```javascript
console.log("Applying single point logic...")
console.log(`Made progress: ${progress}, Uncertain cells: ${uncertain.size}`)
console.log(`Known mines: ${knownMines.size}, Known safe: ${knownSafe.size}`)
```

### Visualize the Solver
Create a function to print the board state as the solver runs:
```
S = Safe (known)
M = Mine (deduced)
? = Uncertain
1-8 = Revealed numbers
```

### Manual Verification
After generating a board, play it yourself to verify it doesn't require guessing.

---

## Success Criteria

- [ ] Solver correctly applies single point logic
- [ ] Solver correctly applies subset reduction
- [ ] Solver correctly applies tank solver
- [ ] Solver rejects boards with 50/50 patterns
- [ ] Can generate 100 boards where all are solvable
- [ ] Manually verified several generated boards are solvable
- [ ] No infinite loops or crashes
- [ ] Board generation completes in reasonable time (<5 seconds)

---

## Final Note

This is the HARDEST part of the project. Take your time. Test extensively. The entire game's value depends on this algorithm working correctly.

If you're stuck, break it down:
1. First implement single point logic and test it
2. Then add subset reduction and test it
3. Finally add tank solver and test it
4. Then test the complete system

Don't move on until this is working perfectly.
