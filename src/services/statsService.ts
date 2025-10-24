/**
 * Statistics Service
 *
 * Handles saving and retrieving user statistics from Firestore.
 * Tracks games played, games won, and best times for each difficulty.
 */

import { db } from './firebase';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  increment,
} from 'firebase/firestore';
import { Difficulty, UserStats, DifficultyStats } from '../types';

/**
 * Get user statistics from Firestore
 */
export const getUserStats = async (userId: string): Promise<UserStats> => {
  try {
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists()) {
      const data = userDoc.data();
      return {
        beginner: data.beginner || getDefaultStats(),
        intermediate: data.intermediate || getDefaultStats(),
        custom: data.custom || getDefaultStats(),
        expert: data.expert || getDefaultStats(),
      };
    }

    // Return default stats if user document doesn't exist
    return getDefaultUserStats();
  } catch (error) {
    console.error('Error fetching user stats:', error);
    return getDefaultUserStats();
  }
};

/**
 * Save game result to Firestore
 */
export const saveGameResult = async (
  userId: string,
  difficulty: Difficulty,
  won: boolean,
  time: number
): Promise<void> => {
  try {
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      // Create new user document with initial stats
      await setDoc(userDocRef, getDefaultUserStats());
    }

    // Get current stats
    const currentStats = await getUserStats(userId);
    const difficultyStats = currentStats[difficulty];

    // Update stats
    const updates: any = {};
    updates[`${difficulty}.gamesPlayed`] = increment(1);

    if (won) {
      updates[`${difficulty}.gamesWon`] = increment(1);

      // Update best time if this is a new record
      if (difficultyStats.bestTime === null || time < difficultyStats.bestTime) {
        updates[`${difficulty}.bestTime`] = time;
      }
    }

    await updateDoc(userDocRef, updates);
    console.log(`✓ Stats saved for ${difficulty}: won=${won}, time=${time}s`);
  } catch (error) {
    console.error('Error saving game result:', error);
    throw error;
  }
};

/**
 * Get default stats for a difficulty
 */
const getDefaultStats = (): DifficultyStats => ({
  gamesPlayed: 0,
  gamesWon: 0,
  bestTime: null,
});

/**
 * Get default user stats (all difficulties)
 */
const getDefaultUserStats = (): UserStats => ({
  beginner: getDefaultStats(),
  intermediate: getDefaultStats(),
  expert: getDefaultStats(),
  custom: getDefaultStats(),
});
