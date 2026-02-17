const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 800;
canvas.height = 600;

let gameState = 'start';


let playerScore = 0;
let aiScore = 0;
let speedIncrease = 1.05;

let ball = {
    x: 400,
    y: 300,
    radius: 10,
    vx: 2,
    vy: 2,
};

let player = {
    x: 30,
    y: 300,
    width: 10,
    height: 100,
    speed: 5,
};

let ai = {
    x:canvas.width -30,
    y: 300,
    width: 10,
    height: 100,
    speed: 5,
};

let keys = {};

document.addEventListener('keydown', (event) => {
    keys[event.key] = true;
    
    // start gaem on space
    if (event.key === " ") {
        if (gameState === 'start') {
            gameState = 'play';
        }
    }

    if (event.key.toLocaleLowerCase() === 'p') {
        if (gameState === 'play') {
            gameState = 'pause'
        } else if (gameState === "pause") {
            gameState = 'play'
        }
    }


});
document.addEventListener('keyup', (event) => {
    keys[event.key] = false;
});

function drawStartScreen() {
    ctx.fillStyle = "black";
    ctx.textAlign = "center";
    ctx.font = "40px Arial";
    ctx.fillText("AI Table Tennis", canvas.width / 2, canvas.height / 2 - 40);

    ctx.font = "20px Arial";
    ctx.fillText("Press SPACE to Start", canvas.width / 2, canvas.height / 2);
}

function drawPauseScreen() {
    ctx.fillStyle = "black";
    ctx.textAlign = "center";
    ctx.font = "40px Arial";
    ctx.fillText("Paused", canvas.width / 2, canvas.height / 2);

    ctx.font = "20px Arial";
    ctx.fillText("Press P to Resume", canvas.width / 2, canvas.height / 2 + 40);
}

function drawBall() {

    
    
    let gradient = ctx.createRadialGradient(
        ball.x, ball.y, 2, ball.x, ball.y, ball.radius
    );

    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(1, '#38bdf8');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
}

function drawPlayer() {
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#38bdf8";

    ctx.fillStyle = "#22d3ee";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    ctx.shadowBlur = 0
}

function drawAi() {
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#a78bfa";

    ctx.fillStyle = "#818cf8";
    ctx.fillRect(ai.x, ai.y, ai.width, ai.height);

ctx.shadowBlur = 0
}

function limitSpeed(maxSpeed) {
    let speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    if (speed > maxSpeed) {
        let scale = maxSpeed /speed;
        ball.vx *= scale;
        ball.vy *= scale;
    }
}

function update() {
    if ( gameState !== 'play')
        return;
    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.y <= 0 || ball.y >= canvas.height) {
        ball.vy *= -1;
    }

    // remove x wall bounce
    // if (ball.x <=  0 ||ball.x >= canvas.width) {
    //     ball.vx *= -1;
    // }

    if (keys['ArrowUp']) {
        player.y -= player.speed;
    }
    if (keys['ArrowDown']) {
        player.y += player.speed;
    }

    // check collision with player
    if (
        ball.x - ball.radius < player.x + player.width &&
        ball.x + ball.radius > player.x &&
        ball.y + ball.radius > player.y &&
        ball.y - ball.radius < player.y + player.height
    ) {
        let collidePoint = ball.y - (player.y + player.height / 2);

        // normalize between -1 and 1
        collidePoint = collidePoint / (player.height / 2);

        let angle = collidePoint * (Math.PI / 4);
        let speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);

        // screen shake on collision
        canvas.style.transform = 'translate(2px, 2px)';
        setTimeout(() => {
            canvas.style.transform = 'translate(0, 0)';
        }, 50);

        ball.vx = speed * Math.cos(angle);
        ball.vy = speed * Math.sin(angle);
        ball.vx *= speedIncrease;
        ball.vy *= speedIncrease;
        limitSpeed(12);

        ball.x = player.x + player.width + ball.radius
    }

    // check collision with ai
    if (
        ball.x - ball.radius < ai.x + ai.width &&
        ball.x + ball.radius > ai.x &&
        ball.y + ball.radius > ai.y &&
        ball.y - ball.radius < ai.y + ai.height
    ) {
        let collidePoint = ball.y - (ai.y + ai.height / 2);
        collidePoint = collidePoint / (ai.height / 2);

        let angle = collidePoint * (Math.PI / 4);
        let speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);

        // screen shake on collision
        canvas.style.transform = 'translate(2px, 2px)';
        setTimeout(() => {
            canvas.style.transform = 'translate(0, 0)';
        }, 50);

        ball.vx = -speed * Math.cos(angle);
        ball.vy = speed * Math.sin(angle);
        ball.vx *= speedIncrease;
        ball.vy *= speedIncrease;
        limitSpeed(12);

        ball.x = ai.x - ball.radius;
    }

    // ai movement
    if (ball.y < ai.y + ai.height / 2) {
        ai.y -= ai.speed;
    }
    if (ball.y > ai.y + ai.height / 2) {
        ai.y += ai.speed;
    }

    // prevent ai from going out of bounds
    if (ai.y <= 0) {
        ai.y = 0;
    }
    if (ai.y >= canvas.height - ai.height) {
        ai.y = canvas.height - ai.height;
    }

    // prevent player from going out of bounds
    if (player.y < 0) {
        player.y = 0;
    }

    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
    }

    // detect miss
    if (ball.x + ball.radius < 0) {
        aiScore++;
        resetBall(1);
    }
    if (ball.x - ball.radius > canvas.width) {
        playerScore++;
        resetBall(-1);
    }
}

function resetBall(direction) {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.vx = direction * 3;
    ball.vy = (Math.random() - 0.5) * 10;
}

function drawScore() {
    ctx.font = 'bold 20px Arial';
    ctx.fillStyle = '#e2e8f0'
    ctx.textAlign = 'center';
    ctx.fillText(playerScore, canvas.width / 4 , 50);
    ctx.fillText(aiScore, canvas.width * 3 / 4 , 50);
}

function gameLoop() {
    
    if (gameState === 'start') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawStartScreen();
    }
    else {

        function draw(){
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.strokeStyle = '#334155';
            ctx.setLineDash([10, 15]);
            ctx.beginPath();
            ctx.moveTo(canvas.width / 2, 0);
            ctx.lineTo(canvas.width / 2, canvas.height);
            ctx.stroke();
            ctx.setLineDash([]);

            drawBall();
            drawPlayer();
            drawAi();
            drawScore();
            
            if (gameState === 'pause'){
                drawPauseScreen();
            }

            update();
        }

        draw();
            
    }
    
    requestAnimationFrame(gameLoop);
}

gameLoop();