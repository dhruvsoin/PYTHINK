/* UNIT 2: REPETITION */
LESSONS.push({
  id: 'while', unit: 2, title: 'While loops',
  q: 'How do you make a computer do something a thousand times, and how do you KNOW it will ever stop?',
  blocks: [
    B.p(R`<code>while condition:</code> repeats its body as long as the condition is true. Every loop that terminates has the same three parts: a <b>condition</b> that can become false, a <b>body</b> doing the work, and <b>progress</b>: something in the body that moves the state toward making the condition false.`),
    B.demo(R`n = 5
while n > 0:
    print(n)
    n = n - 1
print("liftoff")`, { note: 'Press TRACE and step through. Watch n.' }),
    B.pred({
      id: 'while-p1', q: 'What does this print?',
      code: R`n = 1
while n < 20:
    n = n * 2
print(n)`,
      opts: ['16', '20', '32', '64'], ans: 2,
      why: R`n goes 1 → 2 → 4 → 8 → 16 → 32. At 16 the test <code>16 &lt; 20</code> is still true, so it doubles once more to 32. The condition is only checked <i>between</i> iterations, never in the middle, so the loop can overshoot.`,
    }),
    B.pred({
      id: 'while-p2', q: 'What does this print?',
      code: R`i = 0
count = 0
while i < 10:
    i += 3
    count += 1
print(i, count)`,
      opts: ['9 3', '12 4', '10 4', '12 3'], ans: 1,
      why: R`i takes 3, 6, 9, 12. After 9 the test <code>9 &lt; 10</code> is true, so one more pass makes it 12. That is 4 passes. Off-by-one errors are almost always about whether the boundary value is inside or outside the loop; trace the LAST iteration by hand.`,
    }),
    B.why(R`<b>Termination argument.</b> Before you trust a loop, name a quantity that strictly moves toward the exit (here: <code>n</code> decreases by 1 and the exit is <code>n &lt;= 0</code>). Mathematicians call this a <i>variant</i>. If you can't name one, you don't yet know the loop ends. Try the Collatz loop below: nobody on Earth has proven it always stops.`),
    B.demo(R`n = 27
steps = 0
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    steps += 1
print(steps)`, { title: 'Collatz: no known termination proof', note: 'It stops for every number anyone has tried. Nobody can prove it must.' }),
    B.trap(R`<b>Infinite loops.</b> Forgetting the progress step makes the condition true forever. This site kills code that runs longer than 8 seconds and tells you so. Try it on purpose below, so you recognise the symptom.`),
    B.demo(R`n = 3
while n > 0:
    print("still going")
    # nothing changes n...`, { title: 'DANGER: infinite loop (will be killed)', danger: true }),
    B.ex({
      id: 'while-digits', title: 'Digit sum',
      prompt: R`Read a non-negative integer and print the sum of its digits using a <code>while</code> loop (no converting to a string). <code>123</code> → <code>6</code>.<br>Hint on the idea: <code>n % 10</code> is the last digit; <code>n // 10</code> removes it.`,
      starter: R`n = int(input())
`,
      tests: [
        ['outs("123") == "6"', '123 → 6'], ['outs("0") == "0"', '0 → 0'],
        ['outs("9999") == "36"', '9999 → 36'], ['outs("1000") == "1"', '1000 → 1'],
        ['"while" in src', 'uses a while loop'],
      ],
      hints: [R`Keep a running <code>total</code>. Each pass: add the last digit, then drop it.`, R`Loop while n &gt; 0. What is the variant here?`],
      sol: R`n = int(input())
total = 0
while n > 0:
    total += n % 10
    n //= 10
print(total)`,
    }),
    B.ex({
      id: 'while-double', title: 'How many doublings?',
      prompt: R`Read <code>start</code> then <code>target</code> (both positive integers). Print how many times you must double <code>start</code> until it is <b>at least</b> <code>target</code>. (1, 100) → 7. (5, 5) → 0. (3, 10) → 2.`,
      starter: R`start = int(input())
target = int(input())
`,
      tests: [
        ['outs("1","100") == "7"', '1 → 100 takes 7'], ['outs("5","5") == "0"', '5 → 5 takes 0'],
        ['outs("3","10") == "2"', '3 → 10 takes 2'], ['outs("1","1000000") == "20"', '1 → 1000000 takes 20'],
      ],
      hints: [R`Count with a variable that increases once per pass.`, R`Loop while the value is still less than the target.`],
      sol: R`start = int(input())
target = int(input())
count = 0
while start < target:
    start *= 2
    count += 1
print(count)`,
    }),
    B.ex({
      id: 'while-collatz', title: 'Collatz steps',
      prompt: R`Read n. Print how many steps the Collatz process needs to reach 1 (even: halve; odd: 3n+1). 6 → 8. 1 → 0. 27 → 111.`,
      starter: R`n = int(input())
`,
      tests: [
        ['outs("6") == "8"', '6 → 8'], ['outs("1") == "0"', '1 → 0'],
        ['outs("27") == "111"', '27 → 111'], ['outs("7") == "16"', '7 → 16'],
      ],
      hints: [R`Look at the demo above: you have almost written this already.`],
      sol: R`n = int(input())
steps = 0
while n != 1:
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    steps += 1
print(steps)`,
    }),
    B.ex({
      id: 'while-sum', fix: true, hangs: true, title: 'Fix: the loop that never ends',
      prompt: R`Print the sum 1 + 2 + ... + n. This code hangs. Find the missing piece (use TRACE on a small n first).`,
      starter: R`n = int(input())
total = 0
while n > 0:
    total += n
print(total)
`,
      tests: [
        ['outs("4") == "10"', '4 → 10'], ['outs("1") == "1"', '1 → 1'],
        ['outs("100") == "5050"', '100 → 5050'], ['outs("0") == "0"', '0 → 0'],
      ],
      hints: [R`Which variable is in the condition? Does anything change it?`],
      sol: R`n = int(input())
total = 0
while n > 0:
    total += n
    n -= 1
print(total)`,
    }),
    B.recall('while-r1', R`What three things must every terminating loop have?`, R`A condition that can become false, a body that does the work, and progress: a step that changes the state so the condition eventually fails (a variant that moves toward the exit).`),
    B.recall('while-r2', R`Why is Collatz a "scary" loop even though it is 5 lines?`, R`You cannot name a quantity that provably decreases, so there is no termination argument. It appears to halt for every tested input but no one has proven that it must.`),
  ],
});

