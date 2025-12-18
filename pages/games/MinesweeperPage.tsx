
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '../../components/IconComponents';

type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

const MinesweeperPage: React.FC = () => {
    const navigate = useNavigate();
    const [difficulty, setDifficulty] = useState<Difficulty>('EASY');
    const [board, setBoard] = useState<any[]>([]);
    const [gameOver, setGameOver] = useState(false);
    const [won, setWon] = useState(false);
    const [wins, setWins] = useState(0);

    const config = {
        EASY: { size: 8, mines: 10 },
        MEDIUM: { size: 10, mines: 20 },
        HARD: { size: 12, mines: 35 }
    };

    useEffect(() => {
        const saved = localStorage.getItem(`mines_wins_${difficulty}`);
        setWins(saved ? parseInt(saved) : 0);
    }, [difficulty]);

    const initBoard = useCallback(() => {
        const { size, mines: minesCount } = config[difficulty];
        const newBoard = Array(size * size).fill(null).map((_, i) => ({
            id: i,
            isMine: false,
            revealed: false,
            flagged: false,
            neighborMines: 0
        }));

        let minesPlaced = 0;
        while (minesPlaced < minesCount) {
            const idx = Math.floor(Math.random() * (size * size));
            if (!newBoard[idx].isMine) {
                newBoard[idx].isMine = true;
                minesPlaced++;
            }
        }

        newBoard.forEach((cell, i) => {
            if (cell.isMine) return;
            const r = Math.floor(i / size);
            const c = i % size;
            let count = 0;
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const nr = r + dr, nc = c + dc;
                    if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
                        if (newBoard[nr * size + nc].isMine) count++;
                    }
                }
            }
            cell.neighborMines = count;
        });

        setBoard(newBoard);
        setGameOver(false);
        setWon(false);
    }, [difficulty]);

    useEffect(() => { initBoard(); }, [initBoard]);

    const reveal = (idx: number) => {
        if (gameOver || won || board[idx].revealed || board[idx].flagged) return;

        if (board[idx].isMine) {
            setBoard(prev => prev.map(c => c.isMine ? { ...c, revealed: true } : c));
            setGameOver(true);
            return;
        }

        const size = config[difficulty].size;
        const newBoard = [...board];
        const flood = (i: number) => {
            if (i < 0 || i >= size * size || newBoard[i].revealed) return;
            newBoard[i].revealed = true;
            if (newBoard[i].neighborMines === 0) {
                const r = Math.floor(i / size), c = i % size;
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        const nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < size && nc >= 0 && nc < size) flood(nr * size + nc);
                    }
                }
            }
        };
        flood(idx);
        setBoard(newBoard);

        if (newBoard.filter(c => !c.isMine && !c.revealed).length === 0) {
            setWon(true);
            const newWins = wins + 1;
            setWins(newWins);
            localStorage.setItem(`mines_wins_${difficulty}`, newWins.toString());
        }
    };

    const toggleFlag = (e: React.MouseEvent, idx: number) => {
        e.preventDefault();
        if (gameOver || won || board[idx].revealed) return;
        setBoard(prev => prev.map((c, i) => i === idx ? { ...c, flagged: !c.flagged } : c));
    };

    return (
        <div className="flex flex-col items-center p-4 bg-gray-950 min-h-screen text-white rounded-xl">
            <div className="flex w-full justify-between items-center max-w-md mb-6">
                <button onClick={() => navigate('/')} className="p-2 bg-gray-800 rounded-full"><ArrowLeftIcon /></button>
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-emerald-400 uppercase">Minesweeper</h1>
                    <p className="text-[10px] text-emerald-500/50 tracking-widest font-mono">TOTAL WINS: {wins}</p>
                </div>
                <div className="font-mono text-emerald-400">💣 {config[difficulty].mines - board.filter(c => c.flagged).length}</div>
            </div>

            <div className="flex gap-2 mb-6">
                {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map(d => (
                    <button
                        key={d}
                        onClick={() => setDifficulty(d)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${difficulty === d ? 'bg-emerald-500 text-black scale-110 shadow-lg shadow-emerald-500/20' : 'bg-gray-800 text-gray-500'}`}
                    >
                        {d}
                    </button>
                ))}
            </div>

            <div 
                className="grid gap-1 bg-emerald-900/20 p-2 rounded-xl border-2 border-emerald-500/30"
                style={{ gridTemplateColumns: `repeat(${config[difficulty].size}, minmax(0, 1fr))` }}
            >
                {board.map((cell, i) => (
                    <div
                        key={i}
                        onClick={() => reveal(i)}
                        onContextMenu={(e) => toggleFlag(e, i)}
                        className={`w-7 h-7 sm:w-9 sm:h-9 flex items-center justify-center text-xs font-bold rounded cursor-pointer transition-all ${
                            cell.revealed 
                                ? (cell.isMine ? 'bg-red-500 animate-ping' : 'bg-white/10 text-emerald-400') 
                                : 'bg-emerald-600/50 hover:bg-emerald-500/70 border-b-2 border-emerald-900'
                        }`}
                    >
                        {cell.revealed 
                            ? (cell.isMine ? '💣' : (cell.neighborMines > 0 ? cell.neighborMines : '')) 
                            : (cell.flagged ? '🚩' : '')}
                    </div>
                ))}
            </div>

            {(gameOver || won) && (
                <div className="mt-8 text-center animate-bounce">
                    <div className={`text-2xl font-black mb-4 ${won ? 'text-green-400' : 'text-red-400'}`}>
                        {won ? 'VICTORY!' : 'BOOM!'}
                    </div>
                    <button onClick={initBoard} className="px-8 py-3 bg-emerald-600 rounded-xl font-bold shadow-lg shadow-emerald-500/30">RETRY</button>
                </div>
            )}
        </div>
    );
};

export default MinesweeperPage;
