import { type FC, type JSX, memo, useContext } from "react";
import {
  type BoardOrientation,
  FILE_NAMES,
  RANK_NAMES,
  type Square,
} from "../../business-logic/chess/chess-logic.ts";
import ChessBoardSquare from "./ChessBoardSquare.tsx";
import { ChessStateContext } from "../../react-contexts/chess-state-context.tsx";
import { ChessPiece } from "./ChessPiece.tsx";
import { pieceIDFromPieceIDOrState } from "../../business-logic/chess/chess-utils.ts";
import { AvailableTargets } from "./AvailableTargets.tsx";

export const ChessBoard: FC = function () {
  const boardOrientation: BoardOrientation = "1-to-8"; //TODO
  const { pieces } = useContext(ChessStateContext)!;

  return (
    <div className={`chess-board direction-${boardOrientation}`}>
      <div className="squares-container">
        <ChessBoardSquares {...{ boardOrientation }} />
      </div>
      <div className="pieces-container">
        {pieces.map((piece) => {
          const pieceID = pieceIDFromPieceIDOrState(piece.state);
          return <ChessPiece key={pieceID} piece={piece} data-piece-id={pieceID} />;
        })}
      </div>
      <div className="available-targets-container">
        <AvailableTargets />
      </div>
    </div>
  );
};

type ChessBoardSquaresProps = {
  boardOrientation: BoardOrientation;
  forceSquareInfo?: boolean;
};

const ChessBoardSquares = memo(function ({
  boardOrientation,
  forceSquareInfo,
}: ChessBoardSquaresProps) {
  const squares: JSX.Element[] = [];

  for (const rank of RANK_NAMES) {
    for (const file of FILE_NAMES) {
      const square = `${file}${rank}` as Square;
      squares.push(
        <ChessBoardSquare
          key={square}
          boardOrientation={boardOrientation}
          square={square}
          forceSquareInfo={forceSquareInfo}
        />,
      );
    }
  }

  // Default board texture (can be made configurable later)
  // For now, use plain styling

  return <>{squares}</>;
});
