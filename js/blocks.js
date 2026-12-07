/* Content DSL. Lessons are arrays of blocks built with these helpers. */
window.LESSONS = [];
window.UNITS = {
  1: { name: 'THE MACHINE', sub: 'Values, names, text, decisions' },
  2: { name: 'REPETITION', sub: 'Loops and the patterns inside them' },
  3: { name: 'COLLECTIONS', sub: 'Lists, dicts, sets, comprehensions' },
  4: { name: 'FUNCTIONS', sub: 'Abstraction, functions as values, recursion' },
  5: { name: 'REALITY', sub: 'Errors, files, regex, time, modules, APIs, tables' },
  6: { name: 'STRUCTURE', sub: 'Classes, cost of code, capstone' },
  7: { name: 'LEVEL UP', sub: 'Arguments, generators, decorators, inheritance, specs' },
  8: { name: 'ALGORITHMS', sub: 'Divide and conquer, graphs, dynamic programming, backtracking' },
};
window.R = String.raw;
const B = {
  h: (text) => ({ t: 'h', text }),
  p: (html) => ({ t: 'p', html }),
  why: (html) => ({ t: 'why', html }),
  trap: (html) => ({ t: 'trap', html }),
  note: (html) => ({ t: 'note', html }),
  demo: (code, o = {}) => ({ t: 'demo', code, ...o }),
  /** id, q, code (optional snippet shown), opts[], ans (index), why (html), run (bool: offer demo after answering) */
  pred: (o) => ({ t: 'pred', run: true, ...o }),
  /** id, title, prompt, starter, tests [[pyExpr,msg]], hints[], sol, stdin?, fix? */
  ex: (o) => ({ t: 'ex', ...o }),
  recall: (id, q, a) => ({ t: 'recall', id, q, a }),
};
window.B = B;
