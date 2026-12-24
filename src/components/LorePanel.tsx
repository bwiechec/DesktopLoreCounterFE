import { Button, Card } from "flowbite-react";
import { useEffect } from "react";
import { HiMinus, HiPlus } from "react-icons/hi";
import type { BestOfFormat } from "../types/lore";
import { WinStars } from "./WinStars";

export interface LorePanelProps {
  title: string;
  lore: number;
  isOpponent?: boolean;
  onChange?: (delta: number) => void;
  bestOf?: BestOfFormat;
  wins?: number;
  interactiveStars?: boolean;
  onToggleWin?: () => void;
}

export function LorePanel({
  title,
  lore,
  isOpponent = false,
  onChange,
  bestOf = 1,
  wins = 0,
  interactiveStars = false,
  onToggleWin,
}: LorePanelProps) {
  const isWinner = lore >= 20;

  useEffect(() => {
    if (isOpponent) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowUp" || event.key === "ArrowRight") {
        onChange?.(1);
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
        onChange?.(-1);
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onChange, isOpponent]);

  return (
    <Card
      className={`flex h-full flex-col items-center justify-between border-2 transition-colors ${
        isOpponent
          ? "border-rose-500/30 bg-slate-900 text-white"
          : "border-indigo-500/30 bg-slate-900 text-white"
      } ${isWinner ? "ring-4 ring-amber-400" : ""}`}
    >
      <div className="flex w-full flex-col items-center gap-2 text-center">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <h2
            className={`text-xl font-bold tracking-widest uppercase ${
              isOpponent ? "text-rose-400" : "text-indigo-400"
            }`}
          >
            {title}
          </h2>
          {bestOf > 1 && (
            <WinStars
              bestOf={bestOf}
              wins={wins}
              interactive={interactiveStars}
              onToggle={onToggleWin}
            />
          )}
        </div>
        {isWinner && (
          <span className="inline-block rounded bg-amber-400/20 px-2 py-0.5 text-xs font-semibold text-amber-300">
            ZWYCIĘSTWO!
          </span>
        )}
      </div>

      {/* Główny licznik Lore */}
      <div className="my-8 flex flex-col items-center justify-center">
        <span className="text-9xl font-extrabold tracking-tight tabular-nums">
          {lore}
        </span>
        <span className="text-sm tracking-widest text-slate-400 uppercase">
          / 20 Lore
        </span>
      </div>

      {/* Przyciski sterujące (tylko dla gracza) */}
      <div className="w-full max-w-xs">
        {!isOpponent && onChange ? (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Button
                size="xl"
                color="red"
                outline
                onClick={() => onChange(-1)}
                disabled={lore <= 0}
                aria-label="Odejmij 1 Lore"
              >
                <HiMinus className="h-6 w-6" />
              </Button>
              <Button
                size="xl"
                color="indigo"
                onClick={() => onChange(1)}
                disabled={lore >= 20}
                aria-label="Dodaj 1 Lore"
              >
                <HiPlus className="h-6 w-6" />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button
                size="sm"
                color="dark"
                onClick={() => onChange(-2)}
                disabled={lore <= 0}
              >
                -2 Lore
              </Button>
              <Button
                size="sm"
                color="dark"
                onClick={() => onChange(2)}
                disabled={lore >= 20}
              >
                +2 Lore
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-4 text-center text-sm text-slate-500">
            Synchronizacja na żywo...
          </div>
        )}
      </div>
    </Card>
  );
}
