# Minesweeper Clone - Project Roadmap

## ⚠️ IMPORTANT INSTRUCTIONS FOR CLAUDE CODE
- **READ THIS FILE before starting each phase**
- **UPDATE CURRENT_PHASE.md after completing each section**
- **DO NOT skip ahead to future phases without completing current phase requirements**
- **ASK for clarification if any requirement is unclear before proceeding**
- Each phase has specific success criteria that MUST be met before moving forward

---

## Project Overview
A web-based Minesweeper game with guaranteed solvable puzzles (no 50/50 guessing), Firebase backend, and infrastructure for future multiplayer features.

## Technology Stack
- **Frontend**: React with TypeScript (for type safety and maintainability)
- **Styling**: Basic CSS (Tailwind optional, can be enhanced later)
- **Game Logic**: TypeScript
- **Backend**: Firebase (Firestore + Hosting)
- **Build Tool**: Vite (fast development server)

---

## PHASE 1: Core Game Development

### 1.1 Project Setup & Technology Stack
**Status**: Not Started

**Tasks**:
- [ ] Initialize React + TypeScript project with Vite
- [ ] Set up basic project structure:
  ```
  src/
    components/     (UI components)
    game/          (game logic)
    utils/         (helper functions)
    services/      (Firebase services - placeholder for now)
    types/         (TypeScript types)
  ```
- [ ] Install necessary dependencies
- [ ] Create basic HTML structure and minimal CSS
- [ ] Set up Git repository with .gitignore

**Success Criteria**:
- ✅ Project runs locally with `npm run dev`
- ✅ Basic folder structure in place
- ✅ TypeScript configured properly

**Checkpoint**: After completing this section, UPDATE CURRENT_PHASE.md before proceeding.

---

### 1.2 Game Board Implementation
**Status**: Not Started

**Tasks**:
- [ ] Create Board component with grid rendering
- [ ] Create Cell component with states:
  - hidden, revealed, flagged, mine, number (0-8)
- [ ] Implement three difficulty levels:
  - Beginner: 9×9 grid, 10 mines
  - Intermediate: 16×16 grid, 40 mines
  - Expert: 30×16 grid, 99 mines
- [ ] Add difficulty selector UI
- [ ] Implement cell click handlers (left-click reveal, right-click flag)
- [ ] Create basic game state management

