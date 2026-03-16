const questions = [
  {
    prompt: 'Which array method creates a new array by transforming every item?',
    choices: ['filter', 'map', 'find', 'reduce'],
    correctIndex: 1,
  },
  {
    prompt: 'What keyword declares a block-scoped variable that can be reassigned?',
    choices: ['const', 'let', 'var', 'static'],
    correctIndex: 1,
  },
  {
    prompt: 'Which built-in object is commonly used to work with asynchronous delays in JavaScript?',
    choices: ['Promise', 'JSON', 'Math', 'Date'],
    correctIndex: 0,
  },
  {
    prompt: 'What will array.filter() return?',
    choices: [
      'The first matching value only',
      'A boolean',
      'A new array containing matching items',
      'Nothing unless it mutates the original array',
    ],
    correctIndex: 2,
  },
  {
    prompt: 'Which loop is best when you want to stop early after finding a match?',
    choices: ['for loop', 'map', 'forEach', 'filter'],
    correctIndex: 0,
  },
];

module.exports = { questions };