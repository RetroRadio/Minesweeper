/**
 * SOLVER TESTING UTILITY
 *
 * Comprehensive testing framework for validating the board solver.
 * Tests that generated boards are truly solvable without guessing.
 */

import { initializeBoard } from '../game/boardUtils';
import { generateSolvableBoard } from '../game/mineGenerator';
import { Difficulty, DIFFICULTY_CONFIG } from '../types';

interface TestResults {
  totalAttempts: number;
  validBoards: number;
  invalidBoards: number;
  averageTime: number;
  minTime: number;
  maxTime: number;
  failureRate: number;
}

/**
 * Test board generation for a specific difficulty
 */
export const testDifficulty = (difficulty: Difficulty, count: number = 10): TestResults => {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Testing ${difficulty.toUpperCase()} difficulty`);
  console.log(`Generating ${count} boards...`);
  console.log(`${'='.repeat(60)}\n`);

  const config = DIFFICULTY_CONFIG[difficulty];
  const times: number[] = [];
  let validBoards = 0;
  let invalidBoards = 0;

  for (let i = 0; i < count; i++) {
    const startTime = performance.now();

    // Initialize empty board
    const board = initializeBoard(difficulty);

    // Simulate a first click in the middle
    const firstClickRow = Math.floor(config.rows / 2);
    const firstClickCol = Math.floor(config.cols / 2);

    // Try to generate solvable board
    const result = generateSolvableBoard(board, config.mines, firstClickRow, firstClickCol);

    const endTime = performance.now();
    const timeMs = endTime - startTime;
    times.push(timeMs);

    if (result) {
      validBoards++;
      console.log(`✅ Board ${i + 1}/${count}: Valid (${timeMs.toFixed(0)}ms)`);
    } else {
      invalidBoards++;
      console.log(`❌ Board ${i + 1}/${count}: Invalid/Failed (${timeMs.toFixed(0)}ms)`);
    }
  }

  const totalTime = times.reduce((a, b) => a + b, 0);
  const averageTime = totalTime / count;
  const minTime = Math.min(...times);
  const maxTime = Math.max(...times);
  const failureRate = (invalidBoards / count) * 100;

  const results: TestResults = {
    totalAttempts: count,
    validBoards,
    invalidBoards,
    averageTime,
    minTime,
    maxTime,
    failureRate,
  };

  console.log(`\n${'-'.repeat(60)}`);
  console.log('RESULTS:');
  console.log(`${'-'.repeat(60)}`);
  console.log(`Total Tests:     ${count}`);
  console.log(`Valid Boards:    ${validBoards} (${((validBoards/count)*100).toFixed(1)}%)`);
  console.log(`Invalid Boards:  ${invalidBoards} (${failureRate.toFixed(1)}%)`);
  console.log(`Average Time:    ${averageTime.toFixed(0)}ms`);
  console.log(`Min Time:        ${minTime.toFixed(0)}ms`);
  console.log(`Max Time:        ${maxTime.toFixed(0)}ms`);
  console.log(`${'-'.repeat(60)}\n`);

  return results;
};

/**
 * Quick test - 10 boards per difficulty
 */
export const quickTest = (): void => {
  console.log('\n🧪 QUICK SOLVER TEST');
  console.log('Testing 10 boards per difficulty...\n');

  const difficulties: Difficulty[] = ['beginner', 'intermediate', 'expert'];
  const results: Record<Difficulty, TestResults> = {} as any;

  for (const difficulty of difficulties) {
    results[difficulty] = testDifficulty(difficulty, 10);
  }

  console.log('\n📊 SUMMARY:');
  console.log('='.repeat(60));
  difficulties.forEach(diff => {
    const res = results[diff];
    console.log(`${diff.padEnd(15)} Valid: ${res.validBoards}/10  Avg: ${res.averageTime.toFixed(0)}ms`);
  });
  console.log('='.repeat(60));
};

/**
 * Comprehensive test - 100 boards per difficulty
 */
export const comprehensiveTest = (): void => {
  console.log('\n🧪 COMPREHENSIVE SOLVER TEST');
  console.log('Testing 100 boards per difficulty...');
  console.log('⚠️  This may take several minutes!\n');

  const difficulties: Difficulty[] = ['beginner', 'intermediate', 'expert'];
  const results: Record<Difficulty, TestResults> = {} as any;

  for (const difficulty of difficulties) {
    results[difficulty] = testDifficulty(difficulty, 100);
  }

  console.log('\n📊 FINAL SUMMARY:');
  console.log('='.repeat(60));
  difficulties.forEach(diff => {
    const res = results[diff];
    console.log(`${diff.padEnd(15)} Valid: ${res.validBoards}/100  Avg: ${res.averageTime.toFixed(0)}ms  Failure: ${res.failureRate.toFixed(1)}%`);
  });
  console.log('='.repeat(60));

  // Analysis
  console.log('\n📈 ANALYSIS:');
  const totalValid = difficulties.reduce((sum, diff) => sum + results[diff].validBoards, 0);
  const totalTests = difficulties.length * 100;
  const overallSuccess = (totalValid / totalTests) * 100;

  console.log(`Overall Success Rate: ${overallSuccess.toFixed(1)}%`);

  if (overallSuccess >= 90) {
    console.log('✅ EXCELLENT: Solver is working well!');
  } else if (overallSuccess >= 70) {
    console.log('⚠️  WARNING: Solver needs improvement.');
  } else {
    console.log('❌ CRITICAL: Solver is not working correctly!');
  }
};

/**
 * Stress test - Generate boards until failure
 */
export const stressTest = (difficulty: Difficulty, maxBoards: number = 50): void => {
  console.log(`\n🔥 STRESS TEST - ${difficulty.toUpperCase()}`);
  console.log(`Generating boards until failure (max ${maxBoards})...\n`);

  const config = DIFFICULTY_CONFIG[difficulty];
  let consecutiveSuccess = 0;

  for (let i = 0; i < maxBoards; i++) {
    const board = initializeBoard(difficulty);
    const firstClickRow = Math.floor(config.rows / 2);
    const firstClickCol = Math.floor(config.cols / 2);

    const result = generateSolvableBoard(board, config.mines, firstClickRow, firstClickCol);

    if (result) {
      consecutiveSuccess++;
      console.log(`✅ Board ${i + 1}: Success (${consecutiveSuccess} consecutive)`);
    } else {
      console.log(`❌ Board ${i + 1}: FAILED after ${consecutiveSuccess} consecutive successes`);
      consecutiveSuccess = 0;
    }
  }

  console.log(`\n📊 Stress Test Complete!`);
  console.log(`Longest success streak: ${consecutiveSuccess} boards`);
};

// Make functions available in browser console
if (typeof window !== 'undefined') {
  (window as any).testSolver = {
    quickTest,
    comprehensiveTest,
    testDifficulty,
    stressTest,
  };
  console.log('🧪 Solver test utilities loaded!');
  console.log('Available commands:');
  console.log('  testSolver.quickTest() - Test 10 boards per difficulty');
  console.log('  testSolver.comprehensiveTest() - Test 100 boards per difficulty');
  console.log('  testSolver.testDifficulty("beginner", 50) - Test specific difficulty');
  console.log('  testSolver.stressTest("expert", 100) - Stress test until failure');
}
