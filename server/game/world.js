const Matter = require('matter-js');

const Engine = Matter.Engine;
const World = Matter.World;
const Bodies = Matter.Bodies;
const Body = Matter.Body;
const Vector = Matter.Vector;

class GameWorld {
    constructor() {
        this.engine = Engine.create();
        this.engine.gravity.y = 0; // Top-down view

        this.arenaRadius = 400;
        this.playerRadius = 18;
        this.holeRadius = 40;

        this.holes = [
            { x: 212, y: 212 },
            { x: -212, y: 212 },
            { x: -212, y: -212 },
            { x: 212, y: -212 }
        ];

        this.setupArena();
    }

    setupArena() {
        const segments = 64;
        const thickness = 100;
        const angleStep = (Math.PI * 2) / segments;

        for (let i = 0; i < segments; i++) {
            const angle = i * angleStep;
            const x = Math.cos(angle) * (this.arenaRadius + thickness / 2);
            const y = Math.sin(angle) * (this.arenaRadius + thickness / 2);

            const segment = Bodies.rectangle(x, y, thickness, 100, {
                isStatic: true,
                angle: angle,
                friction: 0.1,
                restitution: 0.8
            });
            World.add(this.engine.world, segment);
        }
    }

    createPlayerBody(id) {
        const playerBody = Bodies.circle(0, 0, this.playerRadius, {
            frictionAir: 0.05,
            restitution: 0.8,
            friction: 0.1,
            label: `player-${id}`
        });

        // Random position within arena (avoiding holes)
        this.resetPlayerPosition(playerBody);

        World.add(this.engine.world, playerBody);
        return playerBody;
    }

    resetPlayerPosition(body) {
        let x, y, valid;
        do {
            const dist = Math.random() * (this.arenaRadius - 50);
            const angle = Math.random() * Math.PI * 2;
            x = Math.cos(angle) * dist;
            y = Math.sin(angle) * dist;

            valid = true;
            for (const hole of this.holes) {
                const d = Vector.magnitude(Vector.sub({ x, y }, hole));
                if (d < this.holeRadius + this.playerRadius + 20) {
                    valid = false;
                    break;
                }
            }
        } while (!valid);

        Body.setPosition(body, { x, y });
        Body.setVelocity(body, { x: 0, y: 0 });
    }

    removePlayerBody(body) {
        World.remove(this.engine.world, body);
    }

    update(dt) {
        Engine.update(this.engine, dt);
    }

    checkElimination(body) {
        const pos = body.position;
        for (const hole of this.holes) {
            const d = Vector.magnitude(Vector.sub(pos, hole));
            if (d < this.holeRadius) {
                return true;
            }
        }
        return false;
    }

    applyImpulse(body, aimDx, aimDy, power) {
        // Normalize vector and scale by power
        const mag = Math.sqrt(aimDx * aimDx + aimDy * aimDy);
        if (mag === 0) return;

        const dirX = aimDx / mag;
        const dirY = aimDy / mag;

        const forceMagnitude = Math.min(power, 0.5); // Cap power
        const force = { x: dirX * forceMagnitude, y: dirY * forceMagnitude };

        Body.applyForce(body, body.position, force);
    }
}

module.exports = GameWorld;
