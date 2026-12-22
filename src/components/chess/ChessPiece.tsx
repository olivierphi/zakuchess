import { type FC, type HTMLAttributes, useContext } from "react";
import { type GamePiece } from "../../business-logic/chess/chess-logic.ts";
import {
  ChessStateContext,
  ChessStateDispatchContext,
} from "../../react-contexts/chess-state-context.tsx";
import {
  pieceIDFromPieceIDOrState,
  pieceRoleFromPieceID,
  pieceSymbolFromPieceRole,
  playerSideFromPieceID,
} from "../../business-logic/chess/chess-utils.ts";

type ChessPieceProps = {
  piece: GamePiece;
};

export const ChessPiece: FC<ChessPieceProps> = ({ piece }) => {
  const chessState = useContext(ChessStateContext);
  const chessStateDispatch = useContext(ChessStateDispatchContext);

  const square = piece.square;
  const playerSide = playerSideFromPieceID(piece.state);
  const pieceID = pieceIDFromPieceIDOrState(piece.state);
  const pieceRole = pieceRoleFromPieceID(pieceID);
  const pieceSymbol = pieceSymbolFromPieceRole(pieceRole);

  const teamMember = chessState.teams[playerSide].find((teamMember) => teamMember.id === pieceID);
  if (!teamMember) {
    console.error("ChessPiece: Could not find team member for piece", piece);
    return null;
  }
  const pieceFaction = teamMember.faction ?? chessState.factions[playerSide];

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
      data-name={(teamMember.name ?? []).join(" ")}
    />
  );

  const canMove = chessState.squaresWithPiecesThatCanMove.includes(square);

  const ChessPieceTag = canMove ? "button" : "div";
  const tagId = `piece-${chessState.boardId}-${playerSide}-${pieceID}`;

  let additionalProps: HTMLAttributes<HTMLDivElement | HTMLButtonElement> & {
    "data-selected"?: "1";
  } = {};
  if (canMove) {
    additionalProps["onClick"] = () => {
      chessStateDispatch({ type: "select", square });
    };
  }
  if (chessState.selectedSquare === square) {
    additionalProps["data-selected"] = "1";
  }

  return (
    <ChessPieceTag id={tagId} className="chess-piece" data-square={square} {...additionalProps}>
      {markerElement}
      {canMove ? <div className="chess-marker-can-move" /> : null}
      {symbolElement}
      {characterElement}
    </ChessPieceTag>
  );
};
