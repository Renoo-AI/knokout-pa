const Render = {
    draw(ctx, canvas, state, input) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        // Draw Arena
        ctx.beginPath();
        ctx.arc(centerX, centerY, state.arenaRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#1a4a1a';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 5;
        ctx.stroke();

        // Draw Holes
        state.holes.forEach(hole => {
            ctx.beginPath();
            ctx.arc(centerX + hole.x, centerY + hole.y, 40, 0, Math.PI * 2);
            ctx.fillStyle = '#000';
            ctx.fill();
        });

        // Draw Players
        state.players.forEach(player => {
            if (player.eliminated) return;

            ctx.beginPath();
            ctx.arc(centerX + player.x, centerY + player.y, 18, 0, Math.PI * 2);
            ctx.fillStyle = (player.id === Net.socket.id) ? '#3498db' : '#e74c3c';
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Player Name
            ctx.fillStyle = '#fff';
            ctx.textAlign = 'center';
            ctx.fillText(player.id.substring(0, 4), centerX + player.x, centerY + player.y - 25);
        });

        // Draw Aim Line
        if (input.isDragging) {
            const dx = input.startX - input.currentX;
            const dy = input.startY - input.currentY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const power = Math.min(dist / 100, 0.5);

            // Find my player
            const myPlayer = state.players.find(p => p.id === Net.socket.id);
            if (myPlayer && !myPlayer.eliminated) {
                const pX = centerX + myPlayer.x;
                const pY = centerY + myPlayer.y;

                ctx.beginPath();
                ctx.moveTo(pX, pY);
                ctx.lineTo(pX + dx, pY + dy);
                ctx.strokeStyle = `rgba(255, 255, 255, ${power * 2})`;
                ctx.lineWidth = 3;
                ctx.setLineDash([5, 5]);
                ctx.stroke();
                ctx.setLineDash([]);

                // Power Indicator
                ctx.fillStyle = '#fff';
                ctx.fillText(`Power: ${(power * 200).toFixed(0)}%`, pX, pY + 40);
            }
        }
    }
};
