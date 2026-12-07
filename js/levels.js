/* Difficulty per exercise: 1 = warm-up, 2 = standard, 3 = stretch.
   Idea borrowed from the "Level 1/2/3" exercise structure of 30-Days-Of-Python.
   tools/lint.js fails if any exercise id is missing here. */
window.LEVELS = {
  // unit 1
  'values-time': 1, 'values-sum': 1, 'values-avg': 1, 'names-swap': 1, 'names-rotate': 1, 'names-stale': 1,
  'str-edges': 1, 'str-mid': 1, 'str-name': 2, 'str-upper': 1, 'dec-leap': 2, 'dec-tri': 2, 'dec-fizz': 1,
  // unit 2
  'while-digits': 2, 'while-double': 1, 'while-collatz': 2, 'while-sum': 1, 'for-table': 1, 'for-vowels': 1, 'for-stars': 1, 'for-prime': 2,
  'pat-max': 2, 'pat-balance': 2, 'pat-grid': 2, 'pat-repeat': 2,
  // unit 3
  'list-rev': 1, 'list-uniq': 1, 'list-backup': 1, 'list-rot': 2, 'dict-wc': 1, 'dict-anagram': 2, 'dict-unique': 2, 'dict-twosum': 3,
  'set-common': 1, 'set-dups': 1, 'set-origin': 2, 'set-sym': 1, 'comp-odd': 1, 'comp-rewrite': 1, 'comp-transpose': 2, 'comp-lens': 1,
  // unit 4
  'fn-clamp': 1, 'fn-pal': 1, 'fn-stats': 1, 'fn-square': 1, 'fn-bucket': 2, 'hof-twice': 1, 'hof-sort': 2, 'hof-mult': 2, 'hof-compose': 2, 'hof-countif': 1,
  'rec-power': 1, 'rec-digits': 1, 'rec-flatten': 2, 'rec-hanoi': 3, 'rec-fibmemo': 2,
  // unit 5
  'err-safeint': 1, 'err-parse': 2, 'err-age': 2, 'file-lines': 1, 'file-count': 1, 'file-json': 1, 'file-top': 2,
  'rx-numbers': 1, 'rx-log': 2, 'rx-snake': 2, 'rx-hex': 1, 'dt-between': 1, 'dt-age': 2, 'dt-utc': 2, 'dt-bizdays': 2,
  'mod-req': 2, 'mod-newer': 2, 'mod-satisfies': 3, 'mod-make': 3, 'http-url': 1, 'http-parse': 2, 'http-retry': 3, 'http-users': 2,
  'tbl-read': 2, 'tbl-group': 2, 'tbl-out': 2, 'tbl-pivot': 3,
  // unit 6
  'cls-rect': 1, 'cls-account': 2, 'cls-stack': 2, 'cls-point': 2, 'cost-linear': 1, 'cost-binary': 3, 'cost-bubble': 2, 'cost-pair': 2,
  'cap-tok': 2, 'cap-top': 2, 'cap-div': 1, 'cap-report': 2,
  // unit 7
  'args-mean': 1, 'args-merge': 2, 'args-tag': 2, 'args-logged': 2, 'gen-take': 2, 'gen-fib': 2, 'gen-chunks': 1, 'gen-running': 2,
  'deco-counted': 2, 'deco-memo': 3, 'deco-retry': 3, 'deco-positive': 2, 'inh-shapes': 1, 'inh-vector': 2, 'inh-countdown': 2, 'inh-student': 2,
  'spec-leap': 1, 'spec-slug': 2, 'spec-write': 2,
  // unit 8
  'sort-merge': 2, 'sort-msort': 2, 'sort-quick': 2, 'sort-inv': 3, 'gr-order': 2, 'gr-short': 2, 'gr-comp': 2, 'gr-maze': 3,
  'dp-coins': 2, 'dp-lcs': 3, 'dp-subsets': 2, 'dp-queens': 3,
};
