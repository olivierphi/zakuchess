import { type FunctionalComponent as FC } from "preact";
import { useMemo } from "preact/hooks";
import { memo } from "preact/compat";
import { type BoardOrientation, type Square } from "../../business-logic/chess/chess-logic.ts";
import { fileAndRankFromSquare } from "../../business-logic/chess/chess-utils.ts";

interface ChessBoardSquareProps {
  boardOrientation: BoardOrientation;
  square: Square;
  forceSquareInfo?: boolean;
}

const ChessBoardSquare: FC<ChessBoardSquareProps> = memo(
  ({ boardOrientation, square, forceSquareInfo = false }) => {
    const [file, rank] = useMemo(() => fileAndRankFromSquare(square), [square]);

    const { squareInfo } = useMemo(() => {
      let displayedFile: string | null = null;
      let displayedRank: string | null = null;

      if (forceSquareInfo) {
        displayedFile = file;
        displayedRank = rank;
      } else {
        // With 90-degree rotation: ranks are columns, files are rows
        // Left column shows files, top row shows ranks
        switch (boardOrientation) {
          case "1-to-8":
            // Show file labels on the leftmost column (rank 1 column)
            if (rank === "1") displayedFile = file;
            // Show rank labels on the top row (file a row)
            if (file === "a") displayedRank = rank;
            break;
          case "8-to-1":
            // Show file labels on the leftmost column (rank 8 column)
            if (rank === "8") displayedFile = file;
            // Show rank labels on the top row (file h row)
            if (file === "h") displayedRank = rank;
            break;
        }
      }

      const squareInfo =
        displayedFile || displayedRank ? `${displayedFile || ""}${displayedRank || ""}` : null;

      return { squareInfo };
    }, [boardOrientation, square, file, rank, forceSquareInfo]);

    return (
      <div data-square={square}>
        {squareInfo && <span className="square-info">{squareInfo}</span>}
      </div>
    );
  },
);

ChessBoardSquare.displayName = "ChessBoardSquare";

export default ChessBoardSquare;
