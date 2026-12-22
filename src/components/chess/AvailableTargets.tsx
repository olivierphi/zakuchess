import { type FC, useContext } from "react";
import { ChessStateContext } from "../../react-contexts/chess-state-context.tsx";

export const AvailableTargets: FC = () => {
  const { availableTargets } = useContext(ChessStateContext);
  if (!availableTargets || availableTargets.length === 0) {
    return null;
  }

  //TODO: "data-can-move-here" is conditional

  return (
    <>
      {availableTargets.map((square) => (
        <div key={square} data-square={square} data-can-move-here="1">
          <div className="available-target-marker" />
        </div>
      ))}
    </>
  );
};
