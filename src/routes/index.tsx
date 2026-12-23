import { useState, type SyntheticEvent } from "react";
import {
  createFileRoute,
  useNavigate,
  useSearch,
} from "@tanstack/react-router";
import {
  Button,
  Card,
  Label,
  TextInput,
  Tabs,
  TabItem,
  Select,
} from "flowbite-react";
import { HiLogin, HiPlusCircle } from "react-icons/hi";

const STORAGE_KEY = "lorcana_player_name";

export interface HomeSearchParams {
  code?: string;
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): HomeSearchParams => {
    const rawCode =
      typeof search.code === "string" ? search.code.trim().toUpperCase() : "";
    return rawCode ? { code: rawCode } : {};
  },
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/" });

  const [playerName, setPlayerName] = useState<string>(
    () => sessionStorage.getItem(STORAGE_KEY) ?? "",
  );
  // Inicjalizujemy kod pokoju z URL (?code=...)
  const [roomCode, setRoomCode] = useState<string>(search.code ?? "");
  const [maxPlayers, setMaxPlayers] = useState<"2" | "3" | "4">("2");

  const saveName = (name: string): string => {
    const trimmed = name.trim();
    sessionStorage.setItem(STORAGE_KEY, trimmed);
    return trimmed;
  };

  const handleJoin = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanName = saveName(playerName);
    const cleanCode = roomCode.trim().toUpperCase();
    if (!cleanName || !cleanCode) return;

    void navigate({
      to: "/room/$roomCode",
      params: { roomCode: cleanCode },
      search: {},
    });
  };

  const handleCreate = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanName = saveName(playerName);
    if (!cleanName) return;

    const newCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    sessionStorage.setItem(
      `lorcana_create_${newCode}`,
      JSON.stringify({ maxPlayers: Number(maxPlayers) }),
    );

    void navigate({
      to: "/room/$roomCode",
      params: { roomCode: newCode },
      search: {},
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-white">
      <Card className="w-full max-w-md border-slate-800 bg-slate-900">
        <div className="mb-2 text-center">
          <h1 className="text-2xl font-bold text-amber-400">
            Desktop Lorcana Lore Counter
          </h1>
          <p className="text-sm text-slate-400">
            {search.code
              ? `Zaproszenie do pokoju ${search.code} — wpisz swoją nazwę`
              : "Połącz się z przeciwnikiem na żywo"}
          </p>
        </div>

        <Tabs aria-label="Opcje pokoju" variant="underline">
          <TabItem active title="Dołącz do pokoju" icon={HiLogin}>
            <form onSubmit={handleJoin} className="flex flex-col gap-4">
              <div>
                <Label htmlFor="join-name" className="text-slate-200">
                  Twoja nazwa gracza
                </Label>
                <TextInput
                  id="join-name"
                  placeholder="np. Mickey"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  autoFocus={Boolean(search.code)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="room-code" className="text-slate-200">
                  Kod pokoju
                </Label>
                <TextInput
                  id="room-code"
                  placeholder="np. AB12CD"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  maxLength={8}
                  required
                />
              </div>
              <Button type="submit" color="indigo" className="mt-2">
                Wejdź do gry
              </Button>
            </form>
          </TabItem>

          <TabItem title="Utwórz pokój" icon={HiPlusCircle}>
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <div>
                <Label htmlFor="create-name" className="text-slate-200">
                  Twoja nazwa gracza
                </Label>
                <TextInput
                  id="create-name"
                  placeholder="np. Elsa"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="max-players" className="text-slate-200">
                  Limit graczy
                </Label>
                <Select
                  id="max-players"
                  value={maxPlayers}
                  onChange={(e) =>
                    setMaxPlayers(e.target.value as "2" | "3" | "4")
                  }
                >
                  <option value="2">2 graczy (1 vs 1)</option>
                  <option value="3">3 graczy (Multiplayer)</option>
                  <option value="4">4 graczy (Multiplayer)</option>
                </Select>
              </div>
              <Button type="submit" color="indigo" className="mt-2">
                Utwórz i dołącz
              </Button>
            </form>
          </TabItem>
        </Tabs>
      </Card>
    </div>
  );
}
