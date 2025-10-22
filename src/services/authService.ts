/**
 * Authentication Service
 *
 * Handles Firebase Anonymous Authentication for the Minesweeper app.
 * Users are automatically signed in anonymously when they visit the app.
 */

import { auth } from './firebase';
import { signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';

/**
 * Sign in user anonymously
 */
export const signInAnonymous = async (): Promise<User> => {
  try {
    const userCredential = await signInAnonymously(auth);
    console.log('✓ Signed in anonymously:', userCredential.user.uid);
    return userCredential.user;
  } catch (error) {
    console.error('Anonymous sign-in error:', error);
    throw error;
  }
};

/**
 * Subscribe to authentication state changes
 * Returns unsubscribe function
 */
export const onAuthChange = (callback: (user: User | null) => void): (() => void) => {
  return onAuthStateChanged(auth, callback);
};

/**
 * Get current user
 */
export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};
