import { type FC, useContext } from "react";
import {
  ChessStateContext,
  ChessStateDispatchContext,
} from "../../react-contexts/chess-state-context.tsx";

export const AvailableTargets: FC = () => {
  const { availableTargets, selectedSquare } = useContext(ChessStateContext)!;
  const chessStateDispatch = useContext(ChessStateDispatchContext);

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
            chessStateDispatch({ type: "move", from: selectedSquare!, to: square });
          }}
        >
          <div className="available-target-marker" />
        </button>
      ))}
    </>
  );
};
