const STATES = {
    LOBBY: 'LOBBY',
    COUNTDOWN: 'COUNTDOWN',
    PLAYING: 'PLAYING',
    WINNER: 'WINNER'
};

class GameRules {
    constructor(world) {
        this.world = world;
        this.players = new Map(); // id -> { id, body, eliminated, name }
        this.state = STATES.LOBBY;
        this.stateTimer = 0;
        this.winner = null;

        this.MIN_PLAYERS = 2;
        this.COUNTDOWN_DURATION = 5000;
        this.WINNER_DURATION = 5000;
    }

    addPlayer(id, name) {
        const body = this.world.createPlayerBody(id);
        const player = {
            id,
            name: name || `Player ${id.substring(0, 4)}`,
            body,
            eliminated: false,
            lastShotTime: 0
        };
        this.players.set(id, player);

        if (this.state === STATES.PLAYING || this.state === STATES.COUNTDOWN) {
            player.eliminated = true;
            // New players joining during a round are spectators until next round
            // We can just keep their body but maybe move it outside or make it sensor
            // For MVP, just mark eliminated and they'll wait.
        }

        return player;
    }

    removePlayer(id) {
        const player = this.players.get(id);
        if (player) {
            this.world.removePlayerBody(player.body);
            this.players.delete(id);
        }
    }

    update(dt, now) {
        this.stateTimer -= dt;

        switch (this.state) {
            case STATES.LOBBY:
                if (this.players.size >= this.MIN_PLAYERS) {
                    this.setState(STATES.COUNTDOWN, this.COUNTDOWN_DURATION);
                }
                break;

            case STATES.COUNTDOWN:
                if (this.stateTimer <= 0) {
                    this.startRound();
                }
                break;

            case STATES.PLAYING:
                this.checkEliminations();
                this.checkWinCondition();
                break;

            case STATES.WINNER:
                if (this.stateTimer <= 0) {
                    this.resetRound();
                }
                break;
        }
    }

    setState(newState, duration = 0) {
        this.state = newState;
        this.stateTimer = duration;
    }

    startRound() {
        this.setState(STATES.PLAYING);
        for (const player of this.players.values()) {
            player.eliminated = false;
            this.world.resetPlayerPosition(player.body);
        }
    }

    checkEliminations() {
        for (const player of this.players.values()) {
            if (!player.eliminated) {
                if (this.world.checkElimination(player.body)) {
                    player.eliminated = true;
                    // We don't necessarily remove the body immediately to avoid physics glitches,
                    // but we should probably move it away.
                    this.world.removePlayerBody(player.body);
                }
            }
        }
    }

    checkWinCondition() {
        const activePlayers = Array.from(this.players.values()).filter(p => !p.eliminated);

        if (activePlayers.length === 1 && this.players.size >= this.MIN_PLAYERS) {
            this.winner = activePlayers[0];
            this.setState(STATES.WINNER, this.WINNER_DURATION);
        } else if (activePlayers.length === 0 && this.players.size > 0) {
            // Everyone fell?
            this.winner = null;
            this.setState(STATES.WINNER, this.WINNER_DURATION);
        }
    }

    resetRound() {
        this.winner = null;
        // Re-create bodies for all players because they might have been removed on elimination
        for (const player of this.players.values()) {
            if (player.body) {
                try { this.world.removePlayerBody(player.body); } catch(e) {}
            }
            player.body = this.world.createPlayerBody(player.id);
            player.eliminated = false;
        }
        this.setState(STATES.LOBBY);
    }

    handleInput(playerId, input, now) {
        const player = this.players.get(playerId);
        if (!player || player.eliminated || this.state !== STATES.PLAYING) return;

        // Rate limit: 800ms
        if (now - player.lastShotTime < 800) return;

        const { aimDx, aimDy, power } = input;
        this.world.applyImpulse(player.body, aimDx, aimDy, power);
        player.lastShotTime = now;
    }

    getStateSnapshot() {
        const playersSnapshot = [];
        for (const player of this.players.values()) {
            playersSnapshot.push({
                id: player.id,
                name: player.name,
                x: player.body.position.x,
                y: player.body.position.y,
                vx: player.body.velocity.x,
                vy: player.body.velocity.y,
                eliminated: player.eliminated
            });
        }

        return {
            state: this.state,
            timer: Math.max(0, Math.ceil(this.stateTimer / 1000)),
            players: playersSnapshot,
            winner: this.winner ? this.winner.name : null,
            holes: this.world.holes,
            arenaRadius: this.world.arenaRadius
        };
    }
}

module.exports = { GameRules, STATES };