LESSONS.push({
  id: 'for', unit: 2, title: 'For loops & range',
  q: 'Why do most loops need no counter at all?',
  blocks: [
    B.p(R`<code>for item in collection:</code> hands you each item in turn. You do not manage an index, a condition, or an update, so a whole category of off-by-one bugs disappears. <code>range(n)</code> produces the numbers <code>0 ... n-1</code>.`),
    B.demo(R`for ch in "hey":
    print(ch)
for i in range(3):
    print("i is", i)
print(list(range(2, 10, 3)))`, { note: 'A string is iterable: you get its characters.' }),
    B.why(R`<b>Why does <code>for</code> work on strings, lists, dicts, files, ranges...?</b> Python defines one protocol: "give me an iterator; keep asking it for the next item until it says no more". Anything following the protocol works in a <code>for</code>. You learn one loop shape and it applies everywhere. <b>Why does range exclude its end?</b> Same half-open idea as slices: <code>range(n)</code> has exactly <code>n</code> items, and <code>range(a, b)</code> has <code>b - a</code>.`),
    B.pred({
      id: 'for-p1', q: 'What does this print?',
      code: R`print(list(range(2, 7)))`,
      opts: ['[2, 3, 4, 5, 6, 7]', '[2, 3, 4, 5, 6]', '[3, 4, 5, 6, 7]', '[2, 7]'], ans: 1,
      why: R`Start included, end excluded: 5 items = 7 − 2.`,
    }),
    B.pred({
      id: 'for-p2', q: 'After the loop finishes, what does the last line print?',
      code: R`for i in range(3):
    pass
print(i)`,
      opts: ['3', '2', 'NameError', 'None'], ans: 1,
      why: R`The loop variable is an ordinary name. It keeps its last value (2) after the loop. <code>for</code> does not create a private scope in Python.`,
    }),
    B.pred({
      id: 'for-p3', q: 'What does this print?',
      code: R`for n in range(1, 8):
    if n % 2 == 0:
        continue
    if n > 5:
        break
    print(n)`,
      opts: ['1 3 5 (one per line)', '1 3 5 7', '2 4 6', '1 3'], ans: 0,
      why: R`<code>continue</code> skips the rest of THIS pass (even numbers vanish). <code>break</code> leaves the whole loop. At n = 7 (odd and &gt; 5) we break before printing.`,
    }),
    B.h('Choosing a loop'),
    B.note(R`<b>for</b> when you have a collection or a known count. <b>while</b> when you are waiting for a condition and don't know how many passes it takes.`),
    B.ex({
      id: 'for-table', title: 'Times table',
      prompt: R`Read n. Print 10 lines <code>n x k = result</code> for k = 1..10. Example first line for n = 3: <code>3 x 1 = 3</code>.`,
      starter: R`n = int(input())
`,
      tests: [
        ['lines("3")[0] == "3 x 1 = 3"', 'first line'], ['lines("3")[-1] == "3 x 10 = 30"', 'last line'],
        ['len(lines("7")) == 10', 'exactly 10 lines'], ['lines("7")[5] == "7 x 6 = 42"', '7 x 6 = 42'],
      ],
      hints: [R`<code>range(1, 11)</code> gives 1..10.`],
      sol: R`n = int(input())
for k in range(1, 11):
    print(f"{n} x {k} = {n * k}")`,
    }),
    B.ex({
      id: 'for-vowels', title: 'Count the vowels',
      prompt: R`Read a line and print how many vowels (a e i o u, either case) it contains.`,
      starter: R`text = input()
`,
      tests: [
        ['outs("hello world") == "3"', 'hello world → 3'], ['outs("rhythm") == "0"', 'rhythm → 0'],
        ['outs("AEIOU") == "5"', 'AEIOU → 5'], ['outs("") == "0"', 'empty → 0'],
      ],
      hints: [R`Loop over characters. Test membership with <code>ch in "aeiou"</code>.`, R`Lowercase first so one check covers both cases.`],
      sol: R`text = input()
count = 0
for ch in text.lower():
    if ch in "aeiou":
        count += 1
print(count)`,
    }),
    B.ex({
      id: 'for-stars', title: 'Staircase',
      prompt: R`Read n. Print a staircase of stars with n rows: row k has k stars. n = 3 prints <code>*</code>, <code>**</code>, <code>***</code> on separate lines.`,
      starter: R`n = int(input())
`,
      tests: [
        ['lines("3") == ["*","**","***"]', 'n=3'], ['lines("1") == ["*"]', 'n=1'],
        ['lines("5")[-1] == "*****"', 'n=5 last row'],
      ],
      hints: [R`<code>"*" * k</code> repeats a string k times.`],
      sol: R`n = int(input())
for k in range(1, n + 1):
    print("*" * k)`,
    }),
    B.ex({
      id: 'for-prime', title: 'Prime or composite',
      prompt: R`Read n (≥ 2). Print <code>prime</code> or <code>composite</code>. Use a loop with <code>break</code> (stop as soon as a divisor is found). Think: how far must you check?`,
      starter: R`n = int(input())
`,
      tests: [
        ['outs("2") == "prime"', '2'], ['outs("15") == "composite"', '15'],
        ['outs("97") == "prime"', '97'], ['outs("91") == "composite"', '91 = 7×13'],
        ['outs("4") == "composite"', '4'], ['outs("7919") == "prime"', '7919'],
      ],
      hints: [R`Try every d from 2 up to n-1; if <code>n % d == 0</code> it is composite.`, R`You only need d up to the square root: if n = a×b then one of them is ≤ √n. <code>d * d &lt;= n</code> works as a bound.`],
      sol: R`n = int(input())
is_prime = True
d = 2
while d * d <= n:
    if n % d == 0:
        is_prime = False
        break
    d += 1
print("prime" if is_prime else "composite")`,
    }),
    B.recall('for-r1', R`Why does <code>range(a, b)</code> exclude b?`, R`Half-open ranges have length b−a, and consecutive ranges join without overlap. Same reasoning as slices.`),
    B.recall('for-r2', R`When do you choose <code>while</code> over <code>for</code>?`, R`When the number of passes is not known upfront and you are waiting for a condition (input valid, value converged). Use <code>for</code> when iterating a collection or a known count.`),
  ],
});

