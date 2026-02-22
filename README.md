# Knockout Billiards Online

A real-time multiplayer physics game where the goal is to be the last ball standing.

## Features
- Server-authoritative physics (Matter.js)
- Smooth client-side interpolation
- Multiplayer support (5-10 players)
- Circular arena with 4 elimination holes
- Automatic round reset

## Tech Stack
- **Backend**: Node.js, Socket.io, Matter.js
- **Frontend**: HTML5 Canvas, Vanilla JS

## Installation
1. Install dependencies:
   ```bash
   npm install
   ```

## Running the Game
1. Start the server:
   ```bash
   npm start
   ```
2. Open your browser and navigate to `http://localhost:3000`.

## How to Test with Multiple Tabs
1. Open `http://localhost:3000` in multiple browser tabs (e.g., 5 tabs).
2. Each tab will represent a different player.
3. Once at least 2 players are connected, a countdown will start.
4. Drag and release on the canvas to shoot your ball.
5. Aim to knock other players into the black holes or out of the arena (if they escape the boundary, though the boundary is solid).
6. Falling into a hole eliminates you.
7. The last remaining player wins.
8. The game automatically resets after each round.

## Physics & Networking
- **Physics**: 60Hz on server.
- **Broadcasting**: 20Hz snapshots.
- **Interpolation**: 100ms delay for smooth movement.
- **Anti-Cheat**: Power cap and shot rate-limiting enforced by server.

## Project Structure
- `/server`: Server-side code
  - `index.js`: Main entry point and game loop
  - `game/world.js`: Matter.js physics setup
  - `game/rules.js`: Game state and rules
  - `game/net.js`: Socket.io event handling
- `/client`: Client-side code
  - `index.html`: Main page
  - `main.js`: Input handling and UI
  - `render.js`: Canvas drawing
  - `net.js`: Networking
  - `interpolation.js`: State interpolation
