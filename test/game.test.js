const test = require('node:test');
const assert = require('node:assert/strict');

const {
  buildQuestionText,
  buildSummary,
  evaluateAnswer,
  runQuiz,
} = require('../src/game');

const sampleQuestions = [
  {
    prompt: 'Which keyword creates a constant?',
    choices: ['let', 'const', 'var', 'loop'],
    correctIndex: 1,
  },
  {
    prompt: 'Which method creates a new array from transformed items?',
    choices: ['find', 'reduce', 'map', 'push'],
    correctIndex: 2,
  },
];

test('buildQuestionText renders numbered choices with a timer', () => {
  const questionText = buildQuestionText(sampleQuestions[0], 0, sampleQuestions.length, 12000);

  assert.match(questionText, /Question 1 of 2/);
  assert.match(questionText, /1\. let/);
  assert.match(questionText, /2\. const/);
  assert.match(questionText, /12 seconds/);
});

test('evaluateAnswer accepts numeric and text answers', () => {
  assert.equal(evaluateAnswer(sampleQuestions[0], '2').isCorrect, true);
  assert.equal(evaluateAnswer(sampleQuestions[0], 'const').isCorrect, true);
  assert.equal(evaluateAnswer(sampleQuestions[0], 'let').isCorrect, false);
});

test('runQuiz scores correct, incorrect, and timed-out answers', async () => {
  const writes = [];
  const scriptedResponses = [{ answer: '2' }, { timedOut: true }];
  let responseIndex = 0;
  let currentTime = 1000;

  const summary = await runQuiz({
    questions: sampleQuestions,
    write: (message) => writes.push(message),
    getAnswer: async ({ promptText }) => {
      assert.match(promptText, /Question/);
      return scriptedResponses[responseIndex++];
    },
    now: () => {
      currentTime += 2000;
      return currentTime;
    },
    timeLimitMs: 5000,
  });

  assert.equal(summary.score, 1);
  assert.equal(summary.totalQuestions, 2);
  assert.equal(summary.results[0].isCorrect, true);
  assert.equal(summary.results[1].timedOut, true);
  assert.match(writes.join('\n'), /Correct!/);
  assert.match(writes.join('\n'), /Time's up/);
});

test('buildSummary includes score and review details for missed questions', () => {
  const summaryText = buildSummary({
    score: 1,
    totalQuestions: 2,
    totalTimeSeconds: 7,
    results: [
      {
        question: sampleQuestions[0].prompt,
        isCorrect: true,
        timedOut: false,
        correctChoice: 'const',
      },
      {
        question: sampleQuestions[1].prompt,
        isCorrect: false,
        timedOut: true,
        correctChoice: 'map',
      },
    ],
  });

  assert.match(summaryText, /Final score: 1\/2/);
  assert.match(summaryText, /Timed out/);
  assert.match(summaryText, /Correct answer: map/);
});