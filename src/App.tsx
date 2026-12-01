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
  return [
    [
      { value: null, confidence: 0, isSum: false },
      { value: 1, confidence: 1, isSum: false },
      { value: 2, confidence: 2, isSum: false },
      { value: 3, confidence: 3, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
    ],
    [
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: true },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: true },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: true },
      { value: null, confidence: 0, isSum: false },
    ],
    [
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
    ],
    [
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: true },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: true },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: true },
      { value: null, confidence: 0, isSum: false },
    ],
    [
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
    ],
    [
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: true },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: true },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: true },
      { value: null, confidence: 0, isSum: false },
    ],
    [
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
      { value: null, confidence: 0, isSum: false },
    ],
  ];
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
  const [lastUsedConfidence, setLastUsedConfidence] = useState(3);
  const arrowGrid = createArrowGrid();

  function updateTile(
    newValue: number | null,
    newConfidence: number | null,
    x: number,
    y: number,
  ) {
    let newGrid = grid;
    newGrid[x][y] = {
      value:
        newValue === null ? grid[x][y].value : newValue === 0 ? null : newValue,
      confidence:
        newConfidence === null
          ? newValue === 0
            ? 0
            : grid[x][y].confidence
          : newConfidence,
      isSum: grid[x][y].isSum,
    };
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

        <div className="confidence-controls"></div>
      </section>
    </main>
  );
}

export default App;
