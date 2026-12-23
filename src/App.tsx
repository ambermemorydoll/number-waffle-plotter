import { useState, useEffect, useCallback } from "react";
import { getRemotePuzzleState } from "./data/import";
import "./App.css";

export type numberTile = {
  value: number | null;
  confidence: number;
  isSum: boolean;
  sumDirection: "RU" | "DR" | "DL" | "LU" | null;
};

type directionButton = {
  directionX: number;
  directionY: number;
  label: string | null;
  isBlank: boolean;
};

export type sumClue = {
  value: number;
  direction: "RU" | "DR" | "DL" | "LU";
};

function createGrid(): numberTile[][] {
  let startingGrid: numberTile[][] = [];

  for (let x = 0; x < 7; ++x) {
    startingGrid.push([]);
    for (let y = 0; y < 7; ++y) {
      startingGrid[x].push({
        value: null,
        confidence: 0,
        isSum: x % 2 === 1 && y % 2 === 1 ? true : false,
        sumDirection: null,
      });
    }
  }

  return startingGrid;
}

function createArrowGrid(): directionButton[][] {
  return [
    [
      { directionX: 0, directionY: 0, label: null, isBlank: true },
      { directionX: -1, directionY: 0, label: "↑", isBlank: false },
      { directionX: 0, directionY: 0, label: null, isBlank: true },
    ],
    [
      { directionX: 0, directionY: -1, label: "←", isBlank: false },
      { directionX: 0, directionY: 0, label: null, isBlank: true },
      { directionX: 0, directionY: 1, label: "→", isBlank: false },
    ],
    [
      { directionX: 0, directionY: 0, label: null, isBlank: true },
      { directionX: 1, directionY: 0, label: "↓", isBlank: false },
      { directionX: 0, directionY: 0, label: null, isBlank: true },
    ],
  ];
}

