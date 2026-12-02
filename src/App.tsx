import { useState } from "react";
import "./App.css";

type numberTile = {
  value: number | null;
  confidence: number;
  isSum: boolean;
};

type directionButton = {
  directionX: number;
  directionY: number;
  label: string | null;
  isBlank: boolean;
};

function createGrid(): numberTile[][] {
  let startingGrid: numberTile[][] = [];

  for (let x = 0; x < 7; ++x) {
    startingGrid.push([]);
    for (let y = 0; y < 7; ++y) {
      startingGrid[x].push({
        value: null,
        confidence: 0,
        isSum: x % 2 == 1 && y % 2 == 1 ? true : false,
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
  const [showClear, setShowClear] = useState(false);
  const [showHelp, setShowHelp] = useState(true);
  const [clearConf1, setClearConf1] = useState(true);
  const [clearConf2, setClearConf2] = useState(true);
  const [clearConf3, setClearConf3] = useState(true);
  const [clearConf4, setClearConf4] = useState(true);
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

    const newGrid = grid.map((row, rowIndex) =>
      row.map((tile, colIndex) =>
        confidenceLevels.includes(tile.confidence)
          ? {
              ...tile,
              value: null,
              confidence: 0,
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

  return (
    <main className="app">
      <div className="topnav">
        <div className="topnav-group">
          <button onClick={() => setShowClear(true)}>Clear</button>
        </div>
        <div className="topnav-group">
          <button
            onClick={() => window.open("https://wafflegame.net/numberwaffle")}
          >
            Game
          </button>
          <button
            onClick={() =>
              window.open(
                "https://github.com/ambermemorydoll/number-waffle-plotter",
              )
            }
          >
            GitHub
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
                  className={`sum ${selectedTileX === rowIndex && selectedTileY === colIndex ? "selected" : ""}`}
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => {
                    setSelectedTileX(rowIndex);
                    setSelectedTileY(colIndex);
                  }}
                ></button>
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
                      canSelectConfidence() ? null : lastUsedConfidence,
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
      {showClear && (
        <div className="popup-overlay">
          <div className="popup-modal">
            <p>
              <strong>Clear tiles?</strong>
            </p>

            <br />

            <div className="popup-modal-content centered">
              <br />
              <p>
                <div className="popup-legend-row">
                  <div className="tile-grid example">
                    <button className="confidence1 example">1</button>
                  </div>
                  <input
                    className="clear-checkbox"
                    type="checkbox"
                    checked={clearConf1}
                    onChange={(e) => setClearConf1(e.target.checked)}
                  />
                </div>
              </p>
              <br />
              <p>
                <div className="popup-legend-row">
                  <div className="tile-grid example">
                    <button className="confidence2 example">1</button>
                  </div>
                  <input
                    className="clear-checkbox"
                    type="checkbox"
                    checked={clearConf2}
                    onChange={(e) => setClearConf2(e.target.checked)}
                  />
                </div>
              </p>
              <br />
              <p>
                <div className="popup-legend-row">
                  <div className="tile-grid example">
                    <button className="confidence3 example">1</button>
                  </div>
                  <input
                    className="clear-checkbox"
                    type="checkbox"
                    checked={clearConf3}
                    onChange={(e) => setClearConf3(e.target.checked)}
                  />
                </div>
              </p>
              <br />
              <p>
                <div className="popup-legend-row">
                  <div className="tile-grid example">
                    <button className="confidence4 example">1</button>
                  </div>
                  <input
                    className="clear-checkbox"
                    type="checkbox"
                    checked={clearConf4}
                    onChange={(e) => setClearConf4(e.target.checked)}
                  />
                </div>
              </p>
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
              <p>
                <div className="popup-legend-row">
                  <div className="tile-grid example">
                    <button className="confidence0 example"></button>
                  </div>
                  Empty tile (press the X button to revert to this)
                </div>
              </p>
              <br />
              <p>
                <div className="popup-legend-row">
                  <div className="tile-grid example">
                    <button className="confidence1 example">1</button>
                  </div>
                  Potential number (low confidence)
                </div>
              </p>
              <br />
              <p>
                <div className="popup-legend-row">
                  <div className="tile-grid example">
                    <button className="confidence2 example">1</button>
                  </div>
                  Potential number (medium confidence)
                </div>
              </p>
              <br />
              <p>
                <div className="popup-legend-row">
                  <div className="tile-grid example">
                    <button className="confidence3 example">1</button>
                  </div>
                  Potential number (high confidence)
                </div>
              </p>
              <br />
              <p>
                <div className="popup-legend-row">
                  <div className="tile-grid example">
                    <button className="confidence4 example">1</button>
                  </div>
                  Number already confirmed in-game
                </div>
              </p>
              <br />
              <p>
                <div className="popup-legend-row">
                  <div className="tile-grid example">
                    <button className="sum example"></button>
                  </div>
                  Space reserved for a sum in-game
                </div>
              </p>

              <br />

              <p>
                <strong>Tip</strong>: after planning the grid, prioritise swaps
                that place two numbers in their correct locations simultaneously
                to achieve a higher number of swaps remaining at the end.
              </p>

              <br />

              <p>
                <strong>
                  This project is not affiliated with Waffle or its developer(s)
                  in any capacity.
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
    </main>
  );
}

export default App;
