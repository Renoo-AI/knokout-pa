const Interpolation = {
    RENDER_DELAY: 100, // ms

    getRenderState() {
        const snapshots = Net.snapshots;
        if (snapshots.length < 2) return Net.lastState;

        const renderTime = Date.now() - this.RENDER_DELAY;

        // Find two snapshots to interpolate between
        let s1 = null;
        let s2 = null;

        for (let i = snapshots.length - 1; i > 0; i--) {
            if (snapshots[i].serverTime <= renderTime) {
                // This shouldn't happen if we're searching from newest
                // Actually, if snapshots[i].serverTime <= renderTime, then snapshots[i] is a candidate for s1.
                // And snapshots[i+1] (if exists) is a candidate for s2.
                break;
            }
        }

        // Correct approach:
        for (let i = 0; i < snapshots.length - 1; i++) {
            if (renderTime >= snapshots[i].serverTime && renderTime <= snapshots[i+1].serverTime) {
                s1 = snapshots[i];
                s2 = snapshots[i+1];
                break;
            }
        }

        if (!s1 || !s2) {
            // If we don't have snapshots covering the renderTime, just return the latest or oldest depending on where we are
            if (renderTime > snapshots[snapshots.length - 1].serverTime) {
                return snapshots[snapshots.length - 1];
            }
            return snapshots[0];
        }

        const t = (renderTime - s1.serverTime) / (s2.serverTime - s1.serverTime);

        // Interpolate state
        const interpolatedState = JSON.parse(JSON.stringify(s1)); // Deep copy s1

        interpolatedState.players = s1.players.map(p1 => {
            const p2 = s2.players.find(p => p.id === p1.id);
            if (!p2) return p1;

            return {
                ...p1,
                x: p1.x + (p2.x - p1.x) * t,
                y: p1.y + (p2.y - p1.y) * t,
                eliminated: p2.eliminated // Use s2 for elimination to be responsive
            };
        });

        return interpolatedState;
    }
};
