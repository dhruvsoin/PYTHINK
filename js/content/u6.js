/* UNIT 6: STRUCTURE */
LESSONS.push({
  id: 'classes', unit: 6, title: 'Classes & objects',
  q: 'When data and the things you do with it belong together, how do you bundle them?',
  blocks: [
    B.p(R`A <b>class</b> is a blueprint; an <b>object</b> (instance) is one thing built from it. The class defines <b>attributes</b> (data each object carries) and <b>methods</b> (functions that work on that data). <code>__init__</code> runs when you create an object and sets up its starting state.`),
    B.demo(R`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

acct = Account("Ada")
acct.deposit(50)
print(acct.owner, acct.balance)`, { note: 'TRACE it. Watch self refer to the same object as acct.' }),
    B.why(R`<b>Why <code>self</code>, written out explicitly?</b> <code>acct.deposit(50)</code> is just shorthand for <code>Account.deposit(acct, 50)</code>: the object is passed as the first argument. Python could hide it, but chose to keep it visible ("explicit is better than implicit"): a method is an ordinary function, and you can see exactly which object it operates on. <b>Why classes at all?</b> To keep data and the rules that protect it in ONE place. If balance may never go negative, you enforce that in <code>withdraw</code>, and nothing else in the program needs to remember the rule: an <b>invariant</b>, as in lesson 7, but for an object's whole lifetime.`),
    B.pred({
      id: 'cls-p1', q: 'What does this print?',
      code: R`class Counter:
    def __init__(self):
        self.n = 0
    def hit(self):
        self.n += 1

a = Counter()
b = a
b.hit()
print(a.n)`,
      opts: ['0', '1', 'An error', 'None'], ans: 1,
      why: R`<code>b = a</code> is the same label story as lists: one object, two names. Objects are shared by reference, so a method call through <code>b</code> changes what <code>a</code> sees.`,
    }),
    B.pred({
      id: 'cls-p2', q: 'What does this print?',
      code: R`class Counter:
    def __init__(self):
        self.n = 0
    def hit(self):
        self.n += 1

c = Counter()
d = Counter()
c.hit()
print(d.n)`,
      opts: ['0', '1', 'An error', 'None'], ans: 0,
      why: R`Two separate objects, each with its own <code>n</code>. Attributes set via <code>self.</code> in <code>__init__</code> belong to the individual instance.`,
    }),
    B.pred({
      id: 'cls-p3', q: 'What does the last line print?',
      code: R`class Bag:
    items = []
    def add(self, x):
        self.items.append(x)

a = Bag()
b = Bag()
a.add(1)
print(b.items)`,
      opts: ['[]', '[1]', 'An error', 'None'], ans: 1,
      why: R`<code>items = []</code> written in the class body is a CLASS attribute: one list shared by every instance. The mutable-default trap in a new costume. Create per-object state in <code>__init__</code> with <code>self.items = []</code>.`,
    }),
    B.ex({
      id: 'cls-rect', title: 'Rectangle',
      prompt: R`Write class <code>Rectangle</code> with <code>__init__(self, width, height)</code> and methods <code>area()</code>, <code>perimeter()</code>, <code>is_square()</code>.`,
      starter: R`class Rectangle:
    pass
`,
      tests: [
        ['Rectangle(3, 4).area() == 12', 'area'], ['Rectangle(3, 4).perimeter() == 14', 'perimeter'],
        ['Rectangle(5, 5).is_square() is True', 'square'], ['Rectangle(5, 6).is_square() is False', 'not square'],
        ['Rectangle(2, 3).width == 2', 'width attribute'],
      ],
      hints: [R`Store <code>self.width</code> and <code>self.height</code> in <code>__init__</code>; every method takes <code>self</code> first.`],
      sol: R`class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)

    def is_square(self):
        return self.width == self.height`,
    }),
    B.ex({
      id: 'cls-account', title: 'Account with rules',
      prompt: R`Write class <code>Account</code>: <code>Account(balance=0)</code>, attribute <code>balance</code>, <code>deposit(amount)</code> (ValueError if amount ≤ 0), <code>withdraw(amount)</code> (ValueError if amount ≤ 0 or greater than the balance). The balance must never go negative.`,
      starter: R`class Account:
    pass
`,
      tests: [
        ['(lambda a: (a.deposit(30), a.balance)[1])(Account(10)) == 40', 'deposit adds'],
        ['(lambda a: (a.withdraw(4), a.balance)[1])(Account(10)) == 6', 'withdraw subtracts'],
        ['raises(lambda: Account(10).withdraw(20)) == "ValueError"', 'overdraw refused'],
        ['raises(lambda: Account(10).deposit(-5)) == "ValueError"', 'negative deposit refused'],
        ['(lambda a: (raises(a.withdraw, 99), a.balance)[1])(Account(10)) == 10', 'failed withdrawal changes nothing'],
        ['Account().balance == 0', 'default balance'],
      ],
      hints: [R`Validate BEFORE changing <code>self.balance</code>; that is what keeps the invariant true.`],
      sol: R`class Account:
    def __init__(self, balance=0):
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount

    def withdraw(self, amount):
        if amount <= 0 or amount > self.balance:
            raise ValueError("invalid withdrawal")
        self.balance -= amount`,
    }),
    B.ex({
      id: 'cls-stack', title: 'Stack',
      prompt: R`Write class <code>Stack</code> with <code>push(x)</code>, <code>pop()</code> (removes and returns the most recently pushed; <code>IndexError</code> if empty), <code>peek()</code> (look without removing), <code>is_empty()</code>, and <code>__len__</code> so that <code>len(s)</code> works. A stack is last-in, first-out.`,
      starter: R`class Stack:
    pass
`,
      tests: [
        ['(lambda s: (s.push(1), s.push(2), s.pop())[2])(Stack()) == 2', 'LIFO'], ['(lambda s: (s.push(5), s.peek(), len(s))[2])(Stack()) == 1', 'peek does not remove'],
        ['Stack().is_empty() is True', 'new stack is empty'], ['raises(Stack().pop) == "IndexError"', 'pop on empty'],
        ['(lambda s: (s.push(1), s.push(2), s.pop(), s.pop(), s.is_empty())[4])(Stack()) is True', 'empty again'],
        ['(lambda a, b: (a.push(1), len(b))[1])(Stack(), Stack()) == 0', 'instances do not share data'],
      ],
      hints: [R`Keep a list in <code>self.items</code>, created in <code>__init__</code> (not in the class body!).`, R`A list's <code>append</code> and <code>pop</code> already work at the end.`],
      sol: R`class Stack:
    def __init__(self):
        self.items = []

    def push(self, x):
        self.items.append(x)

    def pop(self):
        return self.items.pop()

    def peek(self):
        return self.items[-1]

    def is_empty(self):
        return not self.items

    def __len__(self):
        return len(self.items)`,
    }),
    B.ex({
      id: 'cls-point', title: 'Point: repr and equality',
      prompt: R`Write class <code>Point(x, y)</code> so that <code>repr(Point(1, 2))</code> is <code>"Point(1, 2)"</code> (<code>__repr__</code>) and two points with the same coordinates are equal (<code>__eq__</code>). Without <code>__eq__</code> Python compares object identity, not content.`,
      starter: R`class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y
`,
      tests: [
        ['repr(Point(1, 2)) == "Point(1, 2)"', 'repr'], ['Point(1, 2) == Point(1, 2)', 'equal by content'], ['Point(1, 2) != Point(2, 1)', 'different'],
        ['Point(0, 0) != 5', 'comparing with a non-Point does not crash'],
      ],
      hints: [R`<code>__eq__(self, other)</code>: check <code>isinstance(other, Point)</code> first, then compare coordinates.`],
      sol: R`class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

    def __eq__(self, other):
        return isinstance(other, Point) and (self.x, self.y) == (other.x, other.y)`,
    }),
    B.recall('cls-r1', R`What is <code>self</code>, really?`, R`The object the method was called on, passed in as the first argument: <code>obj.method(a)</code> is <code>Class.method(obj, a)</code>. It's explicit so a method is just a normal function.`),
    B.recall('cls-r2', R`Why enforce rules inside methods (e.g. <code>withdraw</code>) instead of in the code that uses the object?`, R`Then the rule lives in one place and every caller gets it for free; the object's invariants (balance never negative) can't be broken by forgetful callers.`),
  ],
});

