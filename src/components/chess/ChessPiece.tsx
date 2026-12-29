import { type FC, useContext } from "react";
import { type GamePiece } from "../../business-logic/chess/chess-logic.ts";
import {
  ChessGameConfigContext,
  ChessStateContext,
  ChessStateDispatchContext,
} from "../../react-contexts/chess-state-context.tsx";
import {
  pieceRoleFromPieceID,
  pieceSymbolFromPieceRole,
  playerSideFromPieceID,
} from "../../business-logic/chess/chess-utils.ts";

type ChessPieceProps = {
  piece: GamePiece;
};

export const ChessPiece: FC<ChessPieceProps> = ({ piece }) => {
  const { selectedSquare, squaresWithPiecesThatCanMove, availableTargets, promotions } =
    useContext(ChessStateContext)!;
  const chessStateDispatch = useContext(ChessStateDispatchContext);
  const { boardId, factions, teams } = useContext(ChessGameConfigContext)!;

  const square = piece.square;
  const pieceID = piece.pieceID;
  const playerSide = playerSideFromPieceID(pieceID);
  const pieceRole = pieceRoleFromPieceID(pieceID);
  const piecePromotion = promotions[pieceID];
  const pieceSymbol = piecePromotion ?? pieceSymbolFromPieceRole(pieceRole);

  const teamMember = teams[playerSide].find((teamMember) => teamMember.id === pieceID);
  if (!teamMember) {
    console.error("ChessPiece: Could not find team member for piece", piece);
    return null;
  }
  const pieceFaction = teamMember.faction ?? factions[playerSide];

  const markerElement = <div className="chess-marker" data-faction={pieceFaction} />;
  const symbolElement = (
    <div
      className="chess-symbol"
      data-player-side={playerSide}
      data-symbol={pieceSymbol}
      data-faction={pieceFaction}
    />
  );
  const characterElement = (
    <div
      className="chess-character"
      data-player-side={playerSide}
      data-symbol={pieceSymbol}
      data-faction={pieceFaction}
      // Just a temporary test to check that we can find the right
      // team member for each chess piece we display:
    />
  );

  const canMove = squaresWithPiecesThatCanMove.includes(square);
  const isDisabled = !canMove;
  const isPotentialTarget = Boolean(availableTargets?.includes(square));

  const tagId = `piece-${boardId}-${playerSide}-${pieceID}`;

  // Ideally we would return either a `<button>` *or* or `<div>` depending on whether or not
  // the piece can move, but the movement CSS transition won't be plated if we swap the type of
  // the tag between 2 renderings :-/
  return (
    <button
      id={tagId}
      className="chess-piece"
      data-square={square}
      onClick={canMove ? () => chessStateDispatch({ type: "select", square }) : undefined}
      disabled={isDisabled ? true : undefined}
      data-selected={selectedSquare === square ? "1" : undefined}
      data-potential-target={isPotentialTarget ? "1" : undefined}
    >
      {markerElement}
      {canMove ? <div className="chess-marker-can-move" /> : null}
      {symbolElement}
      {characterElement}
    </button>
  );
};
