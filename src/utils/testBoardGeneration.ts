/**
 * TEST UTILITY FOR BOARD GENERATION
 *
 * This utility tests the mine generation algorithm to ensure boards are consistently solvable.
 * Run this from the browser console to validate the algorithm.
 */

import { DIFFICULTY_CONFIG, Difficulty } from '../types';
import { initializeBoard } from '../game/boardUtils';
import { generateSolvableBoard } from '../game/mineGenerator';
import { isBoardSolvable } from '../game/boardSolver';

interface TestResult {
  difficulty: Difficulty;
  totalTests: number;
  solvableCount: number;
  unsolvableCount: number;
  averageAttempts: number;
  averageTime: number;
  percentage: number;
}

/**
 * Test board generation for a specific difficulty
 */
export const testDifficulty = (
  difficulty: Difficulty,
  testCount: number = 100
): TestResult => {
  console.log(`\n=== Testing ${difficulty.toUpperCase()} difficulty ===`);
  console.log(`Generating ${testCount} boards...\n`);

  const config = DIFFICULTY_CONFIG[difficulty];
  let solvableCount = 0;
  let totalTime = 0;

  for (let i = 0; i < testCount; i++) {
    const board = initializeBoard(difficulty);

    // Random first click (not on edges)
    const firstRow = Math.floor(Math.random() * (config.rows - 2)) + 1;
    const firstCol = Math.floor(Math.random() * (config.cols - 2)) + 1;

    const startTime = performance.now();

    const generatedBoard = generateSolvableBoard(board, config.mines, firstRow, firstCol, {
      maxAttempts: 100,
    });

    const endTime = performance.now();
    const timeElapsed = endTime - startTime;
    totalTime += timeElapsed;

    if (generatedBoard) {
      const isSolvable = isBoardSolvable(generatedBoard, firstRow, firstCol);
      if (isSolvable) {
        solvableCount++;
      }
    }

    // Progress indicator
    if ((i + 1) % 10 === 0) {
      console.log(
        `Progress: ${i + 1}/${testCount} (${solvableCount}/${i + 1} solvable)`
      );
    }
  }

  const percentage = (solvableCount / testCount) * 100;
  const avgTime = totalTime / testCount;

  console.log(`\n✓ Results for ${difficulty}:`);
  console.log(`  Solvable: ${solvableCount}/${testCount} (${percentage.toFixed(1)}%)`);
  console.log(`  Average time: ${avgTime.toFixed(0)}ms`);

  return {
    difficulty,
    totalTests: testCount,
    solvableCount,
    unsolvableCount: testCount - solvableCount,
    averageAttempts: 0,
    averageTime: avgTime,
    percentage,
  };
};

/**
 * Test all difficulty levels
 */
export const testAllDifficulties = (
  testsPerDifficulty: number = 100
): TestResult[] => {
  console.log('='.repeat(60));
  console.log('MINESWEEPER BOARD GENERATION TEST SUITE');
  console.log('='.repeat(60));

  const results: TestResult[] = [];

  const difficulties: Difficulty[] = ['beginner', 'intermediate', 'expert'];

  for (const difficulty of difficulties) {
    const result = testDifficulty(difficulty, testsPerDifficulty);
    results.push(result);
  }

  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));

  results.forEach(result => {
    console.log(
      `${result.difficulty.toUpperCase().padEnd(15)} | ` +
        `${result.solvableCount}/${result.totalTests} solvable (${result.percentage.toFixed(1)}%) | ` +
        `Avg time: ${result.averageTime.toFixed(0)}ms`
    );
  });

  const overallSolvable = results.reduce((sum, r) => sum + r.solvableCount, 0);
  const overallTotal = results.reduce((sum, r) => sum + r.totalTests, 0);
  const overallPercentage = (overallSolvable / overallTotal) * 100;

  console.log('\n' + '-'.repeat(60));
  console.log(
    `OVERALL: ${overallSolvable}/${overallTotal} solvable (${overallPercentage.toFixed(1)}%)`
  );
  console.log('='.repeat(60));

  return results;
};

/**
 * Quick test with just a few boards
 */
export const quickTest = (): void => {
  console.log('Running quick test (10 boards per difficulty)...\n');
  testAllDifficulties(10);
};

/**
 * Full test suite (100 boards per difficulty)
 */
export const fullTest = (): void => {
  console.log('Running full test suite (100 boards per difficulty)...\n');
  testAllDifficulties(100);
};

/**
 * Make test functions available globally for console testing
 */
if (typeof window !== 'undefined') {
  (window as any).testBoardGeneration = {
    quickTest,
    fullTest,
    testDifficulty,
    testAllDifficulties,
  };
  console.log(
    'Board generation tests available:\n' +
      '  - testBoardGeneration.quickTest()\n' +
      '  - testBoardGeneration.fullTest()\n' +
      '  - testBoardGeneration.testDifficulty(difficulty, count)'
  );
}
