/* UNIT 3: COLLECTIONS */
LESSONS.push({
  id: 'lists', unit: 3, title: 'Lists & aliasing',
  q: 'What happens when two names point at the SAME list?',
  blocks: [
    B.p(R`A <code>list</code> is an ordered, <b>mutable</b> sequence: <code>[3, 1, 2]</code>. Indexing and slicing work like strings, but unlike strings you can change a list in place: <code>append</code>, <code>pop</code>, <code>insert</code>, item assignment <code>a[0] = 9</code>.`),
    B.demo(R`a = [1, 2, 3]
b = a
b.append(4)
print(a)
c = a[:]
c.append(5)
print(a, c)`, { note: 'TRACE this one. Look at the #numbers next to the lists: same # = the same object.' }),
    B.pred({
      id: 'list-p1', q: 'What does the last line print?',
      code: R`a = [1, 2, 3]
b = a
b.append(4)
print(a)`,
      opts: ['[1, 2, 3]', '[1, 2, 3, 4]', '[4]', 'An error'], ans: 1,
      why: R`<code>b = a</code> attaches a second label to the SAME list (lesson 2's picture). <code>b.append(4)</code> changes that one list in place, so it is visible through every label. This is called <b>aliasing</b>.`,
    }),
    B.pred({
      id: 'list-p2', q: 'What does the last line print?',
      code: R`a = [1, 2, 3]
b = a
b = b + [4]
print(a)`,
      opts: ['[1, 2, 3]', '[1, 2, 3, 4]', '[4]', 'An error'], ans: 0,
      why: R`<code>b + [4]</code> builds a NEW list, and <code>b = ...</code> re-points the label b at it. <code>a</code> still refers to the original. Compare with the previous predict: <b>mutating</b> an object (<code>append</code>) versus <b>rebinding</b> a name (<code>=</code>) are different actions with different effects.`,
    }),
    B.pred({
      id: 'list-p3', q: 'What does this print?',
      code: R`x = [3, 1, 2]
y = x.sort()
print(y)`,
      opts: ['[1, 2, 3]', '[3, 1, 2]', 'None', 'An error'], ans: 2,
      why: R`Python convention: methods that <b>mutate in place return None</b>, to stop you from mistaking them for a copy-producing function. <code>x.sort()</code> sorts x itself. <code>sorted(x)</code> returns a new sorted list and leaves x alone.`,
    }),
    B.pred({
      id: 'list-p4', q: 'What does this print?',
      code: R`grid = [[0] * 2] * 2
grid[0][0] = 1
print(grid)`,
      opts: ['[[1, 0], [0, 0]]', '[[1, 0], [1, 0]]', '[[1, 1], [0, 0]]', 'An error'], ans: 1,
      why: R`<code>[row] * 2</code> does not make two rows; it puts the SAME row object in two slots. Changing one changes "both". To get independent rows build them separately: <code>[[0] * 2 for _ in range(2)]</code>. TRACE it and look at the # numbers.`,
    }),
    B.why(R`<b>Why does Python allow this hazard?</b> Lists can be huge. If <code>b = a</code> copied a million items, every assignment and every function call would be slow. Sharing is cheap; copying is explicit (<code>a.copy()</code>, <code>a[:]</code>, <code>list(a)</code>). Mutability is a power tool: in-place changes avoid rebuilding a million items just to append one. The cost is that YOU must track who else holds a label to the object.`),
    B.ex({
      id: 'list-rev', title: 'Reverse a line',
      prompt: R`Read one line of space-separated integers. Print them in reverse order, space-separated. <code>1 2 3</code> → <code>3 2 1</code>.`,
      starter: R`nums = input().split()
`,
      tests: [
        ['outs("1 2 3") == "3 2 1"', '1 2 3'], ['outs("5") == "5"', 'single'], ['outs("9 8 8 1") == "1 8 8 9"', 'repeats'],
      ],
      hints: [R`A slice with step -1 walks backwards: <code>seq[::-1]</code>.`, R`<code>" ".join(...)</code> glues a list of strings.`],
      sol: R`nums = input().split()
print(" ".join(nums[::-1]))`,
    }),
    B.ex({
      id: 'list-uniq', title: 'Unique, in order',
      prompt: R`Read a line of words. Print the distinct words, keeping the order of FIRST appearance. <code>b a b c a</code> → <code>b a c</code>.`,
      starter: R`words = input().split()
`,
      tests: [
        ['outs("b a b c a") == "b a c"', 'example'], ['outs("x") == "x"', 'single'], ['outs("a a a") == "a"', 'all same'],
        ['outs("c b a") == "c b a"', 'already unique'],
      ],
      hints: [R`Build a result list. Append a word only if it is not already in it.`],
      sol: R`words = input().split()
seen = []
for w in words:
    if w not in seen:
        seen.append(w)
print(" ".join(seen))`,
    }),
    B.ex({
      id: 'list-backup', fix: true, title: 'Fix: the backup that is not',
      prompt: R`We want <code>backup</code> to keep the ORIGINAL order while <code>scores</code> gets sorted. It prints the sorted list. Fix it. (Trace it and look at the # ids.)`,
      starter: R`scores = [88, 92, 75, 64]
backup = scores
scores.sort()
print(backup)
`,
      tests: [
        ['out.strip() == "[88, 92, 75, 64]"', 'backup keeps original order'],
        ['scores == [64, 75, 88, 92]', 'scores is sorted'],
        ['backup is not scores', 'backup is a different object'],
      ],
      hints: [R`<code>backup = scores</code> adds a label; it does not copy.`, R`<code>scores.copy()</code> or <code>scores[:]</code> makes a new list.`],
      sol: R`scores = [88, 92, 75, 64]
backup = scores.copy()
scores.sort()
print(backup)`,
    }),
    B.ex({
      id: 'list-rot', title: 'Rotate left',
      prompt: R`Line 1: space-separated integers. Line 2: k. Print the list rotated left by k positions (k may be larger than the length). <code>1 2 3 4 5</code> and k=2 → <code>3 4 5 1 2</code>.`,
      starter: R`nums = input().split()
k = int(input())
`,
      tests: [
        ['outs("1 2 3 4 5","2") == "3 4 5 1 2"', 'k=2'], ['outs("1 2 3 4 5","7") == "3 4 5 1 2"', 'k=7 wraps (7 % 5 = 2)'],
        ['outs("1 2 3","0") == "1 2 3"', 'k=0'], ['outs("1 2 3","3") == "1 2 3"', 'k = length'],
      ],
      hints: [R`Reduce k with <code>% len(nums)</code> first.`, R`Two slices: from k to the end, then from the start to k.`],
      sol: R`nums = input().split()
k = int(input()) % len(nums)
print(" ".join(nums[k:] + nums[:k]))`,
    }),
    B.recall('list-r1', R`Explain the difference between <code>b = a</code> and <code>b = a.copy()</code>.`, R`<code>b = a</code> adds a second label to the same list; mutations through either are visible via both. <code>copy()</code> makes a new list object (shallow), so they evolve independently.`),
    B.recall('list-r2', R`Why does <code>x.sort()</code> return None?`, R`By convention in-place mutators return None so you don't confuse "changed x" with "gave me a new list". Use <code>sorted(x)</code> for a new list.`),
  ],
});

