/* UNIT 4: FUNCTIONS */
LESSONS.push({
  id: 'functions', unit: 4, title: 'Functions',
  q: 'How do you give a computation a name, and what is the difference between SHOWING a result and GIVING it back?',
  blocks: [
    B.p(R`A function packages steps behind a name. <b>Parameters</b> are names that receive the arguments; <code>return</code> hands a value back to whoever called. Calling a function creates a fresh <b>frame</b> (its own set of local names) that is destroyed when the function returns.`),
    B.demo(R`def area(w, h):
    return w * h

a = area(3, 4)
print(a)`, { note: 'TRACE it. Watch a new frame appear for area and vanish when it returns.' }),
    B.pred({
      id: 'fn-p1', q: 'What does this print?',
      code: R`def f(x):
    print(x * 2)

y = f(4)
print(y)`,
      opts: ['8 then 8', '8 then None', 'None then 8', 'Just 8'], ans: 1,
      why: R`<code>print</code> SHOWS a value to a human and returns nothing. A function without <code>return</code> gives back <code>None</code>. The caller can't use shown text; it can only use returned values (<code>f(g(x))</code> chains returns). This is the single most common beginner mix-up: <b>print is for people, return is for code</b>.`,
    }),
    B.pred({
      id: 'fn-p2', q: 'What does the last line print?',
      code: R`x = 10
def g():
    x = 5
    return x
g()
print(x)`,
      opts: ['5', '10', 'None', 'An error'], ans: 1,
      why: R`Assigning to a name inside a function creates a LOCAL name. It lives in g's frame and the global <code>x</code> is untouched. Locals mean you can change a function's insides without fear of breaking its callers, and reuse names like <code>i</code> everywhere.`,
    }),
    B.pred({
      id: 'fn-p3', q: 'What does this print?',
      code: R`def add_one(items):
    items.append(1)

nums = []
add_one(nums)
print(nums)`,
      opts: ['[]', '[1]', 'None', 'An error'], ans: 1,
      why: R`Passing an argument <b>binds the parameter name to the same object</b>, exactly like <code>items = nums</code>. It is lesson 2 and lesson 8 again: aliasing. Mutating the object inside is visible outside; rebinding the parameter name (<code>items = [...]</code>) is not.`,
    }),
    B.pred({
      id: 'fn-p4', q: 'What does the last line print?',
      code: R`def add(x, acc=[]):
    acc.append(x)
    return acc

add(1)
print(add(2))`,
      opts: ['[2]', '[1, 2]', '[1]', 'An error'], ans: 1,
      why: R`Default values are evaluated <b>once, when <code>def</code> runs</b>, not on every call. The same list object is reused. The fix is the standard idiom: <code>def add(x, acc=None): if acc is None: acc = []</code>.`,
    }),
    B.why(R`Functions are <b>abstraction</b>: the caller needs to know WHAT it does (inputs → output), not HOW. Each function has its own local names so a program of 10,000 lines does not collide on <code>i</code> and <code>total</code>. Think of a function as a contract: "give me these, and I'll give you that". Writing the contract first (a docstring or comment) makes the body easier.`),
    B.ex({
      id: 'fn-clamp', title: 'clamp',
      prompt: R`Write <code>clamp(x, lo, hi)</code>: return <code>lo</code> if x is below it, <code>hi</code> if above, else x.`,
      starter: R`def clamp(x, lo, hi):
    pass
`,
      tests: [
        ['clamp(5, 0, 10) == 5', 'inside → x'], ['clamp(-3, 0, 10) == 0', 'below → lo'], ['clamp(99, 0, 10) == 10', 'above → hi'],
        ['clamp(0, 0, 10) == 0 and clamp(10, 0, 10) == 10', 'edges'], ['clamp(2.5, 0, 1) == 1', 'floats'],
      ],
      hints: [R`Return in each branch. Or: <code>max(lo, min(x, hi))</code>.`],
      sol: R`def clamp(x, lo, hi):
    return max(lo, min(x, hi))`,
    }),
    B.ex({
      id: 'fn-pal', title: 'is_palindrome',
      prompt: R`Write <code>is_palindrome(s)</code>: True if s reads the same forwards and backwards, ignoring case and spaces. The empty string counts.`,
      starter: R`def is_palindrome(s):
    pass
`,
      tests: [
        ['is_palindrome("level") is True', 'level'], ['is_palindrome("A man a plan a canal Panama") is True', 'sentence ignoring case/spaces'],
        ['is_palindrome("hello") is False', 'hello'], ['is_palindrome("") is True', 'empty'], ['is_palindrome("ab") is False', 'ab'],
      ],
      hints: [R`Clean first: lowercase and remove spaces. Then compare with its reverse (<code>[::-1]</code>).`, R`Return the comparison directly; it is already a bool.`],
      sol: R`def is_palindrome(s):
    t = s.lower().replace(" ", "")
    return t == t[::-1]`,
    }),
    B.ex({
      id: 'fn-stats', title: 'stats',
      prompt: R`Write <code>stats(nums)</code> returning a <b>tuple</b> <code>(smallest, largest, mean)</code> for a non-empty list of numbers.`,
      starter: R`def stats(nums):
    pass
`,
      tests: [
        ['stats([1, 2, 3]) == (1, 3, 2)', '[1,2,3]'], ['stats([5]) == (5, 5, 5)', 'single'],
        ['stats([-2, 4]) == (-2, 4, 1)', 'negative'], ['isinstance(stats([1,2]), tuple)', 'returns a tuple'],
      ],
      hints: [R`Python's <code>min</code>, <code>max</code>, <code>sum</code>, <code>len</code> do the work. Separate return values with commas.`],
      sol: R`def stats(nums):
    return min(nums), max(nums), sum(nums) / len(nums)`,
    }),
    B.ex({
      id: 'fn-square', fix: true, title: 'Fix: shown, not given',
      prompt: R`<code>square</code> should GIVE BACK the square so callers can compute with it. Right now it only shows it.`,
      starter: R`def square(x):
    print(x * x)
`,
      tests: [
        ['square(3) == 9', 'square(3) gives back 9'], ['square(2) + square(3) == 13', 'results can be added'], ['square(-4) == 16', 'negative'],
      ],
      hints: [R`What does a function without <code>return</code> give back?`],
      sol: R`def square(x):
    return x * x`,
    }),
    B.ex({
      id: 'fn-bucket', fix: true, title: 'Fix: the shared default',
      prompt: R`Each call without <code>bucket</code> should start with a FRESH empty list. Fix the shared-default bug.`,
      starter: R`def collect(item, bucket=[]):
    bucket.append(item)
    return bucket
`,
      tests: [
        ['collect(1) == [1]', 'first call'], ['collect(2) == [2]', 'second call is fresh'], ['collect(3, [9]) == [9, 3]', 'explicit bucket'],
      ],
      hints: [R`Use <code>None</code> as the default and create the list inside the function.`],
      sol: R`def collect(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket`,
    }),
    B.recall('fn-r1', R`Explain "print is for people, return is for code".`, R`print displays text and returns None. return gives the caller a value it can store, test, pass on. Only returned values compose into larger computations.`),
    B.recall('fn-r2', R`Why does a mutable default argument misbehave?`, R`The default is created once when <code>def</code> executes, so every call that omits it shares the same object; mutations accumulate. Use None and create inside.`),
  ],
});

