import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import type { Move } from 'chess.js';

interface GameState {
  id: string;
  whitePlayer: Player | null;
  blackPlayer: Player | null;
  type: string;
  mode: string;
  timeControl: string;
  status: string;
  result?: string;
  fen: string;
  pgn?: string;
  moves: Move[];
  whiteTime?: number;
  blackTime?: number;
  currentTurn: 'white' | 'black';
  aiDifficulty?: number;
  entryFee?: number;
  prize?: number;
  startedAt?: Date;
  endedAt?: Date;
}

interface Player {
  id: string;
  username: string;
  avatar?: string;
  eloRating: number;
  wins: number;
  losses: number;
  draws: number;
}

interface UseGameSocketOptions {
  gameId: string;
  userId: string;
  onGameUpdate?: (state: GameState) => void;
  onError?: (error: string) => void;
  onPlayerJoined?: (data: { userId: string; username: string }) => void;
  onPlayerResigned?: (data: { userId: string }) => void;
  onDrawOffered?: (data: { fromUserId: string }) => void;
  onDrawAccepted?: () => void;
  onDrawDeclined?: (data: { byUserId: string }) => void;
}

export function useGameSocket({
  gameId,
  userId,
  onGameUpdate,
  onError,
  onPlayerJoined,
  onPlayerResigned,
  onDrawOffered,
  onDrawAccepted,
  onDrawDeclined,
}: UseGameSocketOptions) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const resignInProgressRef = useRef(false);

  // Initialize socket connection
  useEffect(() => {
    const serverUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';
    const newSocket = io(`${serverUrl}/game`, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    // Connection events
    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to game server');

      // Authenticate
      newSocket.emit('authenticate', { userId });

      // Join game room
      newSocket.emit('joinGame', { gameId, userId });
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from game server');
    });

    newSocket.on('authenticated', (data: { userId: string; socketId: string }) => {
      console.log('Authenticated:', data);
    });

    // Game events
    newSocket.on('gameState', (payload: { gameId: string; state: GameState }) => {
      console.log('Game state update:', payload.state);
      setGameState(payload.state);
      // Reset resign guard when game reaches a terminal state
      if (payload.state.status === 'COMPLETED') {
        resignInProgressRef.current = false;
      }
      onGameUpdate?.(payload.state);
    });

    newSocket.on('gameError', (payload: { gameId: string; error: string }) => {
      console.error('Game error:', payload.error);
      onError?.(payload.error);
    });

    newSocket.on('playerJoined', (data: { gameId: string; userId: string; username: string }) => {
      console.log('Player joined:', data);
      onPlayerJoined?.(data);
    });

    newSocket.on('playerResigned', (data: { gameId: string; userId: string }) => {
      console.log('Player resigned:', data);
      onPlayerResigned?.(data);
    });

    newSocket.on('drawOffered', (data: { gameId: string; fromUserId: string }) => {
      console.log('Draw offered:', data);
      onDrawOffered?.(data);
    });

    newSocket.on('drawAccepted', (data: { gameId: string }) => {
      console.log('Draw accepted:', data);
      onDrawAccepted?.();
    });

    newSocket.on('drawDeclined', (data: { gameId: string; byUserId: string }) => {
      console.log('Draw declined:', data);
      onDrawDeclined?.(data);
    });

    newSocket.on('gameStarted', (data: { gameId: string }) => {
      console.log('Game started:', data);
      // Game state will be updated automatically via gameState event
    });

    newSocket.on('timerUpdate', (data: { gameId: string; whiteTime: number; blackTime: number }) => {
      setGameState((prev) =>
        prev
          ? {
              ...prev,
              whiteTime: data.whiteTime,
              blackTime: data.blackTime,
            }
          : null,
      );
    });

    // Cleanup
    return () => {
      newSocket.emit('leaveGame', { gameId });
      newSocket.disconnect();
    };
  }, [gameId, userId]);

  // Make a move
  const makeMove = useCallback(
    (move: { from: string; to: string; promotion?: string }) => {
      if (!socket || !isConnected) {
        console.error('Socket not connected');
        return;
      }

      socket.emit('makeMove', {
        gameId,
        userId,
        move,
      });
    },
    [socket, isConnected, gameId, userId],
  );

  // Resign
  const resign = useCallback(() => {
    if (!socket || !isConnected) {
      console.error('Socket not connected');
      return;
    }
    if (resignInProgressRef.current) {
      console.warn('Resign already in progress, ignoring duplicate');
      return;
    }
    resignInProgressRef.current = true;
    socket.emit('resign', { gameId, userId });
  }, [socket, isConnected, gameId, userId]);

  // Offer draw
  const offerDraw = useCallback(() => {
    if (!socket || !isConnected) {
      console.error('Socket not connected');
      return;
    }

    socket.emit('offerDraw', { gameId, userId });
  }, [socket, isConnected, gameId, userId]);

  // Respond to draw
  const respondDraw = useCallback(
    (accept: boolean) => {
      if (!socket || !isConnected) {
        console.error('Socket not connected');
        return;
      }

      socket.emit('respondDraw', { gameId, userId, accept });
    },
    [socket, isConnected, gameId, userId],
  );

  return {
    socket,
    isConnected,
    gameState,
    makeMove,
    resign,
    offerDraw,
    respondDraw,
  };
}
