const readline = require('node:readline');
const { stdin: input, stdout: output } = require('node:process');

const { questions } = require('./questions');
const { DEFAULT_TIME_LIMIT_MS, buildSummary, runQuiz } = require('./game');

function createPromptSession() {
  const rl = readline.createInterface({ input, output, terminal: input.isTTY });
  const queuedLines = [];
  const waitingReaders = [];

  rl.on('line', (line) => {
    const pendingReader = waitingReaders.shift();

    if (pendingReader) {
      pendingReader(line);
      return;
    }

    queuedLines.push(line);
  });

  rl.on('close', () => {
    while (waitingReaders.length > 0) {
      const pendingReader = waitingReaders.shift();
      pendingReader(null);
    }
  });

  function ask(promptText, timeLimitMs) {
    output.write(promptText);

    if (queuedLines.length > 0) {
      return Promise.resolve({ answer: queuedLines.shift() });
    }

    return new Promise((resolve) => {
      let settled = false;
      let timerId = null;

      const finish = (result) => {
        if (settled) {
          return;
        }

        settled = true;

        if (timerId) {
          clearTimeout(timerId);
        }

        const pendingIndex = waitingReaders.indexOf(handleLine);

        if (pendingIndex >= 0) {
          waitingReaders.splice(pendingIndex, 1);
        }

        resolve(result);
      };

      const handleLine = (line) => {
        if (line === null) {
          finish({ answer: '' });
          return;
        }

        finish({ answer: line });
      };

      waitingReaders.push(handleLine);

      if (timeLimitMs) {
        timerId = setTimeout(() => {
          finish({ timedOut: true });
        }, timeLimitMs);
      }
    });
  }

  return {
    ask,
    close: () => rl.close(),
  };
}

async function promptToStart(session) {
  output.write('JavaScript CLI Trivia\n');
  output.write('Answer each question before the timer runs out.\n');

  const playerName = ((await session.ask('Enter your name: ')).answer || '').trim() || 'Player';
  const startAnswer = (
    (await session.ask(`Hi ${playerName}. Type "start" to begin the quiz: `)).answer || ''
  )
    .trim()
    .toLowerCase();

  if (startAnswer !== 'start') {
    output.write('Quiz cancelled. Run npm start when you are ready.\n');
    return null;
  }

  return playerName;
}

async function main() {
  const session = createPromptSession();

  try {
    const playerName = await promptToStart(session);

    if (!playerName) {
      return;
    }

    const summary = await runQuiz({
      questions,
      timeLimitMs: DEFAULT_TIME_LIMIT_MS,
      write: (message) => output.write(message),
      getAnswer: ({ timeLimitMs, promptText }) => session.ask(promptText, timeLimitMs),
    });

    output.write(`\nThanks for playing, ${playerName}.`);
    output.write(buildSummary(summary));
  } finally {
    session.close();
  }
}

main().catch((error) => {
  console.error('The game stopped because of an unexpected error.');
  console.error(error);
  process.exitCode = 1;
});