LESSONS.push({
  id: 'higher', unit: 4, title: 'Functions as values',
  q: 'If a function is just another value, what can you DO with it?',
  blocks: [
    B.p(R`<code>def</code> creates a function object and attaches a name to it (lesson 2's labels again). So you can store it in a list, pass it as an argument, return it from another function. A <code>lambda</code> is a tiny unnamed function: <code>lambda x: x + 1</code>.`),
    B.demo(R`def shout(s):
    return s.upper() + "!"

f = shout                       # another label on the same function
print(f("hi"))
print(sorted(["bb", "a", "ccc"], key=len))
print(list(map(lambda n: n * 2, [1, 2, 3])))`, { note: 'Functions passed to sorted/map. TRACE to see f point at the function.' }),
    B.pred({
      id: 'hof-p1', q: 'What does this print?',
      code: R`print(sorted(["bb", "a", "ccc"], key=len, reverse=True))`,
      opts: [R`['a', 'bb', 'ccc']`, R`['ccc', 'bb', 'a']`, R`['bb', 'a', 'ccc']`, 'An error'], ans: 1,
      why: R`<code>key</code> is a function applied to each item to get its sort value (here the length). We pass the function <code>len</code> itself, without calling it: <code>len</code>, not <code>len(...)</code>.`,
    }),
    B.pred({
      id: 'hof-p2', q: 'What does this print?',
      code: R`def make_adder(n):
    def add(x):
        return x + n
    return add

add5 = make_adder(5)
print(add5(10))`,
      opts: ['5', '10', '15', 'An error'], ans: 2,
      why: R`The inner function <b>remembers</b> <code>n</code> from the call that created it, even after <code>make_adder</code> has returned. That remembered environment is a <b>closure</b>. Each call to make_adder creates a new function with its own n.`,
    }),
    B.pred({
      id: 'hof-p3', q: 'What does this print?',
      code: R`fs = [lambda: i for i in range(3)]
print([f() for f in fs])`,
      opts: ['[0, 1, 2]', '[2, 2, 2]', '[0, 0, 0]', 'An error'], ans: 1,
      why: R`The lambdas do not capture the VALUE of i; they capture the NAME i, looked up when each is called, after the loop ended with i = 2. Fix by binding at creation time: <code>lambda i=i: i</code>. A classic: closures remember variables, not values.`,
    }),
    B.why(R`<b>Why bother?</b> It separates <i>what to do with each item</i> from <i>how to walk the collection</i>. <code>sorted</code> doesn't know your data: you hand it a <code>key</code> function. The traversal is written once, the policy is a parameter. This is the idea behind callbacks, decorators and most libraries you will ever use.`),
    B.ex({
      id: 'hof-twice', title: 'apply_twice',
      prompt: R`Write <code>apply_twice(f, x)</code> returning <code>f(f(x))</code>.`,
      starter: R`def apply_twice(f, x):
    pass
`,
      tests: [
        ['apply_twice(lambda n: n + 3, 10) == 16', 'add 3 twice'], ['apply_twice(str.upper, "ab") == "AB"', 'works on any function'],
        ['apply_twice(lambda s: s + "!", "hi") == "hi!!"', 'strings'],
      ],
      hints: [R`Call f on x, then call f on that result.`],
      sol: R`def apply_twice(f, x):
    return f(f(x))`,
    }),
    B.ex({
      id: 'hof-sort', title: 'Sort by length, then alphabet',
      prompt: R`Write <code>by_length(words)</code> returning a new list sorted by length, and alphabetically within the same length. Use <code>sorted</code> with a <code>key</code> (a tuple key compares item by item).`,
      starter: R`def by_length(words):
    pass
`,
      tests: [
        ['by_length(["pear","fig","apple","kiwi","date"]) == ["fig","date","kiwi","pear","apple"]', 'mixed'],
        ['by_length([]) == []', 'empty'], ['by_length(["b","a"]) == ["a","b"]', 'ties alphabetical'],
        ['(lambda w: (by_length(w), w))(["bb","a"])[1] == ["bb","a"]', 'does not modify its input'],
      ],
      hints: [R`A key can return a tuple: <code>(len(w), w)</code>.`],
      sol: R`def by_length(words):
    return sorted(words, key=lambda w: (len(w), w))`,
    }),
    B.ex({
      id: 'hof-mult', title: 'make_multiplier',
      prompt: R`Write <code>make_multiplier(n)</code> that returns a function multiplying its argument by n. <code>make_multiplier(3)(4)</code> → 12. Two multipliers must not interfere.`,
      starter: R`def make_multiplier(n):
    pass
`,
      tests: [
        ['make_multiplier(3)(4) == 12', 'times 3'], ['make_multiplier(0)(99) == 0', 'times 0'],
        ['(lambda a, b: (a(2), b(2)))(make_multiplier(2), make_multiplier(10)) == (4, 20)', 'independent closures'],
      ],
      hints: [R`Define an inner function that uses n, and return it (without calling it).`],
      sol: R`def make_multiplier(n):
    def mult(x):
        return x * n
    return mult`,
    }),
    B.ex({
      id: 'hof-compose', title: 'compose',
      prompt: R`Write <code>compose(f, g)</code> returning a function h where <code>h(x) = f(g(x))</code>.`,
      starter: R`def compose(f, g):
    pass
`,
      tests: [
        ['compose(lambda x: x + 1, lambda x: x * 2)(5) == 11', 'f(g(5)) = 11'], ['compose(lambda x: x * 2, lambda x: x + 1)(5) == 12', 'order matters'],
        ['compose(str, len)("abc") == "3"', 'mixed types'],
      ],
      hints: [R`Return a new function that calls g first, then f on the result.`],
      sol: R`def compose(f, g):
    return lambda x: f(g(x))`,
    }),
    B.ex({
      id: 'hof-countif', title: 'count_if',
      prompt: R`Write <code>count_if(pred, items)</code>: how many items make <code>pred(item)</code> true?`,
      starter: R`def count_if(pred, items):
    pass
`,
      tests: [
        ['count_if(lambda n: n % 2 == 0, [1,2,3,4,6]) == 3', 'evens'], ['count_if(str.isdigit, ["1","a","22","b"]) == 2', 'digits'],
        ['count_if(lambda x: True, []) == 0', 'empty'],
      ],
      hints: [R`A loop with a counter, or <code>sum(1 for x in items if pred(x))</code>.`],
      sol: R`def count_if(pred, items):
    return sum(1 for x in items if pred(x))`,
    }),
    B.recall('hof-r1', R`What is a closure?`, R`A function bundled with the variables of the scope that created it, so it still "remembers" them after that scope has finished. It captures variables, not copies of their values.`),
    B.recall('hof-r2', R`Why does <code>sorted(xs, key=len)</code> not call len itself?`, R`You pass the function object; <code>sorted</code> calls it on each item. Writing <code>len(xs)</code> would call it now and pass a number instead.`),
  ],
});

