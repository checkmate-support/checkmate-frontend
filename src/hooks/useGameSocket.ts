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
  gameId?: string; // Optional for session-based join
  sessionId?: string; // Optional for session-based join
  userId: string;
  onGameUpdate?: (state: GameState) => void;
  onError?: (error: string) => void;
  onPlayerJoined?: (data: { userId: string; username: string }) => void;
  onPlayerResigned?: (data: { gameId: string; userId: string; result: string; status: string }) => void;
  onDrawOffered?: (data: { fromUserId: string }) => void;
  onDrawAccepted?: () => void;
  onDrawDeclined?: (data: { byUserId: string }) => void;
}

export function useGameSocket({
  gameId,
  sessionId,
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
  const [isAiThinking, setIsAiThinking] = useState(false);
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

      // Join game room - support both direct gameId and sessionId
      if (sessionId) {
        console.log('Joining game via sessionId:', sessionId);
        newSocket.emit('joinGame', { sessionId, userId });
      } else if (gameId) {
        console.log('Joining game via gameId:', gameId);
        newSocket.emit('joinGame', { gameId, userId });
      } else {
        console.error('No gameId or sessionId provided to join');
      }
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

    newSocket.on('playerResigned', (data: { gameId: string; userId: string; result: string; status: string }) => {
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

    // Listen for gameCreated event (from session-based lazy creation)
    newSocket.on('gameCreated', (data: { sessionId: string; gameId: string }) => {
      console.log('Game created from session:', data);
      // Game state will be sent via gameState event after this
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

    // AI move events
    newSocket.on('aiMoveStarted', (data: { gameId: string }) => {
      console.log('🤖 AI thinking started:', data);
      setIsAiThinking(true);
    });

    newSocket.on('aiMoveCompleted', (data: { gameId: string; state: GameState; aiMove: Move }) => {
      console.log('🤖 AI move completed:', data);
      setIsAiThinking(false);
      // Preserve current timer values (live updates during AI thinking)
      setGameState((prev) => ({
        ...data.state,
        whiteTime: prev?.whiteTime ?? data.state.whiteTime,
        blackTime: prev?.blackTime ?? data.state.blackTime,
      }));
      onGameUpdate?.(data.state);
    });

    newSocket.on('aiMoveError', (data: { gameId: string; error: string }) => {
      console.error('🤖 AI move error:', data);
      setIsAiThinking(false);
      onError?.(data.error);
    });

    // Cleanup
    return () => {
      if (gameId) {
        newSocket.emit('leaveGame', { gameId });
      }
      newSocket.disconnect();
    };
  }, [gameId, sessionId, userId]);

  // Make a move
  const makeMove = useCallback(
    (move: { from: string; to: string; promotion?: string }) => {
      if (!socket || !isConnected) {
        console.error('Socket not connected');
        return;
      }

      // Use actual game ID from state, not the URL parameter which might be a sessionId
      const actualGameId = gameState?.id || gameId;
      if (!actualGameId) {
        console.error('No game ID available to make move');
        return;
      }

      socket.emit('makeMove', {
        gameId: actualGameId,
        userId,
        move,
      });
    },
    [socket, isConnected, gameId, gameState, userId],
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

    // Use actual game ID from state, not the URL parameter which might be a sessionId
    const actualGameId = gameState?.id || gameId;
    if (!actualGameId) {
      console.error('No game ID available to resign');
      return;
    }

    resignInProgressRef.current = true;
    socket.emit('resign', { gameId: actualGameId, userId });
  }, [socket, isConnected, gameId, gameState, userId]);

  // Offer draw
  const offerDraw = useCallback(() => {
    if (!socket || !isConnected) {
      console.error('Socket not connected');
      return;
    }

    // Use actual game ID from state, not the URL parameter which might be a sessionId
    const actualGameId = gameState?.id || gameId;
    if (!actualGameId) {
      console.error('No game ID available to offer draw');
      return;
    }

    socket.emit('offerDraw', { gameId: actualGameId, userId });
  }, [socket, isConnected, gameId, gameState, userId]);

  // Respond to draw
  const respondDraw = useCallback(
    (accept: boolean) => {
      if (!socket || !isConnected) {
        console.error('Socket not connected');
        return;
      }

      // Use actual game ID from state, not the URL parameter which might be a sessionId
      const actualGameId = gameState?.id || gameId;
      if (!actualGameId) {
        console.error('No game ID available to respond to draw');
        return;
      }

      socket.emit('respondDraw', { gameId: actualGameId, userId, accept });
    },
    [socket, isConnected, gameId, gameState, userId],
  );

  return {
    socket,
    isConnected,
    gameState,
    isAiThinking,
    makeMove,
    resign,
    offerDraw,
    respondDraw,
  };
}
