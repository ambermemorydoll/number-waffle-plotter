import { type numberTile, type sumClue } from "../App";

const FALLBACK_PUZZLE_FILENAME = "number7_1.txt";

const REMOTE_PUZZLE_FILENAMES = new Set([
  "number7_0.txt",
  "number7_1.txt",
  "number7_2.txt",
]);

export type remotePuzzleState = {
  grid: numberTile[][];
  warning: string | null;
};

export async function getRemotePuzzleState(): Promise<remotePuzzleState | null> {
  try {
    // Waffle stores three different puzzles at a time, presumably to account
    // for people in other timezones. The associated date for each puzzle should
    // be checked to find the most applicable one for the user - as a side effect,
    // this also reduces the impact of stale cached resources in the user's browser.
    let bestCandidatePuzzle: any = null;
    let fallbackUsed = true;
    for (const filename of REMOTE_PUZZLE_FILENAMES) {
      const response = await fetch(`${import.meta.env.BASE_URL}${filename}`);
      const puzzle = JSON.parse(atob(await response.text()).replace(/\0/g, ""));
      const todayDate = new Date();
      const puzzleDate = new Date(puzzle.date);

      if (
        puzzleDate.getMonth() === todayDate.getMonth() &&
        puzzleDate.getDate() === todayDate.getDate()
      ) {
        console.log(`Picked puzzle ${filename}`);
        bestCandidatePuzzle = puzzle;
        fallbackUsed = false;
        break;
      }

      // Store number7_1.txt's contents as a fallback in case a valid puzzle
      // isn't found, as it usually corresponds to the current day in UTC.
      if (
        bestCandidatePuzzle === null &&
        filename == FALLBACK_PUZZLE_FILENAME
      ) {
        bestCandidatePuzzle = puzzle;
      }
    }

    const sums = sumsToGrid(bestCandidatePuzzle.clues);
    const puzzleDefault = puzzleStringToGrid(bestCandidatePuzzle.puzzle, sums);
    const puzzleSolution = puzzleStringToGrid(
      bestCandidatePuzzle.solution,
      sums,
    );
    const puzzleState = {
      grid: makeCompleteGrid(puzzleDefault, puzzleSolution, sums),
      warning: fallbackUsed
        ? "Unable to find expected puzzle for the current date. The grid has been filled, but if it appears incorrect, please refresh the page and try again."
        : null,
    };
    return puzzleState;
  } catch (error) {
    console.error("Error fetching current puzzle:", error);
    return null;
  }
}

// Waffle stores its puzzles as one long string (e.g. "27633551#7#6#615472355#3#5#477214661#1#5#23374163")
// read from left to right, top to bottom to fill the grid - this function converts it to a 2D array for
// compatibility with the plotter's structure.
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

// Flip sum array ("clues") X/Y values to match plotter orientation, and assign them to 2D array.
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

  return grid;
}

function makeCompleteGrid(
  defaultGrid: number[][],
  solutionGrid: number[][],
  sums: sumClue[][],
): numberTile[][] {
  let grid: numberTile[][] = [];

  for (let x = 0; x < 7; ++x) {
    grid.push([]);
    for (let y = 0; y < 7; ++y) {
      grid[x].push(
        sums[x][y].value !== 0
          ? {
              value: sums[x][y].value,
              confidence: 5,
              isSum: true,
              sumDirection: sums[x][y].direction,
            }
          : {
              value: defaultGrid[x][y],
              confidence: defaultGrid[x][y] === solutionGrid[x][y] ? 4 : 1,
              isSum: false,
              sumDirection: null,
            },
      );
    }
  }

  return grid;
}
