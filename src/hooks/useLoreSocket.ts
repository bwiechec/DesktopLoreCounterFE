import { useState, useEffect, useRef, useCallback } from "react";
import type {
  BestOfFormat,
  ClientWsMessage,
  CoinFlipResult,
  ConnectionStatus,
  MatchState,
  Player,
  ServerWsMessage,
} from "../types/lore";

const WS_URL = import.meta.env.VITE_WS_URL ?? "ws://localhost:8080";

interface UseLoreSocketParams {
  roomCode: string;
  playerName: string | null;
  isCreator: boolean;
  maxPlayers: 2 | 3 | 4;
  onJoined?: () => void;
}

interface UseLoreSocketResult {
  me: { id?: string; name: string; lore: number; connected?: boolean };
  opponents: Player[];
  status: ConnectionStatus;
  error: string | null;
  coinFlip: CoinFlipResult | null;
  match: MatchState;
  updateMyLore: (delta: number) => void;
  resetGame: () => void;
  flipCoin: () => void;
  setBestOf: (bestOf: BestOfFormat) => void;
  toggleWin: (playerId: string) => void;
}

export function useLoreSocket({
  roomCode,
  playerName,
  isCreator,
  maxPlayers,
  onJoined,
}: UseLoreSocketParams): UseLoreSocketResult {
  const [players, setPlayers] = useState<Player[]>([]);
  const [myId, setMyId] = useState<string | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("CONNECTING");
  const [error, setError] = useState<string | null>(null);
  const [coinFlip, setCoinFlip] = useState<CoinFlipResult | null>(null);
  const [match, setMatch] = useState<MatchState>({ bestOf: 1, wins: {} });

  const wsRef = useRef<WebSocket | null>(null);
  const onJoinedRef = useRef(onJoined);

  useEffect(() => {
    onJoinedRef.current = onJoined;
  }, [onJoined]);

  const sendMessage = useCallback((msg: ClientWsMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  useEffect(() => {
    if (!roomCode || !playerName) return;

    let isCancelled = false;
    const socket = new WebSocket(WS_URL);
    wsRef.current = socket;

    socket.onopen = () => {
      if (isCancelled) {
        socket.close();
        return;
      }

      setStatus("CONNECTED");
      setError(null);

      const joinPayload: ClientWsMessage = isCreator
        ? { type: "CREATE_ROOM", roomCode, playerName, maxPlayers }
        : { type: "JOIN_ROOM", roomCode, playerName };

      socket.send(JSON.stringify(joinPayload));
    };

    socket.onmessage = (event: MessageEvent<string>) => {
      if (isCancelled) return;
      try {
        const data = JSON.parse(event.data) as ServerWsMessage;

        switch (data.type) {
          case "ROOM_JOINED":
            setMyId(data.playerId);
            setPlayers(data.players);
            if (data.match) setMatch(data.match);
            onJoinedRef.current?.();
            break;
          case "ROOM_STATE":
            setPlayers(data.players);
            if (data.match) setMatch(data.match);
            break;
          case "COIN_FLIPPED":
            setCoinFlip(data.result);
            break;
          case "ERROR":
            setError(data.message);
            break;
        }
      } catch (err) {
        console.error("Błąd parsowania wiadomości WS:", err);
      }
    };

    socket.onclose = () => {
      if (!isCancelled) {
        setStatus("DISCONNECTED");
      }
    };

    socket.onerror = () => {
      if (!isCancelled) {
        setError("Nie udało się połączyć z serwerem WebSocket.");
        socket.close();
      }
    };

    return () => {
      isCancelled = true;
      socket.close();
    };
  }, [roomCode, playerName, isCreator, maxPlayers]);

  const updateMyLore = useCallback(
    (delta: number) => {
      setPlayers((prev) =>
        prev.map((p) => {
          if (p.id !== myId) return p;
          const nextLore = Math.max(0, Math.min(20, p.lore + delta));
          sendMessage({ type: "UPDATE_LORE", roomCode, lore: nextLore });
          return { ...p, lore: nextLore };
        }),
      );
    },
    [myId, roomCode, sendMessage],
  );

  const resetGame = useCallback(() => {
    sendMessage({ type: "RESET_GAME", roomCode });
  }, [roomCode, sendMessage]);

  const flipCoin = useCallback(() => {
    sendMessage({ type: "FLIP_COIN", roomCode });
  }, [roomCode, sendMessage]);

  const setBestOf = useCallback(
    (bestOf: BestOfFormat) => {
      setMatch((prev) => ({ ...prev, bestOf }));
      sendMessage({ type: "SET_BEST_OF", roomCode, bestOf });
    },
    [roomCode, sendMessage],
  );

  const toggleWin = useCallback(
    (playerId: string) => {
      sendMessage({ type: "TOGGLE_WIN", roomCode, playerId });
    },
    [roomCode, sendMessage],
  );

  const me = players.find((p) => p.id === myId) ?? {
    id: myId ?? undefined,
    name: playerName ?? "Gracz",
    lore: 0,
    connected: status === "CONNECTED",
  };
  const opponents = players.filter((p) => p.id !== myId);

  return {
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
  };
}