LESSONS.push({
  id: 'patterns', unit: 2, title: 'Loop patterns',
  q: 'What do almost all loops secretly do?',
  blocks: [
    B.p(R`Nearly every loop is one of a handful of patterns: <b>accumulate</b> (sum, product, build a string), <b>count</b>, <b>find the extreme</b> (max/min), <b>search with early exit</b>, and <b>nested</b> loops (grids, pairs). Recognising the pattern lets you write the loop without reinventing it.`),
    B.why(R`<b>Think in invariants.</b> An invariant is a sentence that is true at the start of every pass. For a running total: <i>"total equals the sum of all items seen so far."</i> Before the loop (nothing seen) it is true with total = 0. Each pass keeps it true. When the loop ends, "seen so far" means "all", so total IS the answer. This is how you prove a loop correct, and how you debug one: find the pass where the sentence stops being true.`),
    B.demo(R`total = 0
for x in [4, 8, 15]:
    total += x
    # invariant: total == sum of the items handled so far
print(total)`, { note: 'TRACE it and check the invariant after each pass. (A [ ] is a list; lesson 8 explains it. For now: a row of values you can loop over.)' }),
    B.pred({
      id: 'pat-p1', q: 'The goal is the LARGEST value. What does this print?',
      code: R`best = 0
for x in [-5, -2, -9]:
    if x > best:
        best = x
print(best)`,
      opts: ['-2', '0', '-5', '-9'], ans: 1,
      why: R`Starting <code>best = 0</code> smuggles in a value that was never in the data. With all-negative data nothing beats 0, so the answer is wrong. The invariant "best is the max of items seen so far" is false at the start if you invent a fake item. Initialise from the first real item (or from <code>-infinity</code>).`,
    }),
    B.pred({
      id: 'pat-p2', q: 'How many times does the print run?',
      code: R`for i in range(4):
    for j in range(3):
        print(i, j)`,
      opts: ['7', '12', '4', '3'], ans: 1,
      why: R`Nested loops multiply: the inner loop runs fully (3 times) for each of the 4 outer passes → 4 × 3 = 12. Remember this multiplication: it is the root of why some programs get slow (lesson 23).`,
    }),
    B.ex({
      id: 'pat-max', title: 'Honest maximum',
      prompt: R`Input: first line <code>n</code>, then n integers (one per line, possibly negative). Print the maximum.`,
      starter: R`n = int(input())
`,
      tests: [
        ['outs("3","-5","-2","-9") == "-2"', 'all negative'], ['outs("1","7") == "7"', 'single'],
        ['outs("4","3","9","2","9") == "9"', 'repeated max'], ['outs("2","-1","-1") == "-1"', 'ties'],
      ],
      hints: [R`Read the first number BEFORE the loop and let it be the best so far.`, R`Then loop <code>n - 1</code> more times.`],
      sol: R`n = int(input())
best = int(input())
for _ in range(n - 1):
    x = int(input())
    if x > best:
        best = x
print(best)`,
    }),
    B.ex({
      id: 'pat-balance', title: 'Ledger',
      prompt: R`First line n, then n transactions (integers, negative = spending). Print two numbers: the final <b>balance</b> and the <b>number of negative</b> transactions, separated by a space. <code>3 / 100 / -30 / -20</code> → <code>50 2</code>.`,
      starter: R`n = int(input())
`,
      tests: [
        ['tok("3","100","-30","-20") == ["50","2"]', 'example'], ['tok("1","5") == ["5","0"]', 'one deposit'],
        ['tok("4","-1","-1","-1","-1") == ["-4","4"]', 'all spending'],
      ],
      hints: [R`Two accumulators in one loop: one for the sum, one counter.`],
      sol: R`n = int(input())
balance = 0
negatives = 0
for _ in range(n):
    x = int(input())
    balance += x
    if x < 0:
        negatives += 1
print(balance, negatives)`,
    }),
    B.ex({
      id: 'pat-grid', title: 'Diagonal grid',
      prompt: R`Read n. Print an n×n grid of <code>X</code> with <code>O</code> on the main diagonal. n = 3: <code>OXX</code> / <code>XOX</code> / <code>XXO</code>.`,
      starter: R`n = int(input())
`,
      tests: [
        ['lines("3") == ["OXX","XOX","XXO"]', 'n=3'], ['lines("1") == ["O"]', 'n=1'],
        ['lines("4")[2] == "XXOX"', 'n=4 row 2'],
      ],
      hints: [R`Outer loop over rows i, inner loop over columns j. When is a cell on the diagonal?`, R`Build each row as a string, then print it.`],
      sol: R`n = int(input())
for i in range(n):
    row = ""
    for j in range(n):
        row += "O" if i == j else "X"
    print(row)`,
    }),
    B.ex({
      id: 'pat-repeat', title: 'First repeat',
      prompt: R`First line n, then n integers. Print the 0-based index of the first number equal to the one right before it, or <code>-1</code> if there is none. <code>5 / 1 2 2 3 3</code> (one per line) → <code>2</code>. Stop as soon as you find it.`,
      starter: R`n = int(input())
`,
      tests: [
        ['outs("5","1","2","2","3","3") == "2"', 'example'], ['outs("3","1","2","3") == "-1"', 'none'],
        ['outs("1","4") == "-1"', 'single'], ['outs("2","7","7") == "1"', 'immediate'],
      ],
      hints: [R`Remember the previous value in a variable. Initialise it to something that cannot match, or handle index 0 separately.`, R`Use <code>break</code> or print and stop once found.`],
      sol: R`n = int(input())
prev = None
found = -1
for i in range(n):
    x = int(input())
    if x == prev:
        found = i
        break
    prev = x
print(found)`,
    }),
    B.recall('pat-r1', R`What is a loop invariant and why is it useful?`, R`A statement true at the start of every pass (e.g. "total = sum of items so far"). It proves correctness (true at start, preserved each pass, so at the end it describes the full result) and tells you where to look when debugging.`),
    B.recall('pat-r2', R`Why is starting <code>best = 0</code> wrong for a maximum?`, R`It invents a data point that may not exist; with all-negative data 0 wins wrongly. Initialise from the first actual item.`),
  ],
});
