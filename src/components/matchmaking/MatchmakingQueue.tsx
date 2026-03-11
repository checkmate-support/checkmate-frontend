'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { matchmakingApi, MatchFoundEvent, MatchmakingTimeoutEvent } from '@/lib/api/matchmaking';
import { getAccessToken } from '@/lib/api/client';
import { Loader2, X } from 'lucide-react';
import { io, Socket } from 'socket.io-client';

interface MatchmakingQueueProps {
  userId: string;
  entryFee: number;
  timeControl: string;
  onCancel: () => void;
}

export function MatchmakingQueue({ userId, entryFee, timeControl, onCancel }: MatchmakingQueueProps) {
  const router = useRouter();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [queuePosition, setQueuePosition] = useState<number | null>(null);
  const [isSearching, setIsSearching] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInQueue, setIsInQueue] = useState(false);
  const hasJoinedQueue = useRef(false);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const matchFoundRef = useRef(false); // Synchronous flag to prevent in-flight polling from showing error

  // Refs for unstable dependencies to keep effects stable
  const onCancelRef = useRef(onCancel);
  const routerRef = useRef(router);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  // Initialize WebSocket connection
  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';
    const token = getAccessToken();

    // Create socket with autoConnect: false to register listeners first
    const newSocket = io(`${wsUrl}/game`, {
      auth: { token },
      transports: ['websocket'],
      autoConnect: false,
    });

    // Register all event listeners BEFORE connecting
    newSocket.on('connect', () => {
      console.log('Connected to matchmaking socket');

      // Authenticate with userId
      newSocket.emit('authenticate', { userId });
      console.log('Sent authenticate event with userId:', userId);
    });

    // Listen for authentication confirmation
    newSocket.on('authenticated', (data) => {
      console.log('Authenticated with matchmaking server:', data);
      setIsAuthenticated(true);
    });

    newSocket.on('matchFound', (data: MatchFoundEvent) => {
      console.log('Match found!', data);

      // CRITICAL FIX: Set synchronous flag immediately to prevent in-flight polling from showing error
      matchFoundRef.current = true;

      setIsSearching(false);
      setIsInQueue(false); // Stop polling immediately

      // Clear polling interval to prevent future polls
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
        console.log('Stopped queue polling - match found');
      }

      // Clear matchmaking state from localStorage
      localStorage.removeItem('matchmaking');

      // Navigate to the game - support both sessionId (new) and gameId (legacy)
      setTimeout(() => {
        if (data.sessionId) {
          // Session-based flow: pass sessionId in both URL param and query for clarity
          routerRef.current.push(`/game/${data.sessionId}?session=${data.sessionId}`);
        } else if (data.gameId) {
          // Legacy direct game flow
          routerRef.current.push(`/game/${data.gameId}`);
        } else {
          console.error('No sessionId or gameId in matchFound event');
        }
      }, 500);
    });

    newSocket.on('matchmakingTimeout', (data: MatchmakingTimeoutEvent) => {
      console.log('Matchmaking timeout:', data);
      setIsSearching(false);

      // Clear matchmaking state from localStorage
      localStorage.removeItem('matchmaking');

      alert(`No match found after ${data.retriesAttempted} attempts. Please try again.`);
      onCancelRef.current();
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from matchmaking socket');
    });

    // NOW connect after all listeners are registered
    newSocket.connect();

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [userId]);

  // Join matchmaking queue after WebSocket authentication
  useEffect(() => {
    if (!isAuthenticated || hasJoinedQueue.current) return;

    hasJoinedQueue.current = true;

    console.log('Joining matchmaking queue with:', { entryFee, timeControl });

    matchmakingApi.joinQueue({
      entryFee,
      timeControl,
    })
      .then(response => {
        setIsInQueue(true);
        if (response.alreadyInQueue) {
          console.log('Already in matchmaking queue, continuing search');
        } else {
          console.log('Successfully joined matchmaking queue');
        }

        // Save matchmaking state to localStorage for persistence across page reloads
        localStorage.setItem('matchmaking', JSON.stringify({
          isSearching: true,
          entryFee,
          timeControl,
          joinedAt: Date.now(),
        }));
      })
      .catch(error => {
        console.error('Failed to join matchmaking queue:', error);
        hasJoinedQueue.current = false; // Reset flag on error
        onCancelRef.current();
      });

    // Cleanup: reset flag when component unmounts
    return () => {
      hasJoinedQueue.current = false;
    };
  }, [isAuthenticated]); // Removed entryFee and timeControl to prevent duplicate joins

  // Poll queue status every 2 seconds and validate user is still in queue
  useEffect(() => {
    if (!isInQueue) {
      // Clear interval if user is no longer in queue
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      return;
    }

    const pollStatus = async () => {
      // CRITICAL FIX: Skip polling if match already found (prevents in-flight request from showing error)
      if (matchFoundRef.current) {
        console.log('Skipping poll - match already found');
        return;
      }

      try {
        const status = await matchmakingApi.getStatus();

        // CRITICAL FIX: Check AGAIN after HTTP response (prevents in-flight request from showing error)
        // If match was found while HTTP request was in-flight, don't show error
        if (matchFoundRef.current) {
          console.log('Skipping error - match already found (post-request check)');
          return;
        }

        // If user was removed from queue without notification, close modal
        if (!status.inQueue && isSearching) {
          console.warn('User removed from queue without notification');
          setIsSearching(false);

          // Clear matchmaking state from localStorage
          localStorage.removeItem('matchmaking');

          alert('You were removed from the matchmaking queue. Please try again.');
          onCancelRef.current();
          return;
        }

        if (status.position !== undefined) {
          setQueuePosition(status.position);
        }
      } catch (error) {
        console.error('Failed to get queue status:', error);
      }
    };

    pollStatus();
    pollingIntervalRef.current = setInterval(pollStatus, 2000);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [isSearching, isInQueue]);

  const handleCancel = async () => {
    try {
      await matchmakingApi.leaveQueue();
      if (socket) {
        socket.disconnect();
      }

      // Clear matchmaking state from localStorage
      localStorage.removeItem('matchmaking');

      onCancel();
    } catch (error) {
      console.error('Failed to leave queue:', error);

      // Clear matchmaking state even if API call fails
      localStorage.removeItem('matchmaking');

      onCancel(); // Still close modal even if API call fails
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="relative w-full max-w-md bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl p-8"
      >
        {/* Close Button */}
        <button
          onClick={handleCancel}
          className="absolute top-4 right-4 p-2 hover:bg-zinc-800 rounded-lg transition-colors"
          aria-label="Cancel matchmaking"
        >
          <X className="w-5 h-5 text-gray-400" />
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-white mb-2">
            {!isAuthenticated ? 'Connecting...' : isSearching ? 'Finding Opponent...' : 'Match Found!'}
          </h2>
          <p className="text-gray-400 text-sm">
            {!isAuthenticated
              ? 'Establishing secure connection'
              : isSearching
              ? 'Searching for a player with similar skill level'
              : 'Redirecting to game...'}
          </p>
        </div>

        {/* Loading Animation */}
        <div className="flex flex-col items-center justify-center mb-8">
          {isSearching ? (
            <>
              <motion.div
                animate={{
                  rotate: 360,
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="mb-6"
              >
                <Loader2 className="w-16 h-16 text-gold-accent" />
              </motion.div>

              {/* Queue Position */}
              {queuePosition !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center"
                >
                  <p className="text-gray-400 text-sm mb-1">Position in queue</p>
                  <p className="text-3xl font-bold text-gold-accent">#{queuePosition}</p>
                </motion.div>
              )}
            </>
          ) : (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center"
            >
              <svg
                className="w-10 h-10 text-white"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M5 13l4 4L19 7"></path>
              </svg>
            </motion.div>
          )}
        </div>

        {/* Cancel Button */}
        {isSearching && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCancel}
            className="w-full px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg font-medium transition-colors"
          >
            Cancel Search
          </motion.button>
        )}

        {/* Pulsing Dots */}
        {isSearching && (
          <div className="flex justify-center items-center gap-2 mt-6">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={`pulsing-dot-${i}`}
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
                className="w-2 h-2 bg-gold-accent rounded-full"
              />
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
