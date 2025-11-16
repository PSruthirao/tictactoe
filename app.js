// DOM refs
const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const turnEl = document.getElementById('turnEl');
const restartBtn = document.getElementById('restartBtn');
const modeSelect = document.getElementById('modeSelect');
const scoreXel = document.getElementById('scoreX');
const scoreOel = document.getElementById('scoreO');
const scoreDel = document.getElementById('scoreD');

let board = Array(9).fill(null);
let currentPlayer = 'X';
let isGameOver = false;
let scores = { X: 0, O: 0, D: 0 };

const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function createBoard(){
  boardEl.innerHTML = '';
  for(let i = 0; i < 9; i++){
    const cell = document.createElement('div');
    cell.classList.add('cell');
    cell.dataset.index = i;
    cell.addEventListener('click', onCellClick);
    boardEl.appendChild(cell);
  }
}

function onCellClick(e){
  const idx = Number(e.currentTarget.dataset.index);
  if(isGameOver || board[idx]) return;
  makeMove(idx, currentPlayer);
  render();

  // If Player vs Computer and game not finished, let computer play (O)
  if(modeSelect.value === 'pvc' && !isGameOver){
    setTimeout(()=> {
      const compMove = getBestMove(board, 'O');
      if(compMove !== null){
        makeMove(compMove, 'O');
        render();
      }
    }, 250);
  }
}

function makeMove(index, player){
  if(board[index] || isGameOver) return;
  board[index] = player;

  const winner = checkWinner(board);
  if(winner){
    isGameOver = true;
    highlightWinning(winner.combo);
    statusEl.textContent = `Winner: ${winner.player}`;
    // update scores for X or O
    if(winner.player === 'X' || winner.player === 'O'){
      scores[winner.player]++;
    }
    updateScores();
    return;
  }

  if(isBoardFull(board)){
    isGameOver = true;
    statusEl.textContent = "It's a draw";
    scores.D++;
    updateScores();
    return;
  }

  currentPlayer = (player === 'X') ? 'O' : 'X';
  turnEl.textContent = currentPlayer;
  statusEl.textContent = 'Turn:';
}

function render(){
  const cells = boardEl.querySelectorAll('.cell');
  cells.forEach(cell => {
    const i = Number(cell.dataset.index);
    const val = board[i];
    cell.classList.remove('x','o','disabled');
    cell.textContent = val ? val : '';
    if(val) cell.classList.add(val === 'X' ? 'x' : 'o', 'disabled');
  });

  if(isGameOver){
    boardEl.querySelectorAll('.cell').forEach(c => c.classList.add('disabled'));
  } else {
    statusEl.textContent = 'Turn:';
    turnEl.textContent = currentPlayer;
  }
}

function highlightWinning(combo){
  combo.forEach(i => {
    const cell = boardEl.querySelector(`.cell[data-index='${i}']`);
    if(cell) cell.style.boxShadow = '0 6px 20px rgba(14,165,233,0.22)';
  });
}

function checkWinner(b){
  for(const combo of WIN_COMBOS){
    const [a, b1, c] = combo;
    if(b[a] && b[a] === b[b1] && b[a] === b[c]){
      return { player: b[a], combo };
    }
  }
  return null;
}

function isBoardFull(b){ return b.every(x => x !== null); }

function restart(){
  board = Array(9).fill(null);
  currentPlayer = 'X';
  isGameOver = false;
  boardEl.querySelectorAll('.cell').forEach(c => c.style.boxShadow = '');
  render();
  statusEl.textContent = 'Turn:';
  turnEl.textContent = currentPlayer;
}

function updateScores(){
  scoreXel.textContent = scores.X;
  scoreOel.textContent = scores.O;
  scoreDel.textContent = scores.D;
}

// Minimax AI for computer opponent (O)
function getBestMove(boardState, player){
  // pick center if board empty
  if(boardState.every(x => x === null)) return 4;

  const opponent = (player === 'X') ? 'O' : 'X';

  function minimax(bState, depth, isMaximizing){
    const winner = checkWinner(bState);
    if(winner){
      if(winner.player === player) return 10 - depth;
      else return depth - 10;
    }
    if(isBoardFull(bState)) return 0;

    if(isMaximizing){
      let best = -Infinity;
      for(let i = 0; i < 9; i++){
        if(bState[i] === null){
          bState[i] = player;
          const score = minimax(bState, depth + 1, false);
          bState[i] = null;
          best = Math.max(best, score);
        }
      }
      return best;
    } else {
      let best = Infinity;
      for(let i = 0; i < 9; i++){
        if(bState[i] === null){
          bState[i] = opponent;
          const score = minimax(bState, depth + 1, true);
          bState[i] = null;
          best = Math.min(best, score);
        }
      }
      return best;
    }
  }

  let bestScore = -Infinity;
  let move = null;
  for(let i = 0; i < 9; i++){
    if(boardState[i] === null){
      boardState[i] = player;
      const score = minimax(boardState, 0, false);
      boardState[i] = null;
      if(score > bestScore){
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

// Events
restartBtn.addEventListener('click', restart);
modeSelect.addEventListener('change', restart);

// Init
createBoard();
render();
updateScores();
