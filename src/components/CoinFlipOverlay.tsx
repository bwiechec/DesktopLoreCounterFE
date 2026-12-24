import { useEffect, useState } from "react";
import { Button } from "flowbite-react";
import type { CoinFlipResult } from "../types/lore";

interface CoinFlipOverlayProps {
  coinFlip: CoinFlipResult | null;
  myId?: string;
  canFlipAgain?: boolean;
  onFlipAgain: () => void;
  onClose: () => void;
}

export function CoinFlipOverlay({
  coinFlip,
  myId,
  canFlipAgain = true,
  onFlipAgain,
  onClose,
}: CoinFlipOverlayProps) {
  const [isSpinning, setIsSpinning] = useState(false);

  useEffect(() => {
    if (!coinFlip) return;

    setIsSpinning(true);
    const timer = window.setTimeout(() => {
      setIsSpinning(false);
    }, 1100);

    return () => window.clearTimeout(timer);
  }, [coinFlip?.timestamp]);

  if (!coinFlip) return null;

  const isMe = Boolean(myId && coinFlip.winnerId === myId);
  const label = isMe ? "Ty" : "Przeciwnik";
  const flipClass = isMe
    ? "animate-coin-flip-me"
    : "animate-coin-flip-opponent";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs">
      <div className="flex w-full max-w-sm flex-col items-center gap-5 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center shadow-2xl">
        <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
          Kto zaczyna?
        </p>

        <div className="h-36 w-36 perspective-[900px]">
          <div
            key={coinFlip.timestamp}
            className={`relative h-full w-full transform-3d ${flipClass}`}
          >
            {/* Strona: Ty */}
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full border-4 border-amber-300 bg-linear-to-br from-amber-400 to-amber-600 text-slate-950 shadow-lg backface-hidden">
              <span className="text-xs font-bold tracking-wider uppercase opacity-80">
                Moneta
              </span>
              <span className="text-2xl font-black">Ty</span>
            </div>

            {/* Strona: Przeciwnik */}
            <div className="absolute inset-0 flex rotate-y-180 flex-col items-center justify-center rounded-full border-4 border-indigo-300 bg-linear-to-br from-indigo-500 to-indigo-800 text-white shadow-lg backface-hidden">
              <span className="text-xs font-bold tracking-wider uppercase opacity-80">
                Moneta
              </span>
              <span className="text-xl font-black">Przeciwnik</span>
            </div>
          </div>
        </div>

        <div className="min-h-14">
          {isSpinning ? (
            <p className="text-lg font-semibold text-slate-300">
              Rzut w toku...
            </p>
          ) : (
            <>
              <p className="text-2xl font-extrabold text-white">
                Zaczyna: <span className="text-amber-400">{label}</span>
              </p>
              {!isMe && (
                <p className="mt-1 text-sm text-slate-400">
                  {coinFlip.winnerName}
                </p>
              )}
            </>
          )}
        </div>

        <div className="flex w-full gap-2">
          <Button
            color="warning"
            className="flex-1"
            disabled={isSpinning || !canFlipAgain}
            onClick={onFlipAgain}
          >
            Rzuć jeszcze raz
          </Button>
          <Button color="gray" onClick={onClose}>
            Zamknij
          </Button>
        </div>
      </div>
    </div>
  );
}
