const socket = io();

const Net = {
    socket: socket,
    snapshots: [],
    lastState: null,

    init() {
        socket.on('state', (state) => {
            this.snapshots.push(state);
            // Keep only last 10 snapshots
            if (this.snapshots.length > 10) {
                this.snapshots.shift();
            }
            this.lastState = state;
        });
    },

    sendShot(aimDx, aimDy, power) {
        socket.emit('input_shot', { aimDx, aimDy, power });
    }
};

Net.init();