LESSONS.push({
  id: 'dicts', unit: 3, title: 'Dictionaries',
  q: 'How can a computer find one item among millions without looking at them all?',
  blocks: [
    B.p(R`A <code>dict</code> maps <b>keys</b> to <b>values</b>: <code>{"ada": 36, "alan": 41}</code>. You ask by key, not by position: <code>ages["ada"]</code>. Missing keys raise <code>KeyError</code>; <code>d.get(key, default)</code> answers with a default instead.`),
    B.why(R`<b>How is lookup fast?</b> Python computes a number from the key (its <b>hash</b>) and uses that number to jump straight to a slot, like finding a book by its shelf code instead of reading every spine. The cost does not grow with the number of items (on average). <b>Why must keys be hashable?</b> If a key could change after insertion, its hash would change and the entry would be lost in the wrong slot. So keys must be immutable: <code>str</code>, <code>int</code>, <code>tuple</code> of those. Not <code>list</code>.`),
    B.demo(R`import time
big = list(range(300000))
d = dict.fromkeys(big)
t = time.perf_counter(); 299999 in big; slow = time.perf_counter() - t
t = time.perf_counter(); 299999 in d;   fast = time.perf_counter() - t
print("list scan is about", round(slow / max(fast, 1e-9)), "times slower than the dict lookup")`, { note: 'The exact number differs per machine; the gap is always huge.' }),
    B.pred({
      id: 'dict-p1', q: 'What does this print?',
      code: R`counts = {}
for ch in "banana":
    counts[ch] = counts.get(ch, 0) + 1
print(counts)`,
      opts: [R`{'a': 3, 'b': 1, 'n': 2}`, R`{'b': 1, 'a': 3, 'n': 2}`, R`{'b': 1, 'a': 1, 'n': 1}`, 'KeyError'], ans: 1,
      why: R`The counting pattern: <code>d.get(k, 0) + 1</code> reads "current count, or 0 if never seen". Also note the ORDER: dicts remember <b>insertion order</b> (guaranteed since Python 3.7): b was seen first, then a, then n. It is not sorted.`,
    }),
    B.pred({
      id: 'dict-p2', q: 'What happens?',
      code: R`d = {"a": 1}
print(d["b"])`,
      opts: ['None', '0', 'KeyError', 'prints nothing'], ans: 2,
      why: R`Python refuses to invent an answer. Silently returning None would let a typo spread through the program. Ask for a default explicitly: <code>d.get("b")</code> or <code>d.get("b", 0)</code>. Test membership with <code>"b" in d</code>.`,
    }),
    B.pred({
      id: 'dict-p3', q: 'What happens?',
      code: R`d = {[1, 2]: "x"}`,
      opts: ['works', 'TypeError: unhashable type', 'KeyError', 'IndexError'], ans: 1,
      why: R`A list is mutable, so it has no stable hash and cannot be a key. A tuple <code>(1, 2)</code> can. This is the hashing rule from the "why" box in action.`,
    }),
    B.demo(R`ages = {"ada": 36, "alan": 41}
ages["grace"] = 85
for name, age in ages.items():
    print(name, "is", age)
print("alan" in ages, "bob" in ages)
del ages["ada"]
print(len(ages))`, { title: 'Everyday operations' }),
    B.ex({
      id: 'dict-wc', title: 'Word count',
      prompt: R`Read a line of words. Print each distinct word and its count as <code>word count</code>, one per line, sorted alphabetically by word. <code>the cat the dog</code> → <code>cat 1</code>, <code>dog 1</code>, <code>the 2</code>.`,
      starter: R`words = input().split()
`,
      tests: [
        ['lines("the cat the dog") == ["cat 1","dog 1","the 2"]', 'example'], ['lines("a") == ["a 1"]', 'single'],
        ['lines("b a b a b") == ["a 2","b 3"]', 'sorted by word'],
      ],
      hints: [R`Use the counting pattern from the demo.`, R`<code>sorted(counts)</code> gives the keys in order; or <code>sorted(counts.items())</code>.`],
      sol: R`words = input().split()
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
for w in sorted(counts):
    print(w, counts[w])`,
    }),
    B.ex({
      id: 'dict-anagram', title: 'Anagram test',
      prompt: R`Read two words (one per line). Print <code>yes</code> if one is a rearrangement of the other, else <code>no</code>. Solve it by <b>counting letters</b>: two words are anagrams exactly when every letter has the same count.`,
      starter: R`a = input()
b = input()
`,
      tests: [
        ['outs("listen","silent") == "yes"', 'listen/silent'], ['outs("hello","world") == "no"', 'hello/world'],
        ['outs("aab","abb") == "no"', 'same letters, different counts'], ['outs("abc","ab") == "no"', 'different lengths'],
        ['outs("","") == "yes"', 'both empty'],
      ],
      hints: [R`Write a helper idea: build a count dict for each word, then compare the two dicts with <code>==</code> (dicts compare by content).`],
      sol: R`a = input()
b = input()
def count(s):
    d = {}
    for ch in s:
        d[ch] = d.get(ch, 0) + 1
    return d
print("yes" if count(a) == count(b) else "no")`,
    }),
    B.ex({
      id: 'dict-unique', title: 'First unique character',
      prompt: R`Read a string. Print the first character that appears exactly once, or <code>none</code>. <code>swiss</code> → <code>w</code>. <code>aabb</code> → <code>none</code>.`,
      starter: R`s = input()
`,
      tests: [
        ['outs("swiss") == "w"', 'swiss'], ['outs("aabb") == "none"', 'aabb'], ['outs("abcab") == "c"', 'abcab'], ['outs("z") == "z"', 'single'],
      ],
      hints: [R`Two passes: count everything first, then scan in original order for the first count of 1.`],
      sol: R`s = input()
counts = {}
for ch in s:
    counts[ch] = counts.get(ch, 0) + 1
answer = "none"
for ch in s:
    if counts[ch] == 1:
        answer = ch
        break
print(answer)`,
    }),
    B.ex({
      id: 'dict-twosum', title: 'Two-sum in one pass',
      prompt: R`Line 1: integers. Line 2: target. Scan left to right; at each position j, if a value that completes the target was ALREADY seen at index i, print <code>i j</code> and stop. Remember each value's index in a dict as you go. <code>2 7 11 15</code>, target 9 → <code>0 1</code>.`,
      starter: R`nums = [int(x) for x in input().split()]
target = int(input())
`,
      tests: [
        ['outs("2 7 11 15","9") == "0 1"', 'example'], ['outs("3 2 4","6") == "1 2"', '3 2 4'],
        ['outs("3 3","6") == "0 1"', 'duplicates'], ['outs("1 2 3 4","5") == "1 2"', 'earliest completing j'],
      ],
      hints: [R`At index j, the partner you need is <code>target - nums[j]</code>. Is it a key in <code>seen</code>?`, R`Add <code>nums[j]</code> to the dict AFTER checking, so an element does not pair with itself.`],
      sol: R`nums = [int(x) for x in input().split()]
target = int(input())
seen = {}
for j, x in enumerate(nums):
    need = target - x
    if need in seen:
        print(seen[need], j)
        break
    seen[x] = j`,
    }),
    B.recall('dict-r1', R`Why is a dict lookup fast, and why can't a list be a key?`, R`Keys are hashed to a number that locates the slot directly, so lookup time doesn't grow with size. Keys must be immutable so their hash never changes after insertion; a mutable list could change and become unfindable.`),
    B.recall('dict-r2', R`Explain <code>counts[ch] = counts.get(ch, 0) + 1</code> in words.`, R`Read the current count for ch, using 0 if ch has never been seen; add one; store it back under ch.`),
  ],
});

