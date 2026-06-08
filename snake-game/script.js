const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("scoreValue");
const finalScoreEl = document.getElementById("finalScore");
const highScoreEl = document.getElementById("highScore");

const overlay = document.getElementById("gameOverOverlay");
const restartButton = document.getElementById("restartButton");
const pauseButton = document.getElementById("pauseButton");
const difficultySelect = document.getElementById("difficulty");

const gridSize = 20;
const tileCount = 30;

let snake;
let food;
let score;
let highScore = localStorage.getItem("snakeHighScore") || 0;

let direction;
let nextDirection;

let gameLoop;
let speed = 100;
let isPaused = false;
let isGameOver = false;

highScoreEl.textContent = highScore;

function startGame() {
    snake = [
        { x: 15, y: 15 },
        { x: 14, y: 15 },
        { x: 13, y: 15 }
    ];

    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };

    score = 0;
    scoreEl.textContent = score;

    isPaused = false;
    isGameOver = false;

    overlay.classList.add("hidden");

    placeFood();

    clearInterval(gameLoop);

    speed = Number(difficultySelect.value);

    gameLoop = setInterval(updateGame, speed);
}

function placeFood() {
    let valid = false;

    while (!valid) {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };

        valid = !snake.some(
            segment => segment.x === food.x && segment.y === food.y
        );
    }
}

function drawBoard() {
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((segment, index) => {

        ctx.fillStyle =
            index === 0 ? "#7fff00" : "#32cd32";

        ctx.fillRect(
            segment.x * gridSize,
            segment.y * gridSize,
            gridSize - 2,
            gridSize - 2
        );
    });
}

function drawFood() {
    ctx.fillStyle = "#ff4081";

    ctx.beginPath();

    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2.5,
        0,
        Math.PI * 2
    );

    ctx.fill();
}

function moveSnake() {

    direction = nextDirection;

    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    if (
        head.x < 0 ||
        head.y < 0 ||
        head.x >= tileCount ||
        head.y >= tileCount
    ) {
        gameOver();
        return;
    }

    if (
        snake.some(
            segment =>
                segment.x === head.x &&
                segment.y === head.y
        )
    ) {
        gameOver();
        return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {

        score++;

        scoreEl.textContent = score;

        if (score > highScore) {
            highScore = score;

            localStorage.setItem(
                "snakeHighScore",
                highScore
            );

            highScoreEl.textContent = highScore;
        }

        placeFood();

    } else {
        snake.pop();
    }
}

function updateGame() {

    if (isPaused || isGameOver) return;

    moveSnake();

    drawBoard();
    drawFood();
    drawSnake();
}

function gameOver() {

    isGameOver = true;

    clearInterval(gameLoop);

    finalScoreEl.textContent = score;

    overlay.classList.remove("hidden");
}

function togglePause() {

    if (isGameOver) return;

    isPaused = !isPaused;

    pauseButton.textContent =
        isPaused ? "Resume" : "Pause";
}

document.addEventListener("keydown", e => {

    switch (e.key) {

        case "ArrowUp":
            if (direction.y !== 1)
                nextDirection = { x: 0, y: -1 };
            break;

        case "ArrowDown":
            if (direction.y !== -1)
                nextDirection = { x: 0, y: 1 };
            break;

        case "ArrowLeft":
            if (direction.x !== 1)
                nextDirection = { x: -1, y: 0 };
            break;

        case "ArrowRight":
            if (direction.x !== -1)
                nextDirection = { x: 1, y: 0 };
            break;
    }
});

restartButton.addEventListener("click", startGame);

pauseButton.addEventListener("click", togglePause);

difficultySelect.addEventListener("change", () => {
    startGame();
});

startGame();