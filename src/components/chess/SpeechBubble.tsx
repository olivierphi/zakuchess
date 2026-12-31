import type { FunctionalComponent as FC, ComponentChild as ReactNode } from "preact";
import {
  useDispatch,
  useGameConfig,
  useGameState,
} from "../../react-contexts/chess-game-context.ts";
import { ChessCharacter } from "./ChessCharacter.tsx";
import {
  pieceSymbolFrommPieceID,
  playerSideFromPieceID,
} from "../../business-logic/chess/chess-utils.ts";
import { SetSpeechBubble } from "../../business-logic/chess/chess-events.ts";

export const SpeechBubble: FC = () => {
  const { factions, teams } = useGameConfig();
  const dispatch = useDispatch();
  const speech = useGameState((state) => state.speech);
  const promotions = useGameState((state) => state.promotions);

  if (!speech) {
    return null;
  }
  const { square, text, characterToDisplay: pieceID, duration } = speech;

  let characterDisplay: ReactNode = null;
  if (pieceID) {
    const playerSide = playerSideFromPieceID(pieceID);
    const pieceSymbol = promotions[pieceID] ?? pieceSymbolFrommPieceID(pieceID);
    const teamMember = teams[playerSide].find((teamMember) => teamMember.id === pieceID);
    if (!teamMember) {
      console.error("ChessPiece: Could not find team member for piece", pieceID);
      return null;
    }
    const pieceFaction = teamMember.faction ?? factions[playerSide];

    characterDisplay = (
      <ChessCharacter
        playerSide={playerSide}
        pieceSymbol={pieceSymbol}
        pieceFaction={pieceFaction}
      />
    );
  }

  if (duration) {
    setTimeout(() => dispatch(new SetSpeechBubble(null)), duration * 1000);
  }

  return (
    <div data-square={square} className="speech-bubble-outer">
      <div className="speech-bubble">
        <div className="bubble-content">
          <button className="close-button" onClick={() => dispatch(new SetSpeechBubble(null))}>
            close [&times;]
          </button>
          <p className="text" dangerouslySetInnerHTML={{ __html: text }} />
          {characterDisplay ? <div className="character-display">{characterDisplay}</div> : null}
        </div>
        <div className="tail" />
      </div>
    </div>
  );
};
