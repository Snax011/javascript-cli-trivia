# JavaScript CLI Trivia

A command-line trivia game built with JavaScript and Node.js for a quiz lab project.

## Features

- Starts from the terminal with a simple prompt flow
- Presents quiz questions sequentially
- Accepts player answers through the CLI
- Gives immediate feedback after each answer
- Uses a per-question timer
- Tracks the final score and total game time

## Tech Used

- JavaScript
- Node.js
- Arrays, objects, loops, functions, and timers

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the game:

```bash
npm start
```

3. Type `start` when prompted, then answer each question before time runs out.

## Testing

Run the automated tests with:

```bash
npm test
```

## Project Structure

- `src/index.js` handles the CLI flow
- `src/game.js` contains the quiz logic
- `src/questions.js` stores the trivia questions
- `test/game.test.js` verifies the game logic
