'use client';

import { Chessboard } from 'react-chessboard';
import { Chess, Square } from 'chess.js';
import { useState, useEffect } from 'react';

interface ChessBoardProps {
  fen: string;
  onMove: (move: { from: string; to: string; promotion?: string }) => void;
  orientation?: 'white' | 'black';
  isPlayerTurn: boolean;
  disabled?: boolean;
}

export function ChessBoard({
  fen,
  onMove,
  orientation = 'white',
  isPlayerTurn,
  disabled = false,
}: ChessBoardProps) {
  const [chess] = useState(new Chess(fen));
  const [moveFrom, setMoveFrom] = useState<Square | null>(null);
  const [optionSquares, setOptionSquares] = useState<Record<string, any>>({});
  const [localFen, setLocalFen] = useState(fen);

  // Sync local FEN with incoming FEN changes (opponent moves, backend updates)
  // Only trigger when external fen prop changes, not when localFen changes
  useEffect(() => {
    chess.load(fen);
    setLocalFen(fen);
  }, [fen, chess]);

  // Get possible moves for a square
  function getMoveOptions(square: Square) {
    const moves = chess.moves({
      square,
      verbose: true,
    });

    if (moves.length === 0) {
      return {};
    }

    const newSquares: Record<string, any> = {};
    const currentPiece = chess.get(square);
    moves.forEach((move) => {
      const targetPiece = chess.get(move.to as Square);
      newSquares[move.to] = {
        background:
          targetPiece && currentPiece && targetPiece.color !== currentPiece.color
            ? 'radial-gradient(circle, rgba(0,0,0,.1) 85%, transparent 85%)'
            : 'radial-gradient(circle, rgba(0,0,0,.1) 25%, transparent 25%)',
        borderRadius: '50%',
      };
    });

    newSquares[square] = {
      background: 'rgba(255, 255, 0, 0.4)',
    };

    return newSquares;
  }

  // Handle square click
  function onSquareClick(square: Square) {
    if (disabled || !isPlayerTurn) {
      return;
    }

    // If no square selected, select this square
    if (!moveFrom) {
      const hasMoves = chess.moves({ square }).length > 0;
      if (hasMoves) {
        setMoveFrom(square);
        setOptionSquares(getMoveOptions(square));
      }
      return;
    }

    // If same square clicked, deselect
    if (moveFrom === square) {
      setMoveFrom(null);
      setOptionSquares({});
      return;
    }

    // Try to make move
    const moves = chess.moves({
      square: moveFrom,
      verbose: true,
    });

    const foundMove = moves.find((m) => m.from === moveFrom && m.to === square);

    if (!foundMove) {
      // Invalid move, select new square if it has moves
      const hasMoves = chess.moves({ square }).length > 0;
      if (hasMoves) {
        setMoveFrom(square);
        setOptionSquares(getMoveOptions(square));
      } else {
        setMoveFrom(null);
        setOptionSquares({});
      }
      return;
    }

    // Apply move locally for instant visual feedback
    const moveData = {
      from: moveFrom,
      to: square,
      promotion: foundMove.flags.includes('p') ? 'q' : undefined,
    };

    // Execute move on local chess instance
    chess.move(moveData);

    // Update local FEN immediately (optimistic update)
    const newFen = chess.fen();
    setLocalFen(newFen);

    // Send to backend asynchronously (non-blocking)
    onMove(moveData);

    setMoveFrom(null);
    setOptionSquares({});
  }

  // Handle piece drag begin
  function onPieceDragBegin(piece: string, sourceSquare: Square) {
    if (disabled || !isPlayerTurn) {
      return;
    }

    // Show legal moves when drag starts
    const moves = getMoveOptions(sourceSquare);
    setOptionSquares(moves);
    setMoveFrom(sourceSquare);
  }

  // Handle piece drag end
  function onPieceDragEnd() {
    // Clear highlights when drag ends
    setOptionSquares({});
    setMoveFrom(null);
  }

  // Handle piece drop
  function onPieceDrop(sourceSquare: Square, targetSquare: Square) {
    if (disabled || !isPlayerTurn) {
      return false;
    }

    const move = chess.moves({ square: sourceSquare, verbose: true }).find(
      (m) => m.from === sourceSquare && m.to === targetSquare,
    );

    if (!move) {
      return false;
    }

    // Apply move locally for instant visual feedback
    const moveData = {
      from: sourceSquare,
      to: targetSquare,
      promotion: move.flags.includes('p') ? 'q' : undefined,
    };

    // Execute move on local chess instance
    chess.move(moveData);

    // Update local FEN immediately (optimistic update)
    const newFen = chess.fen();
    setLocalFen(newFen);

    // Send to backend asynchronously (non-blocking)
    onMove(moveData);

    return true;
  }

  return (
    <div className="w-full mx-auto">
      <Chessboard
        position={localFen}
        onPieceDrop={onPieceDrop}
        onPieceDragBegin={onPieceDragBegin}
        onPieceDragEnd={onPieceDragEnd}
        onSquareClick={onSquareClick}
        boardOrientation={orientation}
        customSquareStyles={optionSquares}
        arePiecesDraggable={!disabled && isPlayerTurn}
        customBoardStyle={{
          borderRadius: '4px',
        }}
      />
    </div>
  );
}
