import { type FunctionComponent as FC } from "preact";
import { useDispatch, useGameState } from "../../react-contexts/chess-game-context.ts";
import { MovePiece } from "../../business-logic/chess/chess-events.ts";

export const AvailableTargets: FC = () => {
  const selectedSquare = useGameState((state) => state.selectedSquare);
  const availableTargets = useGameState((state) => state.availableTargets);
  const dispatch = useDispatch();

  if (!availableTargets || availableTargets.length === 0) {
    return null;
  }

  //TODO: "data-can-move-here" is conditional

  return (
    <>
      {availableTargets.map((square) => (
        <button
          key={square}
          data-square={square}
          data-can-move-here="1"
          onClick={() => {
            dispatch(new MovePiece(selectedSquare!, square));
          }}
        >
          <div className="available-target-marker" />
        </button>
      ))}
    </>
  );
};
