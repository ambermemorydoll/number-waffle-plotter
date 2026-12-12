import { type sumClue } from "../App";

export type remotePuzzleState = {
  prefilledGrid: number[][];
  sums: sumClue[][];
};

export async function getDefaultDailyPuzzleState(): Promise<remotePuzzleState | null> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}/number7_1.txt`);
    const decodedText = atob(await response.text()).replace(/\0/g, "");
    console.log(`Decoded puzzle: ${decodedText}`);
    const puzzle = JSON.parse(decodedText);
    const sums = sumsToGrid(puzzle.clues);
    const puzzleDefault = puzzleStringToGrid(puzzle.puzzle, sums);
    const puzzleSolution = puzzleStringToGrid(puzzle.solution, sums);
    const puzzleMatched = makeMatchGrid(puzzleDefault, puzzleSolution);
    const puzzleState: remotePuzzleState = {
      prefilledGrid: puzzleMatched,
      sums: sums,
    };
    return puzzleState;
  } catch (error) {
    console.error("Error fetching current puzzle:", error);
    return null;
  }
}

function puzzleStringToGrid(
  puzzleString: string,
  sums: sumClue[][],
): number[][] {
  let grid: number[][] = [];

  for (let x = 0; x < 7; ++x) {
    grid.push([]);
    for (let y = 0; y < 7; ++y) {
      const stringChar = puzzleString.at(x * 7 + y);
      grid[x].push(stringChar == "#" ? sums[x][y].value : Number(stringChar));
    }
  }
  return grid;
}

function makeMatchGrid(
  defaultGrid: number[][],
  solutionGrid: number[][],
): number[][] {
  let grid: number[][] = [];
  for (let x = 0; x < 7; ++x) {
    grid.push([]);
    for (let y = 0; y < 7; ++y) {
      grid[x].push(
        defaultGrid[x][y] === solutionGrid[x][y] ? defaultGrid[x][y] : 0,
      );
    }
  }

  return grid;
}

function sumsToGrid(sums: any[]): sumClue[][] {
  let grid: sumClue[][] = [];

  for (let x = 0; x < 7; ++x) {
    grid.push([]);
    for (let y = 0; y < 7; ++y) {
      grid[x].push({ value: 0, direction: "UR" });
    }
  }

  for (const sum of sums) {
    grid[sum.y][sum.x] = {
      value: sum.value,
      direction: sum.directions.join(""),
    };
  }

  console.log(grid);

  return grid;
}