function App() {
  const [grid, setGrid] = useState<numberTile[][]>(createGrid());
  const [selectedTileX, setSelectedTileX] = useState(0);
  const [selectedTileY, setSelectedTileY] = useState(0);
  const [lastUsedConfidence, setLastUsedConfidence] = useState(4);
  const [showAutofill, setShowAutofill] = useState(false);
  const [showClear, setShowClear] = useState(false);
  const [showHelp, setShowHelp] = useState(true);
  const [autofillError, setAutofillError] = useState<string | null>(null);
  const [autofillFetching, setAutofillFetching] = useState(false);
  const [fillConf1, setFillConf1] = useState(false);
  const [fillConf4, setFillConf4] = useState(true);
  const [fillConf5, setFillConf5] = useState(true);
  const [clearConf1, setClearConf1] = useState(true);
  const [clearConf2, setClearConf2] = useState(true);
  const [clearConf3, setClearConf3] = useState(true);
  const [clearConf4, setClearConf4] = useState(true);
  const [clearConf5, setClearConf5] = useState(true);
  const arrowGrid = createArrowGrid();
  const numberList = [0, 1, 2, 3, 4, 5, 6, 7];
  const confidenceList = [1, 2, 3, 4];

  function updateTile(
    newValue: number | null,
    newConfidence: number | null,
    x: number,
    y: number,
  ) {
    if (newConfidence !== null) {
      setLastUsedConfidence(newConfidence);
    }

    const newGrid = grid.map((row, rowIndex) =>
      rowIndex === x
        ? row.map((tile, colIndex) =>
            colIndex === y
              ? {
                  ...tile,
                  value:
                    newValue === null
                      ? tile.value
                      : newValue === 0
                        ? null
                        : newValue,
                  confidence:
                    newValue === 0
                      ? 0
                      : newConfidence === null
                        ? tile.confidence
                        : newConfidence,
                }
              : tile,
          )
        : row,
    );

    setGrid(newGrid);
  }

  async function autofillGrid() {
    setAutofillFetching(true);

    let confidenceLevels: number[] = [];

    if (fillConf1) {
      confidenceLevels.push(1);
    }
    if (fillConf4) {
      confidenceLevels.push(4);
    }
    if (fillConf5) {
      confidenceLevels.push(5);
    }

    const puzzleState = await getRemotePuzzleState();
    setAutofillFetching(false);
    if (puzzleState !== null) {
      // Clear applicable tiles before attempting to autofill.
      const clearedGrid = grid.map((row) =>
        row.map((tile) =>
          confidenceLevels.includes(tile.confidence)
            ? {
                ...tile,
                value: null,
                confidence: 0,
                sumDirection: null,
              }
            : tile,
        ),
      );

      const newGrid = clearedGrid.map((row, rowIndex) =>
        row.map((tile, colIndex) =>
          confidenceLevels.includes(
            puzzleState.grid[rowIndex][colIndex].confidence,
          )
            ? {
                ...tile,
                value: puzzleState.grid[rowIndex][colIndex].value,
                confidence: puzzleState.grid[rowIndex][colIndex].confidence,
                sumDirection: puzzleState.grid[rowIndex][colIndex].sumDirection,
              }
            : tile,
        ),
      );

      setGrid(newGrid);

      // Prefer the default confidence to *not* be green if
      // the greens have already been filled automatically
      if (lastUsedConfidence === 4) {
        setLastUsedConfidence(2);
      }

      if (puzzleState.warning) {
        setAutofillError(puzzleState.warning);
      } else {
        setShowAutofill(false);
        setAutofillError(null);
      }
    } else {
      setAutofillError(
        "Failed to fetch puzzle. Please check your internet connection and try again.",
      );
    }
  }

  function clearTiles() {
    let confidenceLevels: number[] = [];

    if (clearConf1) {
      confidenceLevels.push(1);
    }
    if (clearConf2) {
      confidenceLevels.push(2);
    }
    if (clearConf3) {
      confidenceLevels.push(3);
    }
    if (clearConf4) {
      confidenceLevels.push(4);
    }
    if (clearConf5) {
      confidenceLevels.push(5);
    }

    const newGrid = grid.map((row) =>
      row.map((tile) =>
        confidenceLevels.includes(tile.confidence)
          ? {
              ...tile,
              value: null,
              confidence: 0,
              sumDirection: null,
            }
          : tile,
      ),
    );

    setGrid(newGrid);
    setShowClear(false);
  }

  function arrowNavigation(amountX: number, amountY: number) {
    const newX = selectedTileX + amountX;
    const newY = selectedTileY + amountY;

    if (newX >= 0 && newX <= 6) {
      setSelectedTileX(newX);
    }
    if (newY >= 0 && newY <= 6) {
      setSelectedTileY(newY);
    }
  }

  function canSelectNumber(): boolean {
    return !grid[selectedTileX][selectedTileY].isSum;
  }

  function canSelectConfidence(): boolean {
    return (
      !grid[selectedTileX][selectedTileY].isSum &&
      grid[selectedTileX][selectedTileY].value !== null
    );
  }

  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => {
      if (!showClear && !showHelp) {
        if (event.key === "ArrowUp") {
          event.preventDefault();
          arrowNavigation(-1, 0);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          arrowNavigation(0, -1);
        }
        if (event.key === "ArrowDown") {
          event.preventDefault();
          arrowNavigation(1, 0);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          arrowNavigation(0, 1);
        }

        if (canSelectNumber()) {
          if (event.key === "Backspace" || event.key === "Delete") {
            updateTile(0, lastUsedConfidence, selectedTileX, selectedTileY);
          }

          const validNumberRegexp = new RegExp("^[0-7]$");
          if (validNumberRegexp.test(event.key)) {
            updateTile(
              Number(event.key),
              lastUsedConfidence,
              selectedTileX,
              selectedTileY,
            );
          }
        }

        if (canSelectConfidence()) {
          if (event.key.toLowerCase() === "q") {
            updateTile(null, 1, selectedTileX, selectedTileY);
          }
          if (event.key.toLowerCase() === "w") {
            updateTile(null, 2, selectedTileX, selectedTileY);
          }
          if (event.key.toLowerCase() === "e") {
            updateTile(null, 3, selectedTileX, selectedTileY);
          }
          if (event.key.toLowerCase() === "r") {
            updateTile(null, 4, selectedTileX, selectedTileY);
          }
        }
      }

      if (event.key.toLowerCase() === "i") {
        setShowHelp(false);
        setShowClear(false);
        setShowAutofill(!showAutofill);
        setAutofillError(null);
      }
      if (event.key.toLowerCase() === "o") {
        setShowAutofill(false);
        setShowHelp(false);
        setShowClear(!showClear);
      }
      if (event.key.toLowerCase() === "p") {
        setShowAutofill(false);
        setShowClear(false);
        setShowHelp(!showHelp);
      }

      if (event.key === "Escape") {
        setShowAutofill(false);
        setAutofillError(null);
        setShowClear(false);
        setShowHelp(false);
      }
    },
    [
      canSelectConfidence,
      canSelectNumber,
      arrowNavigation,
      updateTile,
      showClear,
      setShowClear,
      showHelp,
      setShowHelp,
    ],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyPress);
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, [handleKeyPress]);

  return (
    <main className="app">
      <div className="topnav">
        <div className="topnav-group">
          <button onClick={() => setShowClear(true)}>Clear</button>
        </div>
        <div className="topnav-group">
          <button onClick={() => setShowAutofill(true)}>Autofill</button>
          <button
            onClick={() => window.open("https://wafflegame.net/numberwaffle")}
          >
            Game
          </button>
          <button onClick={() => setShowHelp(true)}>Help</button>
        </div>
      </div>
      <section className="grid-container">
        <div className="tile-grid">
          {grid.map((row, rowIndex) =>
            row.map((tile, colIndex) =>
              tile.isSum ? (
                <button
                  className={`sum ${selectedTileX === rowIndex && selectedTileY === colIndex ? "selected" : ""} ${tile.sumDirection?.toLowerCase()}`}
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => {
                    setSelectedTileX(rowIndex);
                    setSelectedTileY(colIndex);
                  }}
                >
                  <span>{tile.value}</span>
                </button>
              ) : (
                <button
                  className={`confidence${tile.confidence} ${selectedTileX === rowIndex && selectedTileY === colIndex ? "selected" : ""}`}
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => {
                    setSelectedTileX(rowIndex);
                    setSelectedTileY(colIndex);
                  }}
                >
                  {tile.value}
                </button>
              ),
            ),
          )}
        </div>
      </section>

      <section className="controls">
        <div className="arrow-navigation">
          <div className="arrow-grid">
            {arrowGrid.map((row, rowIndex) =>
              row.map((arrow, colIndex) => (
                <button
                  className={`${arrow.isBlank ? "blank" : ""}`}
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() =>
                    arrowNavigation(arrow.directionX, arrow.directionY)
                  }
                >
                  {arrow.label}
                </button>
              )),
            )}
          </div>
        </div>

        <div className="controls-right">
          <div
            className={`number-controls ${canSelectNumber() ? "" : "greyed"}`}
          >
            <div className="selectable-number-grid">
              {numberList.map((number) => (
                <button
                  key={number}
                  onClick={() =>
                    updateTile(
                      number,
                      lastUsedConfidence,
                      selectedTileX,
                      selectedTileY,
                    )
                  }
                >
                  {number === 0 ? "X" : number}
                </button>
              ))}
            </div>
          </div>
          <div
            className={`confidence-controls ${canSelectConfidence() ? "" : "greyed"}`}
          >
            <div className="confidence-row">
              {confidenceList.map((confidence) => (
                <button
                  className={`confidence${confidence}`}
                  onClick={() => {
                    updateTile(null, confidence, selectedTileX, selectedTileY);
                  }}
                >
                  ●
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      {showAutofill && (
        <div className="popup-overlay">
          <div className="popup-modal">
            <p>
              <strong>Autofill grid?</strong>
            </p>

            <br />

            <div className="popup-modal-content centered">
              {autofillError && (
                <div>
                  <p className="autofill-error-notice">{autofillError}</p>{" "}
                  <br />
                </div>
              )}

              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence1 example">7</button>
                </div>
                <input
                  className="clear-checkbox"
                  type="checkbox"
                  checked={fillConf1}
                  onChange={(e) => setFillConf1(e.target.checked)}
                />
              </div>

              <br />

              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence4 example">7</button>
                </div>
                <input
                  className="clear-checkbox"
                  type="checkbox"
                  checked={fillConf4}
                  onChange={(e) => setFillConf4(e.target.checked)}
                />
              </div>

              <br />

              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="sum example ru">
                    <span>14</span>
                  </button>
                </div>
                <input
                  className="clear-checkbox"
                  type="checkbox"
                  checked={fillConf5}
                  onChange={(e) => setFillConf5(e.target.checked)}
                />
              </div>
            </div>

            <br />
            <div>
              <button
                type="button"
                className={`${autofillFetching ? "greyed" : ""}`}
                onClick={() => autofillGrid()}
              >
                <strong>
                  {autofillFetching
                    ? "Fetching..."
                    : autofillError
                      ? "Retry"
                      : "Confirm"}
                </strong>
              </button>
            </div>
            <br />
            <div>
              <button
                type="button"
                onClick={() => {
                  setShowAutofill(false);
                  setAutofillError(null);
                }}
              >
                <strong>{autofillError ? "Close" : "Cancel"}</strong>
              </button>
            </div>
          </div>
        </div>
      )}
      {showClear && (
        <div className="popup-overlay">
          <div className="popup-modal">
            <p>
              <strong>Clear tiles?</strong>
            </p>

            <br />

            <div className="popup-modal-content centered">
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence1 example">7</button>
                </div>
                <input
                  className="clear-checkbox"
                  type="checkbox"
                  checked={clearConf1}
                  onChange={(e) => setClearConf1(e.target.checked)}
                />
              </div>

              <br />

              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence2 example">7</button>
                </div>
                <input
                  className="clear-checkbox"
                  type="checkbox"
                  checked={clearConf2}
                  onChange={(e) => setClearConf2(e.target.checked)}
                />
              </div>

              <br />

              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence3 example">7</button>
                </div>
                <input
                  className="clear-checkbox"
                  type="checkbox"
                  checked={clearConf3}
                  onChange={(e) => setClearConf3(e.target.checked)}
                />
              </div>

              <br />

              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence4 example">7</button>
                </div>
                <input
                  className="clear-checkbox"
                  type="checkbox"
                  checked={clearConf4}
                  onChange={(e) => setClearConf4(e.target.checked)}
                />
              </div>

              <br />

              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="sum example ru">
                    <span>14</span>
                  </button>
                </div>
                <input
                  className="clear-checkbox"
                  type="checkbox"
                  checked={clearConf5}
                  onChange={(e) => setClearConf5(e.target.checked)}
                />
              </div>
            </div>

            <br />
            <div>
              <button type="button" onClick={() => clearTiles()}>
                <strong>Confirm</strong>
              </button>
            </div>
            <br />
            <div>
              <button type="button" onClick={() => setShowClear(false)}>
                <strong>Cancel</strong>
              </button>
            </div>
          </div>
        </div>
      )}
      {showHelp && (
        <div className="popup-overlay">
          <div className="popup-modal">
            <p>
              <strong>Plotter for Number Waffle</strong>
            </p>

            <br />

            <div className="popup-modal-content">
              <p>
                This app is intended for use in conjunction with the{" "}
                <strong>
                  <a
                    href="https://wafflegame.net/numberwaffle"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Number Waffle
                  </a>
                </strong>{" "}
                game. Open this page in another tab, or on another device, and
                use it to plan number placement before spending swaps in the
                game.
              </p>

              <br />

              <p>
                <i>
                  <strong>New!</strong> Try the "Autofill" button to fill the
                  grid based on the default state of today's Number Waffle
                  puzzle. (Experimental)
                </i>
              </p>

              <br />

              <p>
                Each tile not occupied by a <strong>sum</strong> can hold a
                potential number and confidence level.
              </p>
              <br />
              <p>
                Click a tile in the grid or use the arrow navigation to select a
                position, then enter a number from 1-7 using the controls in the
                lower right corner.
              </p>
              <br />
              <p>
                A confidence rating can be selected using the coloured buttons
                only when a number has been inserted.
              </p>

              <br />

              <h2>Recommended tile usage:</h2>
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence0 example"></button>
                </div>
                Empty tile (press the X button to revert to this)
              </div>
              <br />
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence1 example">7</button>
                </div>
                Potential number (low confidence)
              </div>
              <br />
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence2 example">7</button>
                </div>
                Potential number (medium confidence)
              </div>
              <br />
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence3 example">7</button>
                </div>
                Potential number (high confidence)
              </div>
              <br />
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence4 example">7</button>
                </div>
                Number already confirmed in-game
              </div>
              <br />
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="sum example ru">
                    <span>14</span>
                  </button>
                </div>
                Space reserved for a sum in-game
              </div>

              <br />

              <h2>Optional keyboard controls:</h2>

              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence2 example">↑</button>
                  <button className="confidence2 example">←</button>
                  <button className="confidence2 example">↓</button>
                  <button className="confidence2 example">→</button>
                </div>
                Move cursor
              </div>
              <br />
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence2 example">1</button>
                  <strong>{" - "}</strong>
                  <button className="confidence2 example">7</button>
                </div>
                Enter number
              </div>
              <br />
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence2 example">0</button>
                  <strong>{"/"}</strong>
                  <button className="confidence2 example">⌫</button>
                  <strong>{"/"}</strong>
                  <button className="confidence2 example">␡</button>
                </div>
                Clear number
              </div>
              <br />
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence2 example">Q</button>
                  <button className="confidence2 example">W</button>
                  <button className="confidence2 example">E</button>
                  <button className="confidence2 example">R</button>
                </div>
                Select confidence
              </div>
              <br />
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence2 example">I</button>
                </div>
                Open autofill menu
              </div>
              <br />
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence2 example">O</button>
                </div>
                Open clear menu
              </div>
              <br />
              <div className="popup-legend-row">
                <div className="tile-grid example">
                  <button className="confidence2 example">P</button>
                </div>
                Open pause menu
              </div>

              <br />

              <p>
                <strong>Tip</strong>: after planning the grid, prioritise swaps
                that place two numbers in their correct positions simultaneously
                to achieve a higher number of remaining swaps at the end.
              </p>

              <br />

              <p>
                <strong>
                  This project is not affiliated with Waffle or its developer(s)
                  in any capacity.
                </strong>
              </p>

              <br />

              <p>
                <strong>
                  <a
                    href="https://github.com/ambermemorydoll/number-waffle-plotter"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub Repo
                  </a>
                </strong>
              </p>
            </div>

            <br />
            <div>
              <button type="button" onClick={() => setShowHelp(false)}>
                <strong>Continue</strong>
              </button>
            </div>
          </div>
        </div>
      )}
      <script
        data-goatcounter="https://ambermemorydoll.goatcounter.com/count"
        async
        src="//gc.zgo.at/count.js"
      ></script>
    </main>
  );
}

export default App;