LESSONS.push({
  id: 'recursion', unit: 4, title: 'Recursion',
  q: 'How can a function solve a problem by calling ITSELF without going in circles?',
  blocks: [
    B.p(R`A recursive function solves a problem by solving a <b>smaller version</b> of the same problem. Every correct recursion has two parts: a <b>base case</b> (small enough to answer directly) and a <b>recursive step</b> that moves toward the base case. Sound familiar? It is the termination argument from lesson 5, expressed through calls instead of a loop.`),
    B.demo(R`def factorial(n):
    if n <= 1:                 # base case
        return 1
    return n * factorial(n - 1)   # smaller problem

print(factorial(4))`, { note: 'TRACE it: the call stack grows to 4 frames, then each returns in turn.' }),
    B.why(R`<b>The trust trick.</b> Don't trace every call in your head. Assume <code>factorial(n-1)</code> already works, and check two things: (1) the base case is right, (2) given a correct answer for the smaller problem, the step builds a correct answer for this one. That is exactly <b>mathematical induction</b>. Recursion fits problems with self-similar structure: nested lists, directory trees, divide-and-conquer.`),
    B.pred({
      id: 'rec-p1', q: 'What happens?',
      code: R`def count(n):
    return count(n - 1)

count(3)`,
      opts: ['returns 0', 'RecursionError', 'returns None', 'infinite loop with no error'], ans: 1,
      why: R`No base case, so nothing stops it. Each call uses memory for a new frame, and Python raises <code>RecursionError</code> at depth ~1000 instead of exhausting memory. A <code>while</code> loop without progress hangs; a recursion without a base case crashes loudly.`,
    }),
    B.pred({
      id: 'rec-p2', q: 'How many times is fib called in total for fib(5)?',
      code: R`def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

fib(5)`,
      opts: ['5', '8', '15', '25'], ans: 2,
      why: R`calls(n) = 1 + calls(n−1) + calls(n−2): 1, 1, 3, 5, 9, 15. Each call branches in two and the same sub-problems (fib(3), fib(2)...) are recomputed again and again. It grows exponentially: fib(30) makes 2.7 million calls. Run the demo below.`,
    }),
    B.demo(R`calls = 0
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)
fib(20)
print("naive calls:", calls)

memo = {}
calls = 0
def fib2(n):
    global calls
    calls += 1
    if n in memo:
        return memo[n]
    memo[n] = n if n < 2 else fib2(n - 1) + fib2(n - 2)
    return memo[n]
fib2(20)
print("with memo:", calls)`, { title: 'Wasted work vs remembered work' }),
    B.note(R`<b>Memoisation</b> = remember answers you've already computed (a dict, lesson 9). It turns an exponential recursion into a linear one. Python even has <code>functools.cache</code> to do it for you.`),
    B.ex({
      id: 'rec-power', title: 'power, recursively',
      prompt: R`Write <code>power(b, e)</code> for integer e ≥ 0 <b>recursively</b> (no <code>**</code>, no loops). <code>power(2, 10)</code> = 1024.`,
      starter: R`def power(b, e):
    pass
`,
      tests: [
        ['power(2, 10) == 1024', '2^10'], ['power(5, 0) == 1', 'e = 0'], ['power(3, 1) == 3', 'e = 1'], ['power(7, 3) == 343', '7^3'],
        ['src.count("power(") >= 2 and "**" not in src', 'actually recursive, no **'],
      ],
      hints: [R`Base case: any number to the power 0 is 1.`, R`Step: <code>b^e = b * b^(e-1)</code>.`],
      sol: R`def power(b, e):
    if e == 0:
        return 1
    return b * power(b, e - 1)`,
    }),
    B.ex({
      id: 'rec-digits', title: 'sum_digits',
      prompt: R`Write <code>sum_digits(n)</code> recursively for n ≥ 0: <code>sum_digits(123) == 6</code>.`,
      starter: R`def sum_digits(n):
    pass
`,
      tests: [
        ['sum_digits(123) == 6', '123'], ['sum_digits(0) == 0', '0'], ['sum_digits(9999) == 36', '9999'], ['src.count("sum_digits(") >= 2', 'recursive'],
      ],
      hints: [R`Base: a single digit is its own sum. Step: last digit + digit-sum of the rest.`, R`<code>n % 10</code> and <code>n // 10</code>.`],
      sol: R`def sum_digits(n):
    if n < 10:
        return n
    return n % 10 + sum_digits(n // 10)`,
    }),
    B.ex({
      id: 'rec-flatten', title: 'flatten',
      prompt: R`Write <code>flatten(x)</code> that takes arbitrarily nested lists and returns one flat list: <code>flatten([1, [2, [3, 4]], 5])</code> → <code>[1, 2, 3, 4, 5]</code>. A list is the recursive case; anything else is a base case.`,
      starter: R`def flatten(x):
    pass
`,
      tests: [
        ['flatten([1, [2, [3, 4]], 5]) == [1, 2, 3, 4, 5]', 'example'], ['flatten([]) == []', 'empty'], ['flatten([[[]]]) == []', 'nested empties'],
        ['flatten([1, 2]) == [1, 2]', 'already flat'], ['flatten([["a"], "b"]) == ["a", "b"]', 'strings stay whole'],
      ],
      hints: [R`<code>isinstance(item, list)</code> tells you which case you are in.`, R`For each item: if it's a list, extend the result with <code>flatten(item)</code>; else append it.`],
      sol: R`def flatten(x):
    out = []
    for item in x:
        if isinstance(item, list):
            out.extend(flatten(item))
        else:
            out.append(item)
    return out`,
    }),
    B.ex({
      id: 'rec-hanoi', title: 'Towers of Hanoi',
      prompt: R`Write <code>hanoi(n, src, dst, spare)</code> returning the list of moves <code>(from, to)</code> that transfers n discs from src to dst (never placing a larger disc on a smaller one). To move n discs: move n−1 out of the way, move the biggest, move n−1 back on top. <code>hanoi(2,"A","C","B")</code> → <code>[("A","B"),("A","C"),("B","C")]</code>.`,
      starter: R`def hanoi(n, src, dst, spare):
    pass
`,
      tests: [
        ['hanoi(1, "A", "C", "B") == [("A","C")]', 'n=1'], ['hanoi(2, "A", "C", "B") == [("A","B"),("A","C"),("B","C")]', 'n=2'],
        ['len(hanoi(5, "A", "C", "B")) == 31', 'n=5 takes 2^5 - 1 moves'], ['hanoi(0, "A", "C", "B") == []', 'n=0'],
      ],
      hints: [R`Base case: 0 discs → no moves.`, R`<code>hanoi(n-1, src, spare, dst)</code> + <code>[(src, dst)]</code> + <code>hanoi(n-1, spare, dst, src)</code>.`],
      sol: R`def hanoi(n, src, dst, spare):
    if n == 0:
        return []
    return hanoi(n - 1, src, spare, dst) + [(src, dst)] + hanoi(n - 1, spare, dst, src)`,
    }),
    B.ex({
      id: 'rec-fibmemo', title: 'fib that finishes',
      prompt: R`Write <code>fib(n)</code> that stays fast for <code>fib(80)</code> (the naive version would take longer than your lifetime). Use a dict to remember results.`,
      starter: R`def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
`,
      tests: [
        ['fib(10) == 55', 'fib(10)'], ['fib(0) == 0 and fib(1) == 1', 'bases'], ['fib(80) == 23416728348467685', 'fib(80) finishes'],
      ],
      hints: [R`Create a dict outside the function (or as a default argument you control). Check it first; store before returning.`],
      sol: R`memo = {}
def fib(n):
    if n < 2:
        return n
    if n not in memo:
        memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]`,
      hangs: true,
    }),
    B.recall('rec-r1', R`What two ingredients does every correct recursion need?`, R`A base case answered directly, and a recursive step on a strictly smaller problem that moves toward the base case. Correctness follows by induction.`),
    B.recall('rec-r2', R`Why is naive Fibonacci so slow, and how does memoisation fix it?`, R`It recomputes the same sub-problems exponentially many times. Storing each result in a dict means each fib(k) is computed once, so the work becomes linear.`),
  ],
});
