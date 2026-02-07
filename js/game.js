// 游戏常量
const BOARD_SIZE = 15; // 棋盘大小 15x15
const EMPTY = 0; // 空位
const BLACK = 1; // 黑棋
const WHITE = 2; // 白棋

// 游戏状态
let board = []; // 棋盘数组
let currentPlayer = BLACK; // 当前玩家
let gameOver = false; // 游戏是否结束
let moveHistory = []; // 落子历史记录

// DOM 元素
const boardElement = document.getElementById('board');
const currentPlayerElement = document.getElementById('currentPlayer');
const gameMessageElement = document.getElementById('gameMessage');
const restartBtn = document.getElementById('restartBtn');
const undoBtn = document.getElementById('undoBtn');

/**
 * 初始化游戏
 */
function initGame() {
    // 初始化棋盘数组
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(EMPTY));

    // 重置游戏状态
    currentPlayer = BLACK;
    gameOver = false;
    moveHistory = [];

    // 清空消息
    gameMessageElement.textContent = '';
    gameMessageElement.classList.remove('show');

    // 更新玩家显示
    updatePlayerDisplay();

    // 渲染棋盘
    renderBoard();

    // 启用按钮
    undoBtn.disabled = true;
}

/**
 * 渲染棋盘
 */
function renderBoard() {
    // 清空棋盘
    boardElement.innerHTML = '';

    // 创建 15x15 个格子
    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = row;
            cell.dataset.col = col;

            // 添加星位点（天元和四个角的星位）
            if (isStarPoint(row, col)) {
                cell.classList.add('star-point');
            }

            // 如果该位置有棋子，显示棋子
            if (board[row][col] !== EMPTY) {
                const piece = document.createElement('div');
                piece.className = `piece ${board[row][col] === BLACK ? 'black' : 'white'}`;

                // 标记最后一个落子
                if (moveHistory.length > 0) {
                    const lastMove = moveHistory[moveHistory.length - 1];
                    if (lastMove.row === row && lastMove.col === col) {
                        piece.classList.add('last-move');
                    }
                }

                cell.appendChild(piece);
            }

            // 添加点击事件
            cell.addEventListener('click', () => handleCellClick(row, col));

            boardElement.appendChild(cell);
        }
    }
}

/**
 * 判断是否为星位点
 */
function isStarPoint(row, col) {
    // 中心天元点
    if (row === 7 && col === 7) return true;

    // 四个角的星位点
    const starPoints = [
        [3, 3], [3, 11],
        [11, 3], [11, 11]
    ];

    return starPoints.some(([r, c]) => r === row && c === col);
}

/**
 * 处理格子点击事件
 */
function handleCellClick(row, col) {
    // 如果游戏结束或该位置已有棋子，则不处理
    if (gameOver || board[row][col] !== EMPTY) {
        return;
    }

    // 落子
    placePiece(row, col);

    // 检查是否获胜
    if (checkWin(row, col)) {
        gameOver = true;
        const winner = currentPlayer === BLACK ? '黑棋' : '白棋';
        showMessage(`🎉 ${winner}获胜！`);
        return;
    }

    // 检查是否平局
    if (moveHistory.length === BOARD_SIZE * BOARD_SIZE) {
        gameOver = true;
        showMessage('🤝 平局！');
        return;
    }

    // 切换玩家
    switchPlayer();

    // 重新渲染棋盘
    renderBoard();
}

/**
 * 落子
 */
function placePiece(row, col) {
    // 更新棋盘状态
    board[row][col] = currentPlayer;

    // 记录落子历史
    moveHistory.push({ row, col, player: currentPlayer });

    // 启用悔棋按钮
    undoBtn.disabled = false;
}

/**
 * 切换玩家
 */
function switchPlayer() {
    currentPlayer = currentPlayer === BLACK ? WHITE : BLACK;
    updatePlayerDisplay();
}

/**
 * 更新玩家显示
 */
function updatePlayerDisplay() {
    const playerName = currentPlayer === BLACK ? '黑棋' : '白棋';
    currentPlayerElement.textContent = playerName;
    currentPlayerElement.className = `current-player ${currentPlayer === BLACK ? 'black' : 'white'}`;
}

/**
 * 检查是否获胜
 */
function checkWin(row, col) {
    const player = board[row][col];

    // 四个方向：横、竖、左斜、右斜
    const directions = [
        [[0, 1], [0, -1]],   // 横向
        [[1, 0], [-1, 0]],   // 纵向
        [[1, 1], [-1, -1]],  // 左斜（右上到左下）
        [[1, -1], [-1, 1]]   // 右斜（左上到右下）
    ];

    // 检查每个方向
    for (const [dir1, dir2] of directions) {
        let count = 1; // 当前棋子算1个

        // 向第一个方向检查
        count += countDirection(row, col, dir1[0], dir1[1], player);

        // 向第二个方向检查
        count += countDirection(row, col, dir2[0], dir2[1], player);

        // 如果五个或更多连成一线，则获胜
        if (count >= 5) {
            return true;
        }
    }

    return false;
}

/**
 * 向指定方向计数连续的相同棋子
 */
function countDirection(row, col, rowDelta, colDelta, player) {
    let count = 0;
    let newRow = row + rowDelta;
    let newCol = col + colDelta;

    // 沿着方向检查
    while (
        newRow >= 0 && newRow < BOARD_SIZE &&
        newCol >= 0 && newCol < BOARD_SIZE &&
        board[newRow][newCol] === player
    ) {
        count++;
        newRow += rowDelta;
        newCol += colDelta;
    }

    return count;
}

/**
 * 显示消息
 */
function showMessage(message) {
    gameMessageElement.textContent = message;
    gameMessageElement.classList.add('show');
}

/**
 * 悔棋
 */
function undoMove() {
    // 如果游戏已结束或没有历史记录，则不处理
    if (gameOver || moveHistory.length === 0) {
        return;
    }

    // 撤销最后一步（当前玩家的上一步）
    const lastMove = moveHistory.pop();
    board[lastMove.row][lastMove.col] = EMPTY;

    // 切换回上一个玩家
    switchPlayer();

    // 如果没有历史记录了，禁用悔棋按钮
    if (moveHistory.length === 0) {
        undoBtn.disabled = true;
    }

    // 重新渲染棋盘
    renderBoard();
}

/**
 * 重新开始游戏
 */
function restartGame() {
    // 显示确认对话框
    if (moveHistory.length > 0 && !confirm('确定要重新开始吗？当前进度将丢失。')) {
        return;
    }

    initGame();
}

// 绑定按钮事件
restartBtn.addEventListener('click', restartGame);
undoBtn.addEventListener('click', undoMove);

// 初始化游戏
initGame();