LESSONS.push({
  id: 'sets', unit: 3, title: 'Tuples & sets',
  q: 'You have four containers. How do you choose?',
  blocks: [
    B.p(R`<b>Tuple</b> <code>(1, 2)</code>: an immutable, ordered group: "one thing with parts" (a point, an RGB colour, a return value). <b>Set</b> <code>{1, 2, 3}</code>: unordered and <b>unique</b>, with very fast membership tests and maths-style operations.`),
    B.note(R`<b>Choosing:</b> need order or duplicates? → list. Need to look things up by a key? → dict. Need "is it in there?" or remove duplicates? → set. Fixed-shape record, or a dict key? → tuple.`),
    B.pred({
      id: 'set-p1', q: 'What does this print?',
      code: R`print(len({1, 2, 2, 3, 3, 3}))`,
      opts: ['6', '3', '1', 'An error'], ans: 1,
      why: R`A set keeps one copy of each distinct value. <code>list(set(items))</code> deduplicates, but loses the original order.`,
    }),
    B.pred({
      id: 'set-p2', q: 'What does this print?',
      code: R`a = {1, 2, 3}
b = {2, 3, 4}
print(a & b, a | b, a - b, a ^ b)`,
      opts: ['{2, 3} {1, 2, 3, 4} {1} {1, 4}', '{2, 3} {1, 4} {1} {1, 2, 3, 4}', '{1} {2, 3} {1, 4} {4}', 'An error'], ans: 0,
      why: R`<code>&amp;</code> intersection (in both), <code>|</code> union (in either), <code>-</code> difference (in a, not b), <code>^</code> symmetric difference (in exactly one).`,
    }),
    B.pred({
      id: 'set-p3', q: 'What does this print?',
      code: R`t = ([1, 2], 3)
t[0].append(99)
print(t)`,
      opts: ['([1, 2], 3)', '([1, 2, 99], 3)', 'TypeError', '([99], 3)'], ans: 1,
      why: R`A tuple is immutable in WHAT it refers to (which objects sit in its slots), not in what those objects are. The list inside is still mutable. Immutable container ≠ deeply immutable. (This is also why a tuple containing a list cannot be a dict key.)`,
    }),
    B.demo(R`point = (3, 4)
x, y = point            # unpacking
first, *rest = [10, 20, 30, 40]
print(x, y, first, rest)
def min_max(items):
    return min(items), max(items)   # a tuple
lo, hi = min_max([5, 2, 9])
print(lo, hi)`, { title: 'Unpacking and multiple return values' }),
    B.why(R`A set is a dict with only keys, so it uses the same hashing: membership tests are fast and elements must be hashable. A tuple exists precisely so "a group of values" can be hashable and safely shared. Choosing the right container is choosing which operations are cheap and which mistakes are impossible.`),
    B.ex({
      id: 'set-common', title: 'Common elements',
      prompt: R`Two lines of integers. Print the sorted integers present in BOTH, space-separated, or <code>none</code> if nothing is shared.`,
      starter: R`a = {int(x) for x in input().split()}
b = {int(x) for x in input().split()}
`,
      tests: [
        ['outs("1 2 3 4","3 4 5") == "3 4"', 'example'], ['outs("1 2","3 4") == "none"', 'disjoint'],
        ['outs("5 5 1","1 1 5") == "1 5"', 'duplicates ignored'],
      ],
      hints: [R`<code>a &amp; b</code>. Sort it before printing. Handle the empty case.`],
      sol: R`a = {int(x) for x in input().split()}
b = {int(x) for x in input().split()}
common = sorted(a & b)
print(" ".join(map(str, common)) if common else "none")`,
    }),
    B.ex({
      id: 'set-dups', title: 'Any duplicates?',
      prompt: R`Read a line of words. Print <code>yes</code> if any word appears more than once, else <code>no</code>. Use a set: if turning the words into a set shrinks it, something repeated.`,
      starter: R`words = input().split()
`,
      tests: [
        ['outs("a b c") == "no"', 'all distinct'], ['outs("a b a") == "yes"', 'repeat'], ['outs("") == "no"', 'empty'], ['outs("x x") == "yes"', 'pair'],
      ],
      hints: [R`Compare <code>len(words)</code> with <code>len(set(words))</code>.`],
      sol: R`words = input().split()
print("yes" if len(words) != len(set(words)) else "no")`,
    }),
    B.ex({
      id: 'set-origin', title: 'Closest to the origin',
      prompt: R`First line n, then n lines <code>x y</code>. Print the point nearest the origin as <code>x y</code> (compare x²+y²; on a tie keep the earlier). Represent each point as a tuple.`,
      starter: R`n = int(input())
`,
      tests: [
        ['outs("3","5 5","1 2","-1 1") == "-1 1"', 'example'], ['outs("1","4 3") == "4 3"', 'single'],
        ['outs("2","1 1","-1 -1") == "1 1"', 'tie keeps first'],
      ],
      hints: [R`Keep <code>best</code> as a tuple and its distance as a number.`, R`Unpack with <code>x, y = map(int, input().split())</code>.`],
      sol: R`n = int(input())
best = None
best_d = None
for _ in range(n):
    x, y = map(int, input().split())
    d = x * x + y * y
    if best is None or d < best_d:
        best, best_d = (x, y), d
print(best[0], best[1])`,
    }),
    B.ex({
      id: 'set-sym', title: 'In exactly one line',
      prompt: R`Two lines of words. Print, sorted and space-separated, the words that appear in exactly ONE of the two lines (or <code>none</code>).`,
      starter: R`a = set(input().split())
b = set(input().split())
`,
      tests: [
        ['outs("a b c","b c d") == "a d"', 'example'], ['outs("x","x") == "none"', 'identical'], ['outs("p q","r") == "p q r"', 'disjoint'],
      ],
      hints: [R`Symmetric difference: <code>a ^ b</code>.`],
      sol: R`a = set(input().split())
b = set(input().split())
r = sorted(a ^ b)
print(" ".join(r) if r else "none")`,
    }),
    B.recall('set-r1', R`When would you choose a set over a list?`, R`When order and duplicates don't matter and you need fast "is x in here?" or de-duplication or set maths (intersection, union, difference).`),
    B.recall('set-r2', R`A tuple holding a list is "immutable": why can you still change it, and what does that imply?`, R`Immutability covers which objects the tuple refers to, not their internal state. The list inside can mutate. Such a tuple is also unhashable, so it can't be a dict key.`),
  ],
});

