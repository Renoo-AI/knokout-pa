const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const statusEl = document.getElementById('status');
const timerEl = document.getElementById('timer');

canvas.width = 800;
canvas.height = 800;

const Input = {
    isDragging: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,

    init() {
        canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
        window.addEventListener('mousemove', this.onMouseMove.bind(this));
        window.addEventListener('mouseup', this.onMouseUp.bind(this));
    },

    onMouseDown(e) {
        const rect = canvas.getBoundingClientRect();
        this.startX = e.clientX - rect.left;
        this.startY = e.clientY - rect.top;
        this.currentX = this.startX;
        this.currentY = this.startY;
        this.isDragging = true;
    },

    onMouseMove(e) {
        if (!this.isDragging) return;
        const rect = canvas.getBoundingClientRect();
        this.currentX = e.clientX - rect.left;
        this.currentY = e.clientY - rect.top;
    },

    onMouseUp(e) {
        if (!this.isDragging) return;
        this.isDragging = false;

        const dx = this.startX - this.currentX;
        const dy = this.startY - this.currentY;
        const power = Math.sqrt(dx * dx + dy * dy) / 100; // Scaling power

        Net.sendShot(dx, dy, power);
    }
};

Input.init();

function updateUI(state) {
    if (!state) return;

    switch (state.state) {
        case 'LOBBY':
            statusEl.innerText = 'Waiting for players...';
            timerEl.innerText = state.players.length + '/2';
            break;
        case 'COUNTDOWN':
            statusEl.innerText = 'Game starting in...';
            timerEl.innerText = state.timer;
            break;
        case 'PLAYING':
            statusEl.innerText = 'KNOCKOUT!';
            timerEl.innerText = '';
            break;
        case 'WINNER':
            statusEl.innerText = 'WINNER: ' + (state.winner || 'NONE');
            timerEl.innerText = 'Resetting...';
            break;
    }
}

function gameLoop() {
    const renderState = Interpolation.getRenderState();

    if (renderState) {
        Render.draw(ctx, canvas, renderState, Input);
        updateUI(Net.lastState);
    }

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
