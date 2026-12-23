import { useCallback, useEffect } from "react";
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

const STORAGE_KEY = "lorcana_player_name";

export const Route = createFileRoute("/room/$roomCode")({
  component: RoomRoutePage,
});

function RoomRoutePage() {
  const { roomCode } = useParams({ from: "/room/$roomCode" });
  const navigate = useNavigate();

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

  const { me, opponents, status, error, updateMyLore, resetGame } =
    useLoreSocket({
      roomCode: normalizedCode,
      playerName,
      isCreator,
      maxPlayers,
      onJoined: handleJoined,
    });

  const copyCode = () => {
    void navigator.clipboard.writeText(normalizedCode);
  };

  if (!playerName) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">
      <Navbar
        fluid
        className="border-b border-slate-800 bg-slate-900 [&>div]:gap-3"
      >
        <div className="flex items-center gap-3">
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
        </div>

        <div className="flex items-center gap-3">
          <ConnectionBadge status={status} />
          <Button size="xs" color="gray" onClick={resetGame}>
            <HiRefresh className="mr-1 h-4 w-4" />
            Reset
          </Button>
        </div>
      </Navbar>

      {error && (
        <div className="p-4 pb-0">
          <Alert color="failure">{error}</Alert>
        </div>
      )}

      <main className="grid flex-1 grid-cols-1 gap-4 p-4 md:grid-cols-2">
        <LorePanel
          title={`${me.name} (Ty)`}
          lore={me.lore}
          isOpponent={false}
          onChange={updateMyLore}
        />

        {opponents.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {opponents.map((opp) => (
              <LorePanel
                key={opp.id}
                title={opp.name}
                lore={opp.lore}
                isOpponent={true}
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
