# Multiplayer Architecture Plan

This document outlines the architecture and implementation plan for multiplayer Minesweeper features. The infrastructure is prepared but not yet implemented.

## Overview

The multiplayer feature will allow players to play Minesweeper together in three different modes:
1. **Cooperative** - Players work together to solve the same board
2. **Competitive** - Players race to reveal more cells correctly
3. **Turn-Based** - Players take turns revealing cells

## Data Structures (Implemented in types/index.ts)

### GameRoom
The central data structure for a multiplayer game:
```typescript
interface GameRoom {
  roomId: string;              // Unique room identifier
  settings: GameRoomSettings;   // Game configuration
  players: Record<string, MultiplayerPlayer>; // Connected players
  boardState: {...};           // Shared board state
  currentTurn?: string;        // For turn-based mode
  status: RoomStatus;          // waiting | active | finished
  startedAt?: number;          // Game start timestamp
  finishedAt?: number;         // Game end timestamp
  winner?: string;             // Winner's userId
}
```

### Game Modes
- **Cooperative**: All players share the same goal, work together
- **Competitive**: Players earn points for correct reveals, highest score wins
- **Turn-Based**: Players alternate turns revealing cells

## Firestore Schema

### Game Rooms Collection
```
gameRooms/{roomId}/
  settings/
    difficulty: "beginner" | "intermediate" | "expert"
    mode: "cooperative" | "competitive" | "turnBased"
    maxPlayers: number
    isPrivate: boolean
    createdBy: userId
    createdAt: timestamp

  players/{playerId}/
    userId: string
    username: string
    isReady: boolean
    score: number (for competitive)
    joinedAt: timestamp

  boardState/
    cells: Cell[][]
    revealedCells: ["row,col", ...]
    flaggedCells: ["row,col", ...]

  currentTurn: userId (for turn-based)
  status: "waiting" | "active" | "finished"
  startedAt: timestamp
  finishedAt: timestamp
  winner: userId
```

### Real-time Updates
Use Firestore real-time listeners to sync game state across all players:
- `onSnapshot(gameRooms/{roomId})` - Listen to room changes
- `onSnapshot(gameRooms/{roomId}/players)` - Listen to player changes
- Update local state when remote changes detected

## Implementation Plan

### Phase 1: Room Management
1. Create room creation UI
2. Implement room joining (via room code)
3. Add player list display
4. Implement ready/unready system
5. Add room leaving functionality

### Phase 2: Game Synchronization
1. Sync board generation across all players
2. Implement real-time cell reveal sync
3. Sync flag placement
4. Handle player disconnections gracefully

### Phase 3: Game Modes
1. **Cooperative Mode**:
   - Shared board, shared goal
   - Any player can reveal/flag
   - All win or lose together

2. **Competitive Mode**:
   - Shared board, individual scores
   - Points for correct reveals
   - Penalties for hitting mines
   - Highest score wins

3. **Turn-Based Mode**:
   - Players alternate turns
   - Timer per turn (optional)
   - Turn passes on incorrect reveal

### Phase 4: Features
- Room chat
- Spectator mode
- Replay system
- Leaderboards for multiplayer
- Achievements

## Code Structure

### Services
- `multiplayerService.ts` - Room management, player management
- `realtimeService.ts` - Firestore listeners and sync
- `gameLogic.ts` - Refactored game logic (reusable for single/multi)

### Components
- `RoomBrowser.tsx` - List and join rooms
- `RoomLobby.tsx` - Waiting room before game starts
- `PlayerList.tsx` - Display connected players
- `MultiplayerGameBoard.tsx` - Board with multiplayer features

### Hooks
- `useGameRoom(roomId)` - Hook for room state
- `useRealTimeSync(roomId)` - Hook for real-time updates
- `useMultiplayerGame()` - Hook for multiplayer game logic

## Security Considerations

### Firestore Rules
```
// Game rooms
match /gameRooms/{roomId} {
  // Anyone can read public rooms
  allow read: if resource.data.settings.isPrivate == false ||
                 request.auth.uid in resource.data.players;

  // Only authenticated users can create rooms
  allow create: if request.auth != null;

  // Only room creator or players can update
  allow update: if request.auth.uid == resource.data.settings.createdBy ||
                   request.auth.uid in resource.data.players;

  // Only room creator can delete
  allow delete: if request.auth.uid == resource.data.settings.createdBy;
}
```

### Anti-Cheating Measures
1. Validate all moves server-side (Cloud Functions)
2. Check turn order in turn-based mode
3. Rate limit actions to prevent spam
4. Verify board state integrity
5. Log all actions for replay validation

## Feature Flags

```typescript
// src/config/features.ts
export const FEATURES = {
  MULTIPLAYER_ENABLED: false,  // Master switch
  COOPERATIVE_MODE: false,
  COMPETITIVE_MODE: false,
  TURN_BASED_MODE: false,
  ROOM_CHAT: false,
  SPECTATOR_MODE: false,
};
```

## Migration Path

### From Single-Player to Multiplayer
1. Refactor `App.tsx` game logic into `gameLogic.ts`
2. Create `GameMode` enum: 'single' | 'multiplayer'
3. Add mode selector in UI (hidden until enabled)
4. Wrap multiplayer features in feature flags
5. Gradually enable features as implemented

### No Breaking Changes
- Existing single-player functionality remains unchanged
- Multiplayer code is additive, not modifying
- Feature flags allow gradual rollout
- Database schema is backward compatible

## Testing Strategy

### Unit Tests
- Game logic functions (pure functions)
- Room creation/joining logic
- Turn validation
- Score calculation

### Integration Tests
- Firestore operations
- Real-time sync
- Multiple concurrent players

### E2E Tests
- Full multiplayer game flow
- Player disconnection/reconnection
- Different game modes
- Edge cases (timeouts, conflicts)

## Performance Considerations

### Optimization Strategies
1. Use Firestore transactions for atomic updates
2. Batch write operations where possible
3. Implement optimistic UI updates
4. Cache room data locally
5. Limit Firestore listeners scope
6. Use indexed queries for room browsing

### Scalability
- Room-based sharding (each room is independent)
- Limit max players per room (4-6 recommended)
- Implement room cleanup (delete finished games after 24h)
- Use Cloud Functions for expensive operations

## Next Steps

To activate multiplayer features:
1. Set `MULTIPLAYER_ENABLED: true` in feature flags
2. Implement `multiplayerService.ts`
3. Create room management UI components
4. Add Firestore listeners for real-time sync
5. Test with 2+ players
6. Deploy updated Firestore rules
7. Gradually enable game modes

## Resources

- Firestore Real-time Updates: https://firebase.google.com/docs/firestore/query-data/listen
- Cloud Functions: https://firebase.google.com/docs/functions
- Security Rules: https://firebase.google.com/docs/firestore/security/rules-conditions

---

**Status**: Infrastructure prepared, not yet implemented
**Last Updated**: 2025-10-22
**Ready for Implementation**: Yes