**Success Criteria**:
- ✅ Board renders correctly for all three sizes
- ✅ Cells respond to clicks (even if game logic not complete)
- ✅ Can switch between difficulty levels
- ✅ UI is functional (doesn't need to be pretty)

**Checkpoint**: After completing this section, UPDATE CURRENT_PHASE.md before proceeding.

---

### 1.3 Advanced Mine Generation Algorithm
**Status**: Not Started

**⚠️ CRITICAL FEATURE**: This is the most complex part. Take time to implement correctly.

**Tasks**:
- [ ] Implement mine placement algorithm that runs AFTER first click
- [ ] Create board solver/validator algorithm:
  - Implement logical deduction checker
  - Use constraint satisfaction techniques
  - Validate no 50/50 guesses are required
- [ ] Implement these solving techniques for validation:
  - Single point logic (all mines around a number accounted for)
  - Subset/superset logic (constraint reduction)
  - Basic tank solver algorithm for complex scenarios
- [ ] Regenerate board if validation fails (with max attempt limit)
- [ ] Ensure first click opens a clear area (not just a single cell)

**Algorithm Approach**:
1. User clicks first cell
2. Generate random mine positions (avoiding click area)
3. Run solver algorithm to check if board is solvable
4. If any 50/50 guess required, regenerate mines
5. Repeat until valid board found (max 100 attempts, then relax constraints slightly)

**Success Criteria**:
- ✅ Mines only placed after first click
- ✅ First click always opens a safe area
- ✅ Test 100 generated boards - none should require guessing
- ✅ Board generation completes in reasonable time (<2 seconds)
- ✅ Algorithm documented with comments

**Checkpoint**: CRITICAL - Test extensively before proceeding. UPDATE CURRENT_PHASE.md.

---

### 1.4 Core Game Mechanics
**Status**: Not Started

**Tasks**:
- [ ] Implement flood fill algorithm (auto-reveal adjacent cells)
- [ ] Add number calculation (count adjacent mines for each cell)
- [ ] Implement win condition check (all non-mine cells revealed)
- [ ] Implement loss condition (mine revealed)
- [ ] Add game timer that starts on first click
- [ ] Add mine counter (shows remaining mines)
- [ ] Add reset/new game button
- [ ] Handle game over states (win/loss screens)
- [ ] Add flag counter logic

**Success Criteria**:
- ✅ Clicking empty cell reveals adjacent empty cells automatically
- ✅ Numbers display correctly (count adjacent mines)
- ✅ Timer starts on first click, stops on win/loss
- ✅ Win/loss detected correctly
- ✅ Can reset and play multiple games
- ✅ Flagging works and updates mine counter

**Checkpoint**: Game should be fully playable now. UPDATE CURRENT_PHASE.md before proceeding.

---

## PHASE 2: Firebase Integration

### 2.1 Firebase Setup
**Status**: Not Started

**Tasks**:
- [ ] Create Firebase project in Firebase Console
- [ ] Install Firebase SDK
- [ ] Create firebase config file (use environment variables)
- [ ] Initialize Firebase in application
- [ ] Set up Firebase Hosting
- [ ] Configure basic security rules

**Success Criteria**:
- ✅ Firebase project created
- ✅ Firebase SDK integrated
- ✅ Configuration stored securely (not hardcoded)
- ✅ Can connect to Firebase from application

**Checkpoint**: UPDATE CURRENT_PHASE.md before proceeding.

---

### 2.2 Basic Backend Features
**Status**: Not Started

**Tasks**:
- [ ] Implement Firebase Anonymous Authentication
- [ ] Create Firestore structure for user statistics:
  ```
  users/{userId}/
    stats/
      beginner: { gamesPlayed, gamesWon, bestTime }
      intermediate: { gamesPlayed, gamesWon, bestTime }
      expert: { gamesPlayed, gamesWon, bestTime }
  ```
- [ ] Save game results to Firestore on win/loss
- [ ] Display personal best times
- [ ] Optional: Add simple leaderboard

**Success Criteria**:
- ✅ Anonymous auth working
- ✅ Stats persist across sessions
- ✅ Best times saved and displayed
- ✅ Data structure ready for multiplayer expansion

**Checkpoint**: UPDATE CURRENT_PHASE.md before proceeding.

---

### 2.3 Deployment
**Status**: Not Started

**Tasks**:
- [ ] Build production version
- [ ] Deploy to Firebase Hosting
- [ ] Test deployed version
- [ ] Verify all features work on deployed site
- [ ] Document the deployment URL

**Success Criteria**:
- ✅ Site is live and publicly accessible
- ✅ All game features work on deployed version
- ✅ Firebase integration works in production
- ✅ Responsive on mobile/desktop

**Checkpoint**: UPDATE CURRENT_PHASE.md before proceeding.

---

## PHASE 3: Infrastructure for Future Multiplayer

### 3.1 Data Structure Planning
**Status**: Not Started

**Tasks**:
- [ ] Design (but don't fully implement) Firestore schema for multiplayer:
  ```
  gameRooms/{roomId}/
    settings: { difficulty, mode }
    players: { player1, player2, ... }
    boardState: { cells, mines, ... }
    currentTurn: playerId
    status: "waiting" | "active" | "finished"
  ```
- [ ] Create TypeScript interfaces for multiplayer data structures
- [ ] Document multiplayer architecture decisions
- [ ] Add TODO comments where multiplayer code will go

**Success Criteria**:
- ✅ Multiplayer data structures defined
- ✅ Clear documentation of planned features
- ✅ Code structure supports future expansion
- ✅ No breaking changes needed for multiplayer addition

**Checkpoint**: UPDATE CURRENT_PHASE.md before proceeding.

---

### 3.2 Code Architecture for Multiplayer
**Status**: Not Started

**Tasks**:
- [ ] Refactor game logic into separate service layer
- [ ] Create placeholder multiplayer service file
- [ ] Separate UI components from game logic
- [ ] Add hooks for real-time data sync (empty implementations)
- [ ] Structure code to support both single and multiplayer modes
- [ ] Add feature flags for multiplayer (set to false)

**Success Criteria**:
- ✅ Game logic is modular and reusable
- ✅ Clear separation of concerns
- ✅ Multiplayer hooks in place (inactive)
- ✅ Single-player still works perfectly

**Checkpoint**: UPDATE CURRENT_PHASE.md before proceeding.

---

### 3.3 Multiplayer Infrastructure Stubs
**Status**: Not Started

**Tasks**:
- [ ] Create room creation/joining UI (can be disabled)
- [ ] Add player management utilities (basic structure)
- [ ] Set up Firestore listeners structure (commented out)
- [ ] Create multiplayer game mode selector (hidden in UI)
- [ ] Document next steps for multiplayer implementation

**Success Criteria**:
- ✅ Infrastructure code present but inactive
- ✅ Clear path forward for multiplayer features
- ✅ Single-player mode unaffected
- ✅ Documentation explains how to activate multiplayer

**Checkpoint**: UPDATE CURRENT_PHASE.md before proceeding.

---

## PHASE 4: Polish & Testing

### 4.1 UI/UX Improvements
**Status**: Not Started

**Tasks**:
- [ ] Ensure responsive design (mobile, tablet, desktop)
- [ ] Add visual feedback for cell states
- [ ] Improve button styling (minimal but clean)
- [ ] Add simple animations (optional, nice to have)
- [ ] Ensure color scheme is accessible
- [ ] Add keyboard shortcuts (spacebar for flag, etc.)

**Success Criteria**:
- ✅ Works well on mobile devices
- ✅ Clear visual feedback for all interactions
- ✅ Clean, functional appearance
- ✅ Accessible to colorblind users

**Checkpoint**: UPDATE CURRENT_PHASE.md before proceeding.

---

### 4.2 Testing & Bug Fixes
**Status**: Not Started

**Tasks**:
- [ ] Test mine generation extensively (generate 1000 boards, verify all solvable)
- [ ] Test all difficulty levels thoroughly
- [ ] Cross-browser testing (Chrome, Firefox, Safari, Edge)
- [ ] Mobile device testing
- [ ] Test edge cases (corner clicks, rapid clicking, etc.)
- [ ] Fix any discovered bugs
- [ ] Performance testing (ensure smooth gameplay)

**Success Criteria**:
- ✅ No 50/50 situations in extensive testing
- ✅ All features work across browsers
- ✅ No game-breaking bugs
- ✅ Smooth performance on all devices

**Checkpoint**: UPDATE CURRENT_PHASE.md before proceeding.

---

### 4.3 Documentation
**Status**: Not Started

**Tasks**:
- [ ] Write comprehensive README.md:
  - Project description
  - How to run locally
  - How to deploy
  - Technology stack
  - Future plans (multiplayer)
- [ ] Document mine generation algorithm
- [ ] Add code comments to complex logic
- [ ] Create Firebase setup guide
- [ ] Document environment variables needed

**Success Criteria**:
- ✅ README is clear and complete
- ✅ Another developer could set up the project from docs
- ✅ Complex algorithms are well-documented
- ✅ Firebase setup process is documented

**Checkpoint**: UPDATE CURRENT_PHASE.md - PROJECT COMPLETE! 🎉

---

## Final Success Criteria

### Must Have:
- ✅ Game playable on all three difficulty levels
- ✅ Every generated puzzle is solvable through logic alone (NO 50/50 guesses)
- ✅ Deployed and accessible via public Firebase URL
- ✅ Clean, functional UI (simple is fine)
- ✅ Firebase integration working
- ✅ Code structure ready for multiplayer expansion

### Nice to Have (Optional):
- Personal statistics tracking
- Simple leaderboard
- Keyboard shortcuts
- Basic animations

---

## Notes for Claude Code
- **Focus on correctness over perfection** - especially for mine generation
- **Test the mine generation algorithm extensively** - this is the core feature
- **Keep UI simple initially** - HTML/CSS can be enhanced later
- **Don't implement full multiplayer yet** - just prepare the infrastructure
- **Ask questions if any requirement is unclear**
- **Update CURRENT_PHASE.md religiously** - it helps you stay on track
