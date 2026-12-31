import { type FunctionComponent as FC, type ComponentChild as ReactNode } from "preact";
import { memo } from "preact/compat";
import {
  type BoardOrientation,
  FILE_NAMES,
  RANK_NAMES,
  type Square,
} from "../../business-logic/chess/chess-logic.ts";
import ChessBoardSquare from "./ChessBoardSquare.tsx";
import { ChessPiece } from "./ChessPiece.tsx";
import { AvailableTargets } from "./AvailableTargets.tsx";
import { useGameState } from "../../react-contexts/chess-game-context.ts";
import { SpeechBubble } from "./SpeechBubble.tsx";

export const ChessBoard: FC = function () {
  const pieces = useGameState((state) => state.pieces);
  const boardOrientation: BoardOrientation = "1-to-8"; //TODO

  return (
    <div className={`chess-board direction-${boardOrientation}`}>
      <div className="squares-container">
        <ChessBoardSquares {...{ boardOrientation }} />
      </div>
      <div className="pieces-container">
        {pieces.map((piece) => {
          const pieceID = piece.pieceID;
          return <ChessPiece key={pieceID} piece={piece} data-piece-id={pieceID} />;
        })}
      </div>
      <div className="available-targets-container">
        <AvailableTargets />
      </div>
      <div className="speech-container">
        <SpeechBubble />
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
  const squares: ReactNode[] = [];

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
