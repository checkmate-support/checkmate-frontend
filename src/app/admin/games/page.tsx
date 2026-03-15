'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Trophy,
  Users,
  Calendar,
  DollarSign,
  Filter,
  Crown,
  Circle
} from 'lucide-react';
import { adminApi, Game, GameStats } from '@/lib/api/admin';

export default function AdminGamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [currentNetwork, setCurrentNetwork] = useState<'base' | 'base-sepolia'>('base-sepolia');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'FREE' | 'PAID'>('ALL');
  const [filterResult, setFilterResult] = useState<'ALL' | 'COMPLETED' | 'DRAW'>('ALL');
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [gameToDelete, setGameToDelete] = useState<string | null>(null);
  const [deleteReason, setDeleteReason] = useState('');

  const [stats, setStats] = useState<GameStats>({
    totalGames: 0,
    paidGames: 0,
    freeGames: 0,
    totalRevenue: '0',
    whiteWins: 0,
    blackWins: 0,
    draws: 0,
    completedGames: 0,
  });

  useEffect(() => {
    let isMounted = true;

    const fetchGames = async () => {
      try {
        setLoading(true);
        const statusFilter = filterResult === 'DRAW' ? undefined : (filterResult !== 'ALL' ? filterResult : undefined);
        const resultFilter = filterResult === 'DRAW' ? 'DRAW' : undefined;

        const response = await adminApi.getGames({
          search: searchQuery || undefined,
          mode: filterMode !== 'ALL' ? filterMode : undefined,
          status: statusFilter as 'COMPLETED' | 'IN_PROGRESS' | 'CANCELLED' | undefined,
          result: resultFilter,
          includeDeleted: includeDeleted || undefined,
          page: 1,
          limit: 50,
        });

        if (!isMounted) return;

        setGames(response.games);
        setCurrentNetwork(response.currentNetwork);
      } catch (error) {
        console.error('Failed to fetch games:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const fetchStats = async () => {
      try {
        const gameStats = await adminApi.getGameStats();

        if (!isMounted) return;

        setStats(gameStats);
      } catch (error) {
        console.error('Failed to fetch game stats:', error);
      }
    };

    fetchGames();
    fetchStats();

    return () => {
      isMounted = false;
    };
  }, [searchQuery, filterMode, filterResult, includeDeleted]);


  const getResultColor = (result: string | null) => {
    if (!result) return 'text-white-60';
    switch (result) {
      case 'WHITE_WIN':
        return 'text-blue-400';
      case 'BLACK_WIN':
        return 'text-purple-400';
      case 'DRAW':
      case 'STALEMATE':
        return 'text-gray-400';
      default:
        return 'text-white-60';
    }
  };

  const getResultText = (result: string | null) => {
    if (!result) return 'In Progress';
    switch (result) {
      case 'WHITE_WIN':
        return 'White Won';
      case 'BLACK_WIN':
        return 'Black Won';
      case 'DRAW':
        return 'Draw';
      case 'STALEMATE':
        return 'Stalemate';
      default:
        return result;
    }
  };

  const handleDelete = async () => {
    if (!gameToDelete) return;

    try {
      await adminApi.softDeleteGame(gameToDelete, {
        reason: deleteReason || undefined,
      });

      // Refresh games list
      const response = await adminApi.getGames({
        search: searchQuery || undefined,
        mode: filterMode !== 'ALL' ? filterMode : undefined,
        status: filterResult !== 'ALL' ? filterResult as any : undefined,
        result: filterResult === 'DRAW' ? 'DRAW' : undefined,
        includeDeleted: includeDeleted || undefined,
        page: 1,
        limit: 50,
      });

      setGames(response.games);
      setDeleteModalOpen(false);
      setGameToDelete(null);
      setDeleteReason('');
    } catch (error) {
      console.error('Failed to delete game:', error);
      alert('Failed to delete game');
    }
  };

  const handleRestore = async (gameId: string) => {
    try {
      await adminApi.restoreGame(gameId);

      // Refresh games list
      const response = await adminApi.getGames({
        search: searchQuery || undefined,
        mode: filterMode !== 'ALL' ? filterMode : undefined,
        status: filterResult !== 'ALL' ? filterResult as any : undefined,
        result: filterResult === 'DRAW' ? 'DRAW' : undefined,
        includeDeleted: includeDeleted || undefined,
        page: 1,
        limit: 50,
      });

      setGames(response.games);
    } catch (error) {
      console.error('Failed to restore game:', error);
      alert('Failed to restore game');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white-primary mb-2">Game History</h1>
        <p className="text-sm text-white-60">
          View and analyze all games played on the platform
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-zinc-900 border border-white-20 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <Trophy className="w-5 h-5 text-gold-accent" />
            <p className="text-sm text-white-60">Total Games</p>
          </div>
          <p className="text-3xl font-bold text-white-primary">{stats.totalGames}</p>
          <p className="text-xs text-white-60 mt-2">
            {stats.paidGames} paid • {stats.freeGames} free
          </p>
        </div>

        <div className="bg-zinc-900 border border-white-20 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-5 h-5 text-green-500" />
            <p className="text-sm text-white-60">Platform Revenue</p>
          </div>
          <p className="text-3xl font-bold text-green-500">${stats.totalRevenue}</p>
          <p className="text-xs text-white-60 mt-2">From platform fees</p>
        </div>

        <div className="bg-zinc-900 border border-white-20 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <Crown className="w-5 h-5 text-blue-400" />
            <p className="text-sm text-white-60">White Wins</p>
          </div>
          <p className="text-3xl font-bold text-blue-400">{stats.whiteWins}</p>
          <p className="text-xs text-white-60 mt-2">
            {stats.totalGames > 0 ? Math.round((stats.whiteWins / stats.totalGames) * 100) : 0}% win rate
          </p>
        </div>

        <div className="bg-zinc-900 border border-white-20 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <Crown className="w-5 h-5 text-purple-400" />
            <p className="text-sm text-white-60">Black Wins</p>
          </div>
          <p className="text-3xl font-bold text-purple-400">{stats.blackWins}</p>
          <p className="text-xs text-white-60 mt-2">
            {stats.totalGames > 0 ? Math.round((stats.blackWins / stats.totalGames) * 100) : 0}% win rate • {stats.draws} draws
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-zinc-900 border border-white-20 rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white-60" />
            <input
              type="text"
              placeholder="Search by player or game ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-zinc-800 border border-white-20 rounded-lg text-white-primary placeholder:text-white-60 focus:outline-none focus:border-gold-accent"
            />
          </div>

          {/* Mode Filter */}
          <select
            value={filterMode}
            onChange={(e) => setFilterMode(e.target.value as any)}
            className="px-4 py-3 bg-zinc-800 border border-white-20 rounded-lg text-white-primary focus:outline-none focus:border-gold-accent"
          >
            <option value="ALL">All Modes</option>
            <option value="PAID">Paid Games</option>
            <option value="FREE">Free Games</option>
          </select>

          {/* Result Filter */}
          <select
            value={filterResult}
            onChange={(e) => setFilterResult(e.target.value as any)}
            className="px-4 py-3 bg-zinc-800 border border-white-20 rounded-lg text-white-primary focus:outline-none focus:border-gold-accent"
          >
            <option value="ALL">All Results</option>
            <option value="COMPLETED">Completed</option>
            <option value="DRAW">Draws Only</option>
          </select>
        </div>

        {/* Show Deleted Games Toggle */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="includeDeleted"
            checked={includeDeleted}
            onChange={(e) => setIncludeDeleted(e.target.checked)}
            className="w-4 h-4 rounded border-white-20 bg-zinc-800 text-gold-accent focus:ring-gold-accent focus:ring-offset-zinc-900"
          />
          <label htmlFor="includeDeleted" className="text-sm text-white-60 cursor-pointer">
            Show deleted games
          </label>
        </div>
      </div>

      {/* Games Table - Desktop */}
      <div className="hidden md:block bg-zinc-900 border border-white-20 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-800 border-b border-white-20">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Players</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Result</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Mode</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Network</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Prize Pool</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Platform Fee</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Date</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white-20">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-white-60">
                    Loading games...
                  </td>
                </tr>
              ) : games.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-white-60">
                    No games found
                  </td>
                </tr>
              ) : (
                games.map((game) => (
                  <motion.tr
                    key={game.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-white-5 transition-colors"
                  >
                    {/* Players */}
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Circle className="w-3 h-3 fill-white text-white" />
                          <span className={`text-sm ${game.result === 'WHITE_WIN' ? 'text-gold-accent font-semibold' : 'text-white-primary'}`}>
                            {game.whitePlayer?.username || 'Unknown'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Circle className="w-3 h-3 fill-zinc-700 text-zinc-700" />
                          <span className={`text-sm ${game.result === 'BLACK_WIN' ? 'text-gold-accent font-semibold' : 'text-white-primary'}`}>
                            {game.type === 'COMPUTER' && !game.blackPlayer
                              ? 'Computer'
                              : !game.blackPlayer && game.status === 'WAITING'
                              ? 'Waiting for opponent...'
                              : game.blackPlayer?.username || 'Unknown'}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Result */}
                    <td className="px-6 py-4">
                      <span className={`text-sm font-semibold ${getResultColor(game.result)}`}>
                        {getResultText(game.result)}
                      </span>
                    </td>

                    {/* Mode */}
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className={`inline-flex items-center w-fit px-2 py-1 rounded-full text-xs font-semibold ${
                          game.mode === 'PAID' ? 'bg-gold-accent/10 text-gold-accent' : 'bg-blue-500/10 text-blue-500'
                        }`}>
                          {game.mode}
                        </span>
                        {game.freeGamesWinnerExemption && (
                          <span className="text-xs text-green-500">Fee Exempt</span>
                        )}
                      </div>
                    </td>

                    {/* Network */}
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center w-fit px-2 py-1 rounded-full text-xs font-semibold ${
                        currentNetwork === 'base'
                          ? 'bg-green-500/10 text-green-500'
                          : 'bg-yellow-500/10 text-yellow-500'
                      }`}>
                        {currentNetwork === 'base' ? 'Mainnet' : 'Testnet'}
                      </span>
                    </td>

                    {/* Prize Pool */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-white-60" />
                        <span className="text-sm text-white-primary">
                          {(parseFloat(game.entryFee) || 0) * 2}
                        </span>
                      </div>
                      <p className="text-xs text-white-60 mt-1">
                        {parseFloat(game.entryFee) || 0} x 2
                      </p>
                    </td>

                    {/* Platform Fee */}
                    <td className="px-6 py-4">
                      {(parseFloat(game.platformFee) || 0) > 0 ? (
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-green-500" />
                          <span className="text-sm text-green-500 font-semibold">
                            {game.platformFee}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-white-60">-</span>
                      )}
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-white-60" />
                        <span className="text-sm text-white-60">
                          {new Date(game.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-white-60 mt-1">
                        {game.timeControl}
                      </p>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      {game.deleted ? (
                        <div className="space-y-2">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-500">
                            Deleted
                          </span>
                          {game.deletedReason && (
                            <p className="text-xs text-white-60">{game.deletedReason}</p>
                          )}
                          <button
                            onClick={() => handleRestore(game.id)}
                            className="block text-xs text-blue-400 hover:text-blue-300"
                          >
                            Restore
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setGameToDelete(game.id);
                            setDeleteModalOpen(true);
                          }}
                          className="text-xs text-red-400 hover:text-red-300"
                        >
                          Delete
                        </button>
                      )}
                    </td>

                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Games Cards - Mobile */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="bg-zinc-900 border border-white-20 rounded-xl p-6 text-center text-white-60">
            Loading games...
          </div>
        ) : games.length === 0 ? (
          <div className="bg-zinc-900 border border-white-20 rounded-xl p-8 text-center text-white-60">
            No games found
          </div>
        ) : (
          games.map((game) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-zinc-900 border border-white-20 rounded-xl p-4 space-y-3"
            >
              {/* Players Section */}
              <div className="space-y-2 pb-3 border-b border-white-10">
                <div className="flex items-center gap-2">
                  <Circle className="w-3 h-3 fill-white text-white" />
                  <span className={`text-sm ${game.result === 'WHITE_WIN' ? 'text-gold-accent font-semibold' : 'text-white-primary'}`}>
                    {game.whitePlayer?.username || 'Unknown'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Circle className="w-3 h-3 fill-zinc-700 text-zinc-700" />
                  <span className={`text-sm ${game.result === 'BLACK_WIN' ? 'text-gold-accent font-semibold' : 'text-white-primary'}`}>
                    {game.type === 'COMPUTER' && !game.blackPlayer
                      ? 'Computer'
                      : !game.blackPlayer && game.status === 'WAITING'
                      ? 'Waiting for opponent...'
                      : game.blackPlayer?.username || 'Unknown'}
                  </span>
                </div>
              </div>

              {/* Result */}
              <div className="flex items-center justify-between py-2 border-b border-white-10">
                <span className="text-sm text-white-60">Result</span>
                <span className={`text-sm font-semibold ${getResultColor(game.result)}`}>
                  {getResultText(game.result)}
                </span>
              </div>

              {/* Mode */}
              <div className="flex items-center justify-between py-2 border-b border-white-10">
                <span className="text-sm text-white-60">Mode</span>
                <div className="flex flex-col items-end gap-1">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                    game.mode === 'PAID' ? 'bg-gold-accent/10 text-gold-accent' : 'bg-blue-500/10 text-blue-500'
                  }`}>
                    {game.mode}
                  </span>
                  {game.freeGamesWinnerExemption && (
                    <span className="text-xs text-green-500">Fee Exempt</span>
                  )}
                </div>
              </div>

              {/* Network */}
              <div className="flex items-center justify-between py-2 border-b border-white-10">
                <span className="text-sm text-white-60">Network</span>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                  currentNetwork === 'base'
                    ? 'bg-green-500/10 text-green-500'
                    : 'bg-yellow-500/10 text-yellow-500'
                }`}>
                  {currentNetwork === 'base' ? 'Mainnet' : 'Testnet'}
                </span>
              </div>

              {/* Prize Pool */}
              <div className="flex items-center justify-between py-2 border-b border-white-10">
                <span className="text-sm text-white-60">Prize Pool</span>
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <DollarSign className="w-4 h-4 text-white-60" />
                    <span className="text-sm font-medium text-white-primary">
                      {(parseFloat(game.entryFee) || 0) * 2}
                    </span>
                  </div>
                  <p className="text-xs text-white-60 mt-0.5">
                    {parseFloat(game.entryFee) || 0} × 2
                  </p>
                </div>
              </div>

              {/* Platform Fee */}
              <div className="flex items-center justify-between py-2 border-b border-white-10">
                <span className="text-sm text-white-60">Platform Fee</span>
                {(parseFloat(game.platformFee) || 0) > 0 ? (
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    <span className="text-sm font-semibold text-green-500">
                      {game.platformFee}
                    </span>
                  </div>
                ) : (
                  <span className="text-sm text-white-60">-</span>
                )}
              </div>

              {/* Date */}
              <div className="flex items-center justify-between py-2 border-b border-white-10">
                <span className="text-sm text-white-60">Date</span>
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <Calendar className="w-4 h-4 text-white-60" />
                    <span className="text-sm text-white-60">
                      {new Date(game.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-white-60 mt-0.5">
                    {game.timeControl}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-white-60">Actions</span>
                {game.deleted ? (
                  <div className="text-right space-y-1">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-500">
                      Deleted
                    </span>
                    {game.deletedReason && (
                      <p className="text-xs text-white-60">{game.deletedReason}</p>
                    )}
                    <button
                      onClick={() => handleRestore(game.id)}
                      className="block text-xs text-blue-400 hover:text-blue-300"
                    >
                      Restore
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setGameToDelete(game.id);
                      setDeleteModalOpen(true);
                    }}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-white-20 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-white-primary mb-4">Delete Game</h3>
            <p className="text-sm text-white-60 mb-4">
              Are you sure you want to delete this game? This action can be undone later by restoring the game.
            </p>
            <div className="mb-4">
              <label className="block text-sm text-white-60 mb-2">
                Reason for deletion (optional)
              </label>
              <textarea
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="Enter reason..."
                className="w-full px-3 py-2 bg-zinc-800 border border-white-20 rounded-lg text-white-primary placeholder:text-white-60 focus:outline-none focus:border-gold-accent"
                rows={3}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setDeleteModalOpen(false);
                  setGameToDelete(null);
                  setDeleteReason('');
                }}
                className="flex-1 px-4 py-2 bg-zinc-800 border border-white-20 rounded-lg text-white-primary hover:bg-zinc-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 bg-red-500 rounded-lg text-white font-semibold hover:bg-red-600 transition-colors"
              >
                Delete Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