LESSONS.push({
  id: 'comps', unit: 3, title: 'Comprehensions',
  q: 'Can you DESCRIBE the result you want instead of spelling out the steps?',
  blocks: [
    B.p(R`<code>[expr for x in items if cond]</code> builds a list by describing it. It mirrors the maths notation { x² | x ∈ S, x even }: "x squared, for x in S, where x is even". The same idea builds sets <code>{...}</code>, dicts <code>{k: v ...}</code> and, with parentheses, generators.`),
    B.demo(R`nums = [1, 2, 3, 4, 5, 6]
loop_way = []
for n in nums:
    if n % 2 == 0:
        loop_way.append(n * n)
comp_way = [n * n for n in nums if n % 2 == 0]
print(loop_way == comp_way, comp_way)`, { note: 'Same result, two styles. The comprehension states WHAT, the loop states HOW.' }),
    B.pred({
      id: 'comp-p1', q: 'What does this print?',
      code: R`print([x * x for x in range(5) if x % 2 == 0])`,
      opts: ['[0, 4, 16]', '[0, 1, 4, 9, 16]', '[4, 16]', '[1, 9]'], ans: 0,
      why: R`Order of evaluation: <code>for</code> picks x from 0..4, <code>if</code> filters to 0, 2, 4, and the leading expression squares each: 0, 4, 16.`,
    }),
    B.pred({
      id: 'comp-p2', q: 'What does this print?',
      code: R`print([(i, j) for i in range(2) for j in range(2)])`,
      opts: ['[(0, 0), (1, 1)]', '[(0, 0), (0, 1), (1, 0), (1, 1)]', '[(0, 0), (1, 0), (0, 1), (1, 1)]', '[0, 1, 0, 1]'], ans: 1,
      why: R`Multiple <code>for</code> clauses read in the same order as nested loops: the first is the outer loop, the second the inner. Equivalent to <code>for i...: for j...:</code>.`,
    }),
    B.pred({
      id: 'comp-p3', q: 'What does this print?',
      code: R`print(sum(x for x in range(4)), {c: ord(c) for c in "ab"})`,
      opts: [R`6 {'a': 97, 'b': 98}`, R`10 {'a': 97, 'b': 98}`, R`6 ['a', 'b']`, 'An error'], ans: 0,
      why: R`A generator expression (no brackets) feeds values to <code>sum</code> one at a time without building a list first. The dict comprehension maps each character to its code point.`,
    }),
    B.why(R`<b>When NOT to use one.</b> A comprehension is an expression that builds a value. If you need side effects (printing, mutating), several levels of nesting, or complicated conditions, a plain loop is clearer. Readability is the goal; shorter is not automatically better.`),
    B.ex({
      id: 'comp-odd', title: 'Squares of odds',
      prompt: R`Read a line of integers. Print the squares of the ODD ones as a Python list, using one list comprehension. <code>1 2 3 4 5</code> → <code>[1, 9, 25]</code>.`,
      starter: R`nums = [int(x) for x in input().split()]
`,
      tests: [
        ['outs("1 2 3 4 5") == "[1, 9, 25]"', 'example'], ['outs("2 4") == "[]"', 'no odds'], ['outs("-3") == "[9]"', 'negative odd'],
      ],
      hints: [R`<code>n % 2 == 1</code> is false for negative odds in some languages; in Python <code>n % 2</code> is 1 for every odd number. Why? (Lesson 1.)`],
      sol: R`nums = [int(x) for x in input().split()]
print([n * n for n in nums if n % 2 == 1])`,
    }),
    B.ex({
      id: 'comp-rewrite', title: 'Rewrite the loop',
      prompt: R`Replace the 4-line loop with ONE list comprehension that gives <code>result</code> the same value. Delete the loop and the <code>append</code>.`,
      starter: R`words = ["apple", "kiwi", "banana", "fig", "cherry"]
result = []
for w in words:
    if len(w) > 4:
        result.append(w.upper())
`,
      tests: [
        ['result == ["APPLE","BANANA","CHERRY"]', 'result is correct'], ['"append" not in src', 'no append left'],
        ['src.count("for") == 1 and "result = [" in src', 'one comprehension builds result'],
      ],
      hints: [R`Shape: <code>[ EXPR for NAME in ITER if COND ]</code>. Which part of the loop is EXPR? Which is COND?`],
      sol: R`words = ["apple", "kiwi", "banana", "fig", "cherry"]
result = [w.upper() for w in words if len(w) > 4]`,
    }),
    B.ex({
      id: 'comp-transpose', title: 'Transpose',
      prompt: R`First line r, then r rows of space-separated numbers (same length). Print the TRANSPOSE: columns become rows, numbers space-separated. <code>2 / 1 2 3 / 4 5 6</code> → <code>1 4</code>, <code>2 5</code>, <code>3 6</code>.`,
      starter: R`r = int(input())
rows = [input().split() for _ in range(r)]
`,
      tests: [
        ['lines("2","1 2 3","4 5 6") == ["1 4","2 5","3 6"]', 'example'], ['lines("1","7 8") == ["7","8"]', 'one row'],
        ['lines("3","1","2","3") == ["1 2 3"]', 'one column'],
      ],
      hints: [R`<code>zip(*rows)</code> pairs up the first items, then second items...`, R`Each result is a tuple of strings: join it.`],
      sol: R`r = int(input())
rows = [input().split() for _ in range(r)]
for col in zip(*rows):
    print(" ".join(col))`,
    }),
    B.ex({
      id: 'comp-lens', title: 'Word lengths',
      prompt: R`Read a line of distinct words. Using a dict comprehension, print <code>word:length</code> for each, one per line, sorted by word.`,
      starter: R`words = input().split()
`,
      tests: [
        ['lines("pear fig apple") == ["apple:5","fig:3","pear:4"]', 'example'], ['lines("a") == ["a:1"]', 'single'],
      ],
      hints: [R`<code>{w: len(w) for w in words}</code>`],
      sol: R`words = input().split()
lens = {w: len(w) for w in words}
for w in sorted(lens):
    print(f"{w}:{lens[w]}")`,
    }),
    B.recall('comp-r1', R`Read <code>[f(x) for x in xs if p(x)]</code> in plain English.`, R`"f of x, for each x in xs, but only where p(x) is true": filter first, then transform each survivor.`),
    B.recall('comp-r2', R`When is a plain loop better than a comprehension?`, R`When you need side effects, multiple statements, nested complexity, or when the comprehension would be hard to read. Clarity wins.`),
  ],
});
