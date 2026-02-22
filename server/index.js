const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const GameWorld = require('./game/world');
const { GameRules } = require('./game/rules');
const setupNet = require('./game/net');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, '../client')));

const world = new GameWorld();
const rules = new GameRules(world);

setupNet(io, rules);

// Game loop
let lastTime = Date.now();
const PHYSICS_HZ = 60;
const PHYSICS_DT = 1000 / PHYSICS_HZ;
const BROADCAST_HZ = 20;
const BROADCAST_INTERVAL = 1000 / BROADCAST_HZ;

let broadcastTimer = 0;

function gameLoop() {
    const now = Date.now();
    const dt = now - lastTime;
    lastTime = now;

    // Update rules (state machine)
    rules.update(dt, now);

    // Update physics
    world.update(PHYSICS_DT);

    // Broadcast state
    broadcastTimer += dt;
    if (broadcastTimer >= BROADCAST_INTERVAL) {
        broadcastTimer = 0;
        const snapshot = rules.getStateSnapshot();
        snapshot.serverTime = now;
        io.emit('state', snapshot);
    }
}

setInterval(gameLoop, PHYSICS_DT);

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
