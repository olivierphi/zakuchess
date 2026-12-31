import { type FunctionalComponent as FC } from "preact";
import { memo } from "preact/compat";
import type { PlayerSide, PieceSymbol, Faction } from "../../business-logic/chess/chess-logic.ts";

type ChessCharacterProps = {
  playerSide: PlayerSide;
  pieceSymbol: PieceSymbol;
  pieceFaction: Faction;
};

export const ChessCharacter: FC<ChessCharacterProps> = memo(
  ({ playerSide, pieceSymbol, pieceFaction }) => {
    return (
      <div
        className="chess-character"
        data-player-side={playerSide}
        data-symbol={pieceSymbol}
        data-faction={pieceFaction}
      />
    );
  },
);
