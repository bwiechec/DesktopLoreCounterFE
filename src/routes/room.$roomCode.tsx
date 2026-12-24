import { useCallback, useEffect, useState } from "react";
import { CoinFlipOverlay } from "../components/CoinFlipOverlay";
import {
  createFileRoute,
  useNavigate,
  useParams,
} from "@tanstack/react-router";
import { Alert, Badge, Button, Navbar, NavbarBrand } from "flowbite-react";
import { HiArrowLeft, HiClipboardCopy, HiRefresh } from "react-icons/hi";
import { ConnectionBadge } from "../components/ConnectionBadge";
import { LorePanel } from "../components/LorePanel";
import { useLoreSocket } from "../hooks/useLoreSocket";
import type { BestOfFormat } from "../types/lore";

const STORAGE_KEY = "lorcana_player_name";

export const Route = createFileRoute("/room/$roomCode")({
  component: RoomRoutePage,
});

function RoomRoutePage() {
  const { roomCode } = useParams({ from: "/room/$roomCode" });
  const navigate = useNavigate();
  const [showCoinModal, setShowCoinModal] = useState(false);

  const normalizedCode = roomCode.trim().toUpperCase();
  const playerName = sessionStorage.getItem(STORAGE_KEY);

  // Odczytujemy flagę tworzenia pokoju zapisaną w index.tsx
  const createKey = `lorcana_create_${normalizedCode}`;
  const createRaw = sessionStorage.getItem(createKey);
  const createData = createRaw
    ? (JSON.parse(createRaw) as { maxPlayers?: 2 | 3 | 4 })
    : null;

  const isCreator = Boolean(createData);
  const maxPlayers = createData?.maxPlayers ?? 2;

  useEffect(() => {
    if (!playerName) {
      void navigate({
        to: "/",
        search: { code: normalizedCode },
        replace: true,
      });
    }
  }, [playerName, normalizedCode, navigate]);

  const handleJoined = useCallback(() => {
    sessionStorage.removeItem(createKey);
  }, [createKey]);

  const {
    me,
    opponents,
    status,
    error,
    coinFlip,
    match,
    updateMyLore,
    resetGame,
    flipCoin,
    setBestOf,
    toggleWin,
  } = useLoreSocket({
    roomCode: normalizedCode,
    playerName,
    isCreator,
    maxPlayers,
    onJoined: handleJoined,
  });

  const canFlipCoin = opponents.length >= 1 && status === "CONNECTED";

  useEffect(() => {
    if (coinFlip?.timestamp) {
      setShowCoinModal(true);
    }
  }, [coinFlip?.timestamp]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "r") {
        resetGame();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [roomCode, resetGame]);

  const copyCode = () => {
    void navigator.clipboard.writeText(normalizedCode);
  };

  if (!playerName) {
    return null;
  }

  const neededWins = Math.ceil(match.bestOf / 2);
  const matchWinner = Object.entries(match.wins).find(
    ([, count]) => count >= neededWins,
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">
      <Navbar
        fluid
        className="border-b border-slate-800 bg-slate-900 [&>div]:gap-3"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="xs"
            color="gray"
            onClick={() => void navigate({ to: "/" })}
            title="Wróć na stronę główną"
          >
            <HiArrowLeft className="h-4 w-4" />
          </Button>
          <NavbarBrand as="div" className="gap-2">
            <span className="text-lg font-bold text-amber-400">Pokój:</span>
            <Badge
              color="indigo"
              size="sm"
              className="font-mono tracking-wider"
            >
              {normalizedCode}
            </Badge>
          </NavbarBrand>
          <Button size="xs" color="dark" onClick={copyCode} title="Kopiuj kod">
            Skopiuj kod <HiClipboardCopy className="ml-1 h-4 w-4" />
          </Button>
          <div className="flex items-center gap-1 rounded-lg bg-slate-800 p-0.5">
            {([1, 3, 5] as BestOfFormat[]).map((bo) => (
              <button
                key={bo}
                type="button"
                onClick={() => setBestOf(bo)}
                className={`cursor-pointer rounded-md px-2 py-0.5 text-xs font-semibold transition ${
                  match.bestOf === bo
                    ? "bg-amber-400 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                BO{bo}
              </button>
            ))}
          </div>
          <Button
            size="xs"
            color="warning"
            disabled={!canFlipCoin}
            onClick={() => {
              setShowCoinModal(true);
              flipCoin();
            }}
          >
            Rzut monetą
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <ConnectionBadge status={status} />
          <Button size="xs" color="gray" onClick={resetGame}>
            <HiRefresh className="mr-1 h-4 w-4" />
            Reset (r)
          </Button>
        </div>
      </Navbar>

      {error && (
        <div className="p-4 pb-0">
          <Alert color="failure">{error}</Alert>
        </div>
      )}

      {matchWinner && match.bestOf > 1 && (
        <div className="p-4 pb-0">
          <Alert color="success">
            Mecz BO{match.bestOf} zakończony — wygrywa{" "}
            <span className="font-bold">
              {matchWinner[0] === me.id
                ? `${me.name} (Ty)`
                : (opponents.find((p) => p.id === matchWinner[0])?.name ??
                  "Przeciwnik")}
            </span>
            !
          </Alert>
        </div>
      )}

      {showCoinModal && (
        <CoinFlipOverlay
          coinFlip={coinFlip}
          myId={me.id}
          canFlipAgain={canFlipCoin}
          onFlipAgain={flipCoin}
          onClose={() => setShowCoinModal(false)}
        />
      )}

      <main className="grid flex-1 grid-cols-1 gap-4 p-4 md:grid-cols-2">
        <LorePanel
          title={`${me.name} (Ty)`}
          lore={me.lore}
          isOpponent={false}
          onChange={updateMyLore}
          bestOf={match.bestOf}
          wins={me.id ? (match.wins[me.id] ?? 0) : 0}
          interactiveStars
          onToggleWin={() => me.id && toggleWin(me.id)}
        />

        {opponents.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {opponents.map((opp) => (
              <LorePanel
                key={opp.id}
                title={opp.name}
                lore={opp.lore}
                isOpponent={true}
                bestOf={match.bestOf}
                wins={match.wins[opp.id] ?? 0}
              />
            ))}
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-700 bg-slate-900/50 p-6 text-center text-slate-400">
            <p className="text-lg font-semibold">
              Oczekiwanie na przeciwnika...
            </p>
            <p className="mt-2 text-sm">
              Podaj mu kod pokoju:{" "}
              <span className="font-mono font-bold text-amber-400">
                {normalizedCode}
              </span>
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