LESSONS.push({
  id: 'cost', unit: 6, title: 'The cost of code',
  q: 'How do you know one program is better than another WITHOUT waiting for it to finish?',
  blocks: [
    B.p(R`Running time depends on the machine, but the <b>number of steps as the input grows</b> does not. Count the steps for input size <code>n</code> and look at the <i>shape</i> of the growth. Constant factors fade; shapes dominate: for big enough n, a linear algorithm beats a quadratic one on any computer.`),
    B.demo(R`def linear(items, target):
    steps = 0
    for i, x in enumerate(items):
        steps += 1
        if x == target:
            return steps
    return steps

def binary(items, target):
    lo, hi, steps = 0, len(items) - 1, 0
    while lo <= hi:
        steps += 1
        mid = (lo + hi) // 2
        if items[mid] == target:
            return steps
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return steps

for n in (1000, 100000, 1000000):
    data = list(range(n))
    print(n, "items | linear:", linear(data, n - 1), "steps | binary:", binary(data, n - 1), "steps")`, { title: 'Search: counting steps' }),
    B.why(R`<b>Why does binary search need ~20 steps for a million items?</b> Each comparison throws away half of what's left. How many times can you halve 1,000,000 before reaching 1? About 20 (2²⁰ ≈ 10⁶). That's <b>logarithmic</b> growth: doubling the input adds ONE step. It requires sorted data: the whole trick is that one comparison tells you which half to discard. Contrast with lesson 9: a dict gets to "one step" by a different trick (hashing).`),
    B.pred({
      id: 'cost-p1', q: 'Roughly how many comparisons does binary search need to find an item in a sorted list of 1,000,000?',
      opts: ['20', '1,000', '500,000', '1,000,000'], ans: 0, run: false,
      why: R`log₂(1,000,000) ≈ 20. Linear search averages 500,000 and worst-cases 1,000,000. The gap widens as data grows: that's the point of studying growth rates.`,
    }),
    B.demo(R`def has_dup_slow(items):
    steps = 0
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            steps += 1
            if items[i] == items[j]:
                return steps
    return steps

for n in (100, 200, 400, 800):
    print(n, has_dup_slow(list(range(n))))`, { title: 'Nested loops: watch the numbers' }),
    B.pred({
      id: 'cost-p2', q: 'From the demo: when n doubles, the steps of the nested-loop check go up by about...',
      opts: ['×2', '×4', '×8', 'stay the same'], ans: 1, run: false,
      why: R`n(n−1)/2 ≈ n²/2. Double n and n² quadruples. This is <b>quadratic</b> growth. A set-based version (lesson 10) does one pass: <b>linear</b>. At n = 1,000,000 that is the difference between a second and many days.`,
    }),
    B.note(R`<b>Big-O</b> is the shorthand: O(1) constant · O(log n) logarithmic · O(n) linear · O(n log n) good sorting · O(n²) nested loops · O(2ⁿ) the naive Fibonacci of lesson 14. You don't need precision: you need to recognise the shape of a loop (or two nested, or a halving) and know what it costs.`),
    B.ex({
      id: 'cost-linear', title: 'linear_search',
      prompt: R`Write <code>linear_search(items, target)</code> returning the index of the first match, or <code>-1</code>. Don't use <code>.index()</code>.`,
      starter: R`def linear_search(items, target):
    pass
`,
      tests: [
        ['linear_search([4, 7, 9], 7) == 1', 'found'], ['linear_search([4, 7, 9], 5) == -1', 'missing'], ['linear_search([], 1) == -1', 'empty'],
        ['linear_search([2, 2, 2], 2) == 0', 'first match'], ['".index(" not in src', 'no .index()'],
      ],
      hints: [R`<code>for i, x in enumerate(items)</code> then return <code>i</code> on a match; return -1 AFTER the loop.`],
      sol: R`def linear_search(items, target):
    for i, x in enumerate(items):
        if x == target:
            return i
    return -1`,
    }),
    B.ex({
      id: 'cost-binary', title: 'binary_search',
      prompt: R`Write <code>binary_search(items, target)</code> for a SORTED list: index or <code>-1</code>. Keep a window <code>lo..hi</code>; look at the middle; discard the half that cannot contain the target. No <code>.index()</code>, no <code>in</code>.`,
      starter: R`def binary_search(items, target):
    pass
`,
      tests: [
        ['binary_search(list(range(0, 2000, 2)), 1234) == 617', 'big list, found'], ['binary_search([1, 3, 5], 4) == -1', 'missing in the middle'],
        ['binary_search([], 1) == -1', 'empty'], ['binary_search([7], 7) == 0', 'single'], ['binary_search([1, 3, 5, 7], 7) == 3 and binary_search([1, 3, 5, 7], 1) == 0', 'both ends'],
        ['".index(" not in src', 'no .index()'],
      ],
      hints: [R`<code>lo = 0</code>, <code>hi = len(items) - 1</code>. Loop while <code>lo &lt;= hi</code>.`, R`If the middle is too small, the answer is to the right: <code>lo = mid + 1</code>. Otherwise <code>hi = mid - 1</code>. What is the variant that guarantees termination?`],
      sol: R`def binary_search(items, target):
    lo, hi = 0, len(items) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    }),
    B.ex({
      id: 'cost-bubble', title: 'bubble_sort',
      prompt: R`Write <code>bubble_sort(items)</code> returning a NEW sorted list (leave the input alone) by repeatedly swapping adjacent out-of-order pairs. Don't call <code>sorted</code> or <code>.sort</code>. Then ask: how many comparisons does it make for n items?`,
      starter: R`def bubble_sort(items):
    pass
`,
      tests: [
        ['bubble_sort([5, 2, 9, 1, 5, 6]) == [1, 2, 5, 5, 6, 9]', 'mixed'], ['bubble_sort([]) == []', 'empty'], ['bubble_sort([1]) == [1]', 'single'],
        ['(lambda a: (bubble_sort(a), a)[1])([3, 1, 2]) == [3, 1, 2]', 'input unchanged'], ['bubble_sort([3, 2, 1]) == [1, 2, 3]', 'reversed'],
        ['"sorted(" not in src and ".sort(" not in src', 'no built-in sorting'],
      ],
      hints: [R`Copy first (<code>items[:]</code>). Then two nested loops: after pass k, the k largest items are in their final place at the end.`, R`Swap with <code>a[j], a[j+1] = a[j+1], a[j]</code> when <code>a[j] &gt; a[j+1]</code>.`],
      sol: R`def bubble_sort(items):
    a = items[:]
    n = len(a)
    for i in range(n):
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
    return a`,
    }),
    B.ex({
      id: 'cost-pair', title: 'has_pair, in one pass',
      prompt: R`Write <code>has_pair(nums, target)</code>: True if two DIFFERENT positions sum to target. Do it in one pass using a set of values seen so far (linear), not nested loops (quadratic).`,
      starter: R`def has_pair(nums, target):
    pass
`,
      tests: [
        ['has_pair([1, 5, 3], 8) is True', '5 + 3'], ['has_pair([4], 8) is False', 'cannot reuse one element'], ['has_pair([4, 4], 8) is True', 'two equal elements'],
        ['has_pair([], 0) is False', 'empty'], ['has_pair([1, 2, 3], 100) is False', 'impossible'], ['src.count("for ") <= 1', 'single loop'],
      ],
      hints: [R`For each x, the partner you need is <code>target - x</code>. Is it in <code>seen</code>? Add x to <code>seen</code> AFTER checking.`],
      sol: R`def has_pair(nums, target):
    seen = set()
    for x in nums:
        if target - x in seen:
            return True
        seen.add(x)
    return False`,
    }),
    B.recall('cost-r1', R`Why does doubling the input add only one step to binary search?`, R`Each step discards half of the remaining candidates, so the number of steps is how many times you can halve n: log₂(n). Twice as much data needs just one more halving.`),
    B.recall('cost-r2', R`Why does a nested loop over the same data get slow so fast?`, R`The inner loop runs fully for every outer pass: n × n = n² steps. Doubling n quadruples the work, so big inputs become impractical.`),
  ],
});

