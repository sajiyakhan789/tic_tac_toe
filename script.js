// Game state
const gameState = {
    board: Array(9).fill(''),
    currentPlayer: 'X',
    gameActive: true,
    scores: {
        X: 0,
        O: 0,
        tie: 0
    },
    winningCombinations: [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ]
};

// DOM Elements
const gameBoard = document.getElementById('game-board');
const playerTurnElement = document.getElementById('player-turn');
const statusMessageElement = document.getElementById('status-message');
const restartBtn = document.getElementById('restart-btn');
const resetScoreBtn = document.getElementById('reset-score-btn');
const themeToggleBtn = document.getElementById('theme-toggle');
const scoreXElement = document.getElementById('score-x').querySelector('.score-value');
const scoreOElement = document.getElementById('score-o').querySelector('.score-value');
const scoreTieElement = document.getElementById('score-tie').querySelector('.score-value');

// Initialize the game
function initGame() {
    createBoard();
    updateDisplay();
    loadScores();
    setupEventListeners();
}

// Create the game board cells
function createBoard() {
    gameBoard.innerHTML = '';
    
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.dataset.index = i;
        cell.addEventListener('click', () => handleCellClick(i));
        gameBoard.appendChild(cell);
    }
}

// Handle cell click
function handleCellClick(index) {
    if (!gameState.gameActive || gameState.board[index] !== '') {
        return;
    }
    
    // Update board state
    gameState.board[index] = gameState.currentPlayer;
    
    // Update UI
    const cell = document.querySelector(`.cell[data-index="${index}"]`);
    cell.textContent = gameState.currentPlayer;
    cell.classList.add(gameState.currentPlayer.toLowerCase());
    
    // Check for win or tie
    if (checkWin()) {
        endGame(false);
    } else if (checkTie()) {
        endGame(true);
    } else {
        // Switch player
        gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
        updateDisplay();
    }
}

// Check for a win
function checkWin() {
    for (const combination of gameState.winningCombinations) {
        const [a, b, c] = combination;
        
        if (
            gameState.board[a] &&
            gameState.board[a] === gameState.board[b] &&
            gameState.board[a] === gameState.board[c]
        ) {
            // Highlight winning cells
            combination.forEach(index => {
                document.querySelector(`.cell[data-index="${index}"]`).classList.add('winning');
            });
            
            return true;
        }
    }
    return false;
}

// Check for a tie
function checkTie() {
    return gameState.board.every(cell => cell !== '');
}

// End the game
function endGame(isTie) {
    gameState.gameActive = false;
    
    if (isTie) {
        gameState.scores.tie++;
        statusMessageElement.textContent = "It's a Tie!";
        statusMessageElement.style.color = gameState.currentPlayer === 'X' ? 'var(--secondary-color)' : 'var(--accent-color)';
    } else {
        const winner = gameState.currentPlayer;
        gameState.scores[winner]++;
        statusMessageElement.textContent = `Player ${winner} Wins!`;
        statusMessageElement.style.color = winner === 'X' ? 'var(--secondary-color)' : 'var(--accent-color)';
    }
    
    updateScores();
    saveScores();
}

// Update game display
function updateDisplay() {
    // Update player turn display
    playerTurnElement.innerHTML = `
        <span class="player-${gameState.currentPlayer.toLowerCase()}">Player ${gameState.currentPlayer}</span>'s Turn
    `;
    
    // Update status message during active game
    if (gameState.gameActive) {
        statusMessageElement.textContent = "Game in progress...";
        statusMessageElement.style.color = "var(--text-color)";
    }
}

// Update score display
function updateScores() {
    scoreXElement.textContent = gameState.scores.X;
    scoreOElement.textContent = gameState.scores.O;
    scoreTieElement.textContent = gameState.scores.tie;
}

// Save scores to localStorage
function saveScores() {
    localStorage.setItem('ticTacToeScores', JSON.stringify(gameState.scores));
}

// Load scores from localStorage
function loadScores() {
    const savedScores = localStorage.getItem('ticTacToeScores');
    if (savedScores) {
        gameState.scores = JSON.parse(savedScores);
        updateScores();
    }
}

// Reset the game board
function resetGame() {
    gameState.board = Array(9).fill('');
    gameState.currentPlayer = 'X';
    gameState.gameActive = true;
    
    // Clear cell contents and classes
    document.querySelectorAll('.cell').forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
    });
    
    // Clear winning highlights
    document.querySelectorAll('.winning').forEach(cell => {
        cell.classList.remove('winning');
    });
    
    updateDisplay();
}

// Reset all scores
function resetScores() {
    if (confirm('Are you sure you want to reset all scores?')) {
        gameState.scores = { X: 0, O: 0, tie: 0 };
        updateScores();
        saveScores();
        resetGame();
    }
}

// Toggle dark/light theme
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    
    // Update button icon
    const icon = themeToggleBtn.querySelector('i');
    if (document.body.classList.contains('dark-theme')) {
        icon.className = 'fas fa-sun';
        themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
    } else {
        icon.className = 'fas fa-moon';
        themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';
    }
    
    // Save theme preference
    localStorage.setItem('ticTacToeTheme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
}

// Load theme preference
function loadTheme() {
    const savedTheme = localStorage.getItem('ticTacToeTheme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
    }
}

// Set up event listeners
function setupEventListeners() {
    restartBtn.addEventListener('click', resetGame);
    resetScoreBtn.addEventListener('click', resetScores);
    themeToggleBtn.addEventListener('click', toggleTheme);
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'r' || e.key === 'R') {
            resetGame();
        } else if (e.key === 't' || e.key === 'T') {
            toggleTheme();
        } else if (e.key === 'Escape') {
            resetScores();
        }
    });
}

// Initialize the game when page loads
window.addEventListener('DOMContentLoaded', () => {
    initGame();
    loadTheme();
    
    // Add initial animation to cells
    setTimeout(() => {
        document.querySelectorAll('.cell').forEach((cell, index) => {
            setTimeout(() => {
                cell.style.opacity = '1';
            }, index * 50);
        });
    }, 300);
});