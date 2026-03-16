const DEFAULT_TIME_LIMIT_MS = 15000;

function buildQuestionText(question, index, totalQuestions, timeLimitMs = DEFAULT_TIME_LIMIT_MS) {
  const choices = question.choices
    .map((choice, choiceIndex) => `${choiceIndex + 1}. ${choice}`)
    .join('\n');

  return `\nQuestion ${index + 1} of ${totalQuestions}\n${question.prompt}\n${choices}\nYou have ${Math.floor(
    timeLimitMs / 1000,
  )} seconds. Enter the number or answer text: `;
}

function normalizeInput(value) {
  return String(value || '').trim().toLowerCase();
}

function evaluateAnswer(question, userAnswer) {
  const normalizedAnswer = normalizeInput(userAnswer);
  const correctChoice = question.choices[question.correctIndex];
  const acceptedAnswers = [
    String(question.correctIndex + 1),
    String.fromCharCode(97 + question.correctIndex),
    normalizeInput(correctChoice),
  ];

  return {
    isCorrect: acceptedAnswers.includes(normalizedAnswer),
    correctChoice,
  };
}

function buildFeedbackMessage(result) {
  if (result.timedOut) {
    return `Time's up. The correct answer was: ${result.correctChoice}`;
  }

  if (result.isCorrect) {
    return `Correct! ${result.correctChoice} was the right answer.`;
  }

  return `Incorrect. The correct answer was: ${result.correctChoice}`;
}

async function runQuiz({
  questions,
  getAnswer,
  write = () => {},
  timeLimitMs = DEFAULT_TIME_LIMIT_MS,
  now = () => Date.now(),
}) {
  const startedAt = now();
  const results = [];

  for (const [index, question] of questions.entries()) {
    const promptText = buildQuestionText(
      question,
      index,
      questions.length,
      timeLimitMs,
    );

    const response = await getAnswer({
      question,
      index,
      timeLimitMs,
      promptText,
    });
    const timedOut = Boolean(response?.timedOut);
    const answer = timedOut ? '' : response?.answer ?? '';
    const evaluation = evaluateAnswer(question, answer);

    const result = {
      question: question.prompt,
      userAnswer: answer,
      timedOut,
      isCorrect: !timedOut && evaluation.isCorrect,
      correctChoice: evaluation.correctChoice,
    };

    results.push(result);
    write(`${buildFeedbackMessage(result)}\n`);
  }

  const endedAt = now();
  const score = results.filter((result) => result.isCorrect).length;

  return {
    score,
    totalQuestions: questions.length,
    totalTimeSeconds: Math.max(1, Math.round((endedAt - startedAt) / 1000)),
    results,
  };
}

function buildSummary(summary) {
  const lines = [
    '\nGame Over',
    `Final score: ${summary.score}/${summary.totalQuestions}`,
    `Total time: ${summary.totalTimeSeconds} seconds`,
  ];

  const missedQuestions = summary.results.filter((result) => !result.isCorrect);

  if (missedQuestions.length === 0) {
    lines.push('Perfect round. You answered every question correctly.');
  } else {
    lines.push('Review:');
    missedQuestions.forEach((result, index) => {
      const reason = result.timedOut ? 'Timed out' : 'Missed';
      lines.push(`${index + 1}. ${reason}: ${result.question}`);
      lines.push(`   Correct answer: ${result.correctChoice}`);
    });
  }

  return `${lines.join('\n')}\n`;
}

module.exports = {
  DEFAULT_TIME_LIMIT_MS,
  buildFeedbackMessage,
  buildQuestionText,
  buildSummary,
  evaluateAnswer,
  runQuiz,
};