document.addEventListener('DOMContentLoaded', () => {

  const cells = Array.from(document.querySelectorAll('.cell'));
  const statusEl = document.getElementById('status');
  const boardEl = document.getElementById('board');

  const modeTwoPlayerBtn = document.getElementById('modeTwoPlayer');
  const modeVsAIBtn = document.getElementById('modeVsAI');

  const scoreLabelX = document.getElementById('scoreLabelX');
  const scoreLabelO = document.getElementById('scoreLabelO');
  const scoreXEl = document.getElementById('scoreX');
  const scoreOEl = document.getElementById('scoreO');
  const scoreDrawsEl = document.getElementById('scoreDraws');

  const newRoundBtn = document.getElementById('newRoundBtn');
  const resetScoreBtn = document.getElementById('resetScoreBtn');

  const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6]             // diagonals
  ];

  let board = Array(9).fill(null);
  let currentPlayer = 'X';
  let mode = 'pvp';
  let gameActive = true;
  let scores = { X: 0, O: 0, draws: 0 };

  function setMode(newMode) {
    mode = newMode;
    modeTwoPlayerBtn.classList.toggle('active', mode === 'pvp');
    modeVsAIBtn.classList.toggle('active', mode === 'ai');
    scoreLabelO.textContent = mode === 'ai' ? 'Computer' : 'Player O';
    startNewRound();
  }

  modeTwoPlayerBtn.addEventListener('click', () => setMode('pvp'));
  modeVsAIBtn.addEventListener('click', () => setMode('ai'));

  function renderBoard() {
    board.forEach((mark, index) => {
      const cell = cells[index];
      cell.textContent = mark || '';
      cell.classList.remove('mark-x', 'mark-o', 'filled', 'win-cell');
      cell.disabled = Boolean(mark) || !gameActive;

      if (mark === 'X') cell.classList.add('mark-x');
      if (mark === 'O') cell.classList.add('mark-o');
    });
  }

  function updateStatus(text) {
    statusEl.textContent = text;
  }

  function updateScoreboard() {
    scoreXEl.textContent = scores.X;
    scoreOEl.textContent = scores.O;
    scoreDrawsEl.textContent = scores.draws;
  }

  function checkWinner(boardState) {
    for (const line of WIN_LINES) {
      const [a, b, c] = line;
      if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
        return { winner: boardState[a], line };
      }
    }
    return null;
  }

  function isBoardFull(boardState) {
    return boardState.every((cell) => cell !== null);
  }

  function placeMark(index, player) {
    board[index] = player;
  }

  function endRound(result) {
    gameActive = false;

    if (result.winner) {
      result.line.forEach((index) => cells[index].classList.add('win-cell'));
      scores[result.winner] += 1;

      const winnerLabel = mode === 'ai' && result.winner === 'O' ? 'Computer' : `Player ${result.winner}`;
      updateStatus(`${winnerLabel} wins!`);
    } else {
      scores.draws += 1;
      updateStatus("It's a draw");
    }

    updateScoreboard();
    renderBoard();
  }

  function handleMove(index) {
    if (!gameActive || board[index]) return;

    placeMark(index, currentPlayer);
    renderBoard();
    cells[index].classList.add('filled');

    const result = checkWinner(board);
    if (result) {
      endRound(result);
      return;
    }
    if (isBoardFull(board)) {
      endRound({ winner: null });
      return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    const nextLabel = mode === 'ai' && currentPlayer === 'O' ? "Computer's turn" : `Player ${currentPlayer}'s turn`;
    updateStatus(nextLabel);

    // Hand off to the AI if it's now O's turn in AI mode
    if (mode === 'ai' && currentPlayer === 'O' && gameActive) {
      window.setTimeout(takeAITurn, 450);
    }
  }

  cells.forEach((cell) => {
    cell.addEventListener('click', () => handleMove(Number(cell.dataset.index)));
  });

  function takeAITurn() {
    if (!gameActive) return;
    const bestIndex = findBestMove(board);
    if (bestIndex !== -1) {
      handleMove(bestIndex);
    }
  }

  function findBestMove(boardState) {
    let bestScore = -Infinity;
    let bestIndex = -1;

    boardState.forEach((cell, index) => {
      if (cell === null) {
        boardState[index] = 'O';
        const score = minimax(boardState, 0, false);
        boardState[index] = null;

        if (score > bestScore) {
          bestScore = score;
          bestIndex = index;
        }
      }
    });

    return bestIndex;
  }

  function minimax(boardState, depth, isMaximizing) {
    const result = checkWinner(boardState);
    if (result) {
      if (result.winner === 'O') return 10 - depth;
      if (result.winner === 'X') return depth - 10;
    }
    if (isBoardFull(boardState)) return 0;

    if (isMaximizing) {
      let best = -Infinity;
      boardState.forEach((cell, index) => {
        if (cell === null) {
          boardState[index] = 'O';
          best = Math.max(best, minimax(boardState, depth + 1, false));
          boardState[index] = null;
        }
      });
      return best;
    } else {
      let best = Infinity;
      boardState.forEach((cell, index) => {
        if (cell === null) {
          boardState[index] = 'X';
          best = Math.min(best, minimax(boardState, depth + 1, true));
          boardState[index] = null;
        }
      });
      return best;
    }
  }

  function startNewRound() {
    board = Array(9).fill(null);
    currentPlayer = 'X';
    gameActive = true;
    renderBoard();
    updateStatus("Player X's turn");
  }

  function resetScores() {
    scores = { X: 0, O: 0, draws: 0 };
    updateScoreboard();
    startNewRound();
  }

  newRoundBtn.addEventListener('click', startNewRound);
  resetScoreBtn.addEventListener('click', resetScores);

  renderBoard();
  updateScoreboard();
});