LESSONS.push({
  id: 'capstone', unit: 6, title: 'Capstone: word forensics',
  q: 'Can you combine everything: text, loops, dicts, functions, sorting, formatting, to analyse real text?',
  blocks: [
    B.p(R`You will build four small, composable functions that together analyse any text: <b>tokenise</b> it, <b>rank</b> its words, measure its <b>vocabulary richness</b>, and produce a <b>report</b>. Each piece is testable alone, which is the point of functions. No new syntax. The only new tool is the regular expression module <code>re</code>, offered as a hint.`),
    B.note(R`<b>Regular expressions</b> describe text patterns. <code>re.findall(r"[a-z']+", text)</code> returns every run made only of lowercase letters and apostrophes. <code>r"..."</code> is a <i>raw string</i>: backslashes stay as typed (handy for patterns).`),
    B.pred({
      id: 'cap-p1', q: 'What does this return?',
      code: R`import re
print(re.findall(r"[a-z']+", "don't-stop"))`,
      opts: [R`["don't-stop"]`, R`["don't", 'stop']`, R`['don', 't', 'stop']`, R`["don't stop"]`], ans: 1,
      why: R`The apostrophe is inside the character class, so <code>don't</code> stays one word; the hyphen is not, so it acts as a separator. Even "what is a word?" is a <b>design decision</b> that you encode in the pattern: hyphenated words, numbers and apostrophes all need a ruling. Make such decisions in ONE place (the tokenizer) so the rest of the program never has to think about them.`,
    }),
    B.why(R`<b>Why decompose?</b> Each function here has one job and a one-sentence contract, so you can test it alone, replace it (a smarter tokenizer later) without touching the others, and reuse it (<code>top_words</code> works on any list of strings). When something is wrong, the split tells you where to look. This is the same abstraction idea as lesson 12, now applied to a whole program: small pieces with clear boundaries compose into big things you can still reason about.`),
    B.ex({
      id: 'cap-tok', title: '1 · tokenize',
      prompt: R`Write <code>tokenize(text)</code> returning lowercase words (runs of letters and apostrophes) in order, ignoring digits and punctuation. <code>"Don't stop, believe!"</code> → <code>["don't", "stop", "believe"]</code>.`,
      starter: R`import re

def tokenize(text):
    pass
`,
      tests: [
        ['tokenize("Don\'t stop, believe!") == ["don\'t", "stop", "believe"]', 'apostrophes kept, punctuation dropped'],
        ['tokenize("It\'s 5 o\'clock; a-b") == ["it\'s", "o\'clock", "a", "b"]', 'digits and hyphens split'], ['tokenize("") == []', 'empty'],
        ['tokenize("... !!!") == []', 'only punctuation'], ['tokenize("HeLLo") == ["hello"]', 'case folded'],
      ],
      hints: [R`Lowercase first, then <code>re.findall(r"[a-z']+", ...)</code>.`],
      sol: R`import re

def tokenize(text):
    return re.findall(r"[a-z']+", text.lower())`,
    }),
    B.ex({
      id: 'cap-top', title: '2 · top_words',
      prompt: R`Write <code>top_words(words, n)</code>: the n most frequent words as <code>(word, count)</code> pairs, most frequent first, ties alphabetical (same idea as lesson 16).`,
      starter: R`def top_words(words, n):
    pass
`,
      tests: [
        ['top_words(["a","b","a","c","b","a"], 2) == [("a", 3), ("b", 2)]', 'basic'], ['top_words(["b","a"], 5) == [("a", 1), ("b", 1)]', 'n larger than distinct words'],
        ['top_words([], 3) == []', 'empty'],
      ],
      hints: [R`Count with a dict, then <code>sorted(items, key=lambda kv: (-kv[1], kv[0]))[:n]</code>.`],
      sol: R`def top_words(words, n):
    counts = {}
    for w in words:
        counts[w] = counts.get(w, 0) + 1
    ranked = sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))
    return ranked[:n]`,
    }),
    B.ex({
      id: 'cap-div', title: '3 · lexical_diversity',
      prompt: R`Write <code>lexical_diversity(words)</code>: distinct words ÷ total words, rounded to 3 decimals. An empty list gives <code>0.0</code> (no division by zero!).`,
      starter: R`def lexical_diversity(words):
    pass
`,
      tests: [
        ['lexical_diversity(["a","b","a","c"]) == 0.75', '3 of 4'], ['lexical_diversity([]) == 0.0', 'empty'], ['lexical_diversity(["x"]) == 1.0', 'single'],
        ['lexical_diversity(["a","a","a"]) == 0.333', 'rounded'],
      ],
      hints: [R`<code>len(set(words)) / len(words)</code>, guarded for the empty case, then <code>round(..., 3)</code>.`],
      sol: R`def lexical_diversity(words):
    if not words:
        return 0.0
    return round(len(set(words)) / len(words), 3)`,
    }),
    B.ex({
      id: 'cap-report', title: '4 · report',
      prompt: R`The helpers from 1-2 are provided. Write <code>report(text)</code> returning ONE string of three lines (joined by newlines, no trailing newline):<br><code>words: &lt;total&gt;</code><br><code>unique: &lt;distinct&gt;</code><br><code>top: w1(c1), w2(c2), w3(c3)</code> (the top 3).<br>Example: <code>report("the cat and the hat")</code> → <code>words: 5\nunique: 4\ntop: the(2), and(1), cat(1)</code>.`,
      starter: R`import re

def tokenize(text):
    return re.findall(r"[a-z']+", text.lower())

def top_words(words, n):
    counts = {}
    for w in words:
        counts[w] = counts.get(w, 0) + 1
    return sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))[:n]

def report(text):
    pass
`,
      tests: [
        ['report("the cat and the hat") == "words: 5\\nunique: 4\\ntop: the(2), and(1), cat(1)"', 'example'],
        ['report("a a a b") == "words: 4\\nunique: 2\\ntop: a(3), b(1)"', 'fewer than 3 distinct words'],
        ['report("") == "words: 0\\nunique: 0\\ntop: "', 'empty text'],
      ],
      hints: [R`Build a list of three strings and <code>"\n".join(...)</code> them.`, R`For the top line: <code>", ".join(f"{w}({c})" for w, c in top_words(words, 3))</code>.`],
      sol: R`import re

def tokenize(text):
    return re.findall(r"[a-z']+", text.lower())

def top_words(words, n):
    counts = {}
    for w in words:
        counts[w] = counts.get(w, 0) + 1
    return sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))[:n]

def report(text):
    words = tokenize(text)
    top = ", ".join(f"{w}({c})" for w, c in top_words(words, 3))
    return "\n".join([f"words: {len(words)}", f"unique: {len(set(words))}", f"top: {top}"])`,
    }),
    B.h('Where next'),
    B.p(R`You now hold the core mental models: values and types, names as labels, mutation vs rebinding, aliasing, hashing, call frames, recursion, exceptions, objects, growth rates. Everything else in Python is built from these. To keep going, use the open-source projects that inspired this course: <b>TheAlgorithms/Python</b> (read real, tested algorithm implementations), <b>trekhleb/learn-python</b> (an assertion-driven playground), <b>gto76/python-cheatsheet</b> (dense reference), <b>Asabeneh/30-Days-Of-Python</b> (a different pacing of the same ground), and <b>vinta/awesome-python</b> (which library for which job). The Reference page here has a compact version of the last two.`),
    B.recall('cap-r1', R`Why split the report into <code>tokenize</code>, <code>top_words</code> and <code>report</code> rather than one big function?`, R`Each piece has a clear contract, is testable alone, and is reusable (top_words works on any list). Abstraction lets you reason about one small thing at a time.`),
  ],
});
