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
                  isSum: tile.isSum,
                }
              : tile,
          )
        : row,
    );

    setGrid(newGrid);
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
    </main>
  );
}

export default App;
