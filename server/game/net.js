module.exports = function(io, rules) {
    io.on('connection', (socket) => {
        console.log(`Player connected: ${socket.id}`);

        rules.addPlayer(socket.id);

        socket.on('input_shot', (data) => {
            // data: { aimDx, aimDy, power }
            rules.handleInput(socket.id, data, Date.now());
        });

        socket.on('disconnect', () => {
            console.log(`Player disconnected: ${socket.id}`);
            rules.removePlayer(socket.id);
        });
    });
};
