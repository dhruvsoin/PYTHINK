/* UNIT 1: THE MACHINE */
LESSONS.push({
  id: 'values', unit: 1, title: 'Values & types',
  q: 'A program is a pile of values being transformed. What is a value, and why does Python care what KIND it is?',
  blocks: [
    B.p(R`A <b>value</b> is a piece of data. Python has a few fundamental kinds: <code>int</code> (whole numbers), <code>float</code> (numbers with a fractional part), <code>str</code> (text), <code>bool</code> (<code>True</code>/<code>False</code>) and <code>None</code> (nothing). The kind is called the <b>type</b>.`),
    B.pred({
      id: 'values-p1', q: 'What does this print?',
      code: R`print("3" + "4")`,
      opts: ['7', '34', 'An error', '3 4'], ans: 1,
      why: R`<code>+</code> does not have one meaning. It asks the <i>type</i> of its operands what "adding" means. For numbers: arithmetic. For text: glue together. Same symbols, different type, different behaviour. The characters <code>"3"</code> and <code>"4"</code> are not numbers; they are text that happens to look like numbers.`,
    }),
    B.why(R`Memory only holds bits. The same bits could mean the number 65 or the letter "A". A <b>type</b> is the rule that says how to interpret the bits and which operations make sense. Without types, <code>"3" + "4"</code> would have no defined answer. Python checks types while the program runs, so mistakes show up as errors like <code>TypeError</code>.`),
    B.pred({
      id: 'values-p2', q: 'What does this print?',
      code: R`print(7 // 2, 7 % 2, -7 // 2)`,
      opts: ['3 1 -3', '3 1 -4', '3.5 1 -3.5', '3 1 -3.5'], ans: 1,
      why: R`<code>//</code> is <b>floor</b> division: round DOWN to the next whole number. -3.5 rounds down to <b>-4</b>, not toward zero. Python chose this so a fixed identity always holds: <code>a == (a // b) * b + a % b</code>, with <code>a % b</code> never negative when <code>b</code> is positive. Check: (-4)*2 + 1 = -7. That is why <code>%</code> works like a clock (it wraps around) even for negative numbers.`,
    }),
    B.pred({
      id: 'values-p3', q: 'What does this print?',
      code: R`print(10 / 2)`,
      opts: ['5', '5.0', '2', 'An error'], ans: 1,
      why: R`<code>/</code> always produces a <code>float</code>, even when the answer is whole. Python has two division operators because "how many times does it fit?" (<code>//</code>) and "what is the exact quotient?" (<code>/</code>) are different questions.`,
    }),
    B.h('Floats are approximations'),
    B.demo(R`print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
print(abs((0.1 + 0.2) - 0.3) < 1e-9)`, { note: 'Run it. Surprised? Good.' }),
    B.trap(R`Never compare floats with <code>==</code>. Computers store numbers in binary, and 0.1 has no finite binary expansion, just as 1/3 has no finite decimal expansion (0.3333...). The stored value is the nearest representable number, so tiny errors appear. Compare with a tolerance: <code>abs(a - b) &lt; 1e-9</code>, or use <code>math.isclose</code>.`),
    B.h('Your turn'),
    B.ex({
      id: 'values-time', title: 'Clock splitter',
      prompt: R`Read a number of seconds from input. Print <b>hours minutes seconds</b> separated by spaces. Example: <code>3725</code> prints <code>1 2 5</code>.<br>Use only <code>//</code> and <code>%</code>. Do not pass a prompt string to <code>input()</code>.`,
      starter: R`total = int(input())
# print hours, minutes and seconds
`,
      tests: [
        ['tok("3725") == ["1","2","5"]', '3725 prints 1 2 5'],
        ['tok("59") == ["0","0","59"]', '59 prints 0 0 59'],
        ['tok("3600") == ["1","0","0"]', '3600 prints 1 0 0'],
        ['tok("86399") == ["23","59","59"]', '86399 prints 23 59 59'],
      ],
      hints: [
        R`Which operator answers "how many WHOLE times does 3600 fit into total"?`,
        R`After removing the hours, what is left over? That is <code>total % 3600</code>.`,
        R`Minutes: the leftover <code>// 60</code>. Seconds: the leftover <code>% 60</code> (or just <code>total % 60</code>).`,
      ],
      sol: R`total = int(input())
h = total // 3600
m = total % 3600 // 60
s = total % 60
print(h, m, s)`,
    }),
    B.ex({
      id: 'values-sum', fix: true, title: 'Fix: the sum that is not a sum',
      prompt: R`This should print the <b>sum</b> of two whole numbers. For inputs 3 and 4 it prints <code>34</code>. Fix it. (Think: what TYPE does <code>input()</code> return?)`,
      starter: R`a = input()
b = input()
print(a + b)
`,
      tests: [
        ['tok("3","4") == ["7"]', '3 and 4 gives 7'],
        ['tok("10","25") == ["35"]', '10 and 25 gives 35'],
        ['tok("-2","2") == ["0"]', '-2 and 2 gives 0'],
      ],
      hints: [R`<code>input()</code> always returns text (a <code>str</code>), never a number.`, R`Convert with <code>int(...)</code> before adding.`],
      sol: R`a = int(input())
b = int(input())
print(a + b)`,
    }),
    B.ex({
      id: 'values-avg', title: 'Exact average',
      prompt: R`Read two integers, print their average. For 1 and 2 print <code>1.5</code>. For 4 and 6 print <code>5.0</code>. (Which division operator gives a float even when the answer is whole?)`,
      starter: R`a = int(input())
b = int(input())
`,
      tests: [
        ['outs("1","2") == "1.5"', '1 and 2 prints 1.5'],
        ['outs("4","6") == "5.0"', '4 and 6 prints 5.0'],
        ['outs("-3","3") == "0.0"', '-3 and 3 prints 0.0'],
      ],
      hints: [R`The average is the sum divided by 2.`, R`Use <code>/</code>, not <code>//</code>.`],
      sol: R`a = int(input())
b = int(input())
print((a + b) / 2)`,
    }),
    B.recall('values-r1', R`Why does <code>"3" + "4"</code> give <code>"34"</code> while <code>3 + 4</code> gives <code>7</code>?`, R`Because <code>+</code> is decided by the TYPE of its operands. For <code>str</code> it means concatenate, for numbers it means add. The type tells Python how to interpret the data and what operations are legal.`),
    B.recall('values-r2', R`Why is <code>0.1 + 0.2 == 0.3</code> False, and what do you do instead?`, R`Floats are stored in binary and 0.1 cannot be represented exactly (like 1/3 in decimal), so results carry tiny errors. Compare with a tolerance (<code>abs(a-b) &lt; 1e-9</code> or <code>math.isclose</code>).`),
  ],
});

LESSONS.push({
  id: 'names', unit: 1, title: 'Names are labels',
  q: 'When you write x = 5, what actually happens in the machine?',
  blocks: [
    B.p(R`Beginners picture a variable as a <b>box</b> holding a value. That picture works for a week and then fails badly (lists, functions, classes). The correct picture: values live somewhere in memory, and a <b>name is a label</b> attached to one. Assignment means <i>"make this name refer to that value"</i>.`),
    B.note(R`Two rules cover everything: <b>1.</b> The right-hand side is fully evaluated first. <b>2.</b> Then the name on the left is bound to the result. Use <b>TRACE</b> on every demo here: watch the names change.`),
    B.pred({
      id: 'names-p1', q: 'What does this print?',
      code: R`x = 5
y = x
x = 10
print(x, y)`,
      opts: ['10 10', '10 5', '5 5', '5 10'], ans: 1,
      why: R`<code>y = x</code> does not link y to x. It evaluates <code>x</code> (the value 5) and attaches the label <code>y</code> to that value. Later <code>x = 10</code> moves only the label <code>x</code>. Assignment copies the <i>label target</i>, never a relationship. (A spreadsheet cell would update; Python names do not.)`,
    }),
    B.pred({
      id: 'names-p2', q: 'What does this print?',
      code: R`x = 3
x = x * 2 + 1
print(x)`,
      opts: ['7', '3', 'An error: x cannot equal x*2+1', '6'], ans: 0,
      why: R`<code>=</code> is not the equals of algebra. It is an <i>action</i>: evaluate the right side using the CURRENT x (3 → 7), then re-point the label x at 7. This order (right first) is why <code>x = x + 1</code> makes sense.`,
    }),
    B.pred({
      id: 'names-p3', q: 'What does this print?',
      code: R`a = 1
b = 2
a = b
b = a
print(a, b)`,
      opts: ['2 1', '1 2', '2 2', '1 1'], ans: 2,
      why: R`After <code>a = b</code>, both labels sit on the value 2, and nothing refers to 1 any more; it is lost. Then <code>b = a</code> changes nothing. To swap you need to keep the old value somewhere, with a temporary name, or use tuple assignment <code>a, b = b, a</code>, where the whole right side is evaluated first.`,
    }),
    B.pred({
      id: 'names-p4', q: 'What happens?',
      code: R`print(total)
total = 5`,
      opts: ['prints 5', 'prints None', 'NameError', 'prints 0'], ans: 2,
      why: R`Python runs top to bottom. At the moment <code>print(total)</code> executes, no label named <code>total</code> exists yet. A name exists only after its assignment has <i>run</i>, not merely after it appears in the file.`,
    }),
    B.why(R`Why labels instead of boxes? Because values can be big (a list of a million items) and copying them on every assignment would be slow. Python just attaches another label. This is cheap, and it also means two labels can refer to the <i>same</i> object. For numbers and text that is harmless, because they cannot change. For lists it is a trap you meet in lesson 8; the label model is what will explain it.`),
    B.h('Your turn'),
    B.ex({
      id: 'names-swap', title: 'Swap',
      prompt: R`Read two integers into <code>a</code> then <code>b</code>. Then swap them so <code>a</code> holds the old b and <code>b</code> holds the old a, and print <code>a b</code>. Do it with a temporary name first, then think about the one-line version.`,
      starter: R`a = int(input())
b = int(input())
`,
      tests: [
        ['tok("1","2") == ["2","1"]', 'inputs 1,2 print 2 1'],
        ['runin("7","9").ns["a"] == 9 and runin("7","9").ns["b"] == 7', 'variables a and b actually hold the swapped values'],
      ],
      hints: [R`You need somewhere to park one value before overwriting its label.`, R`<code>temp = a</code>, then <code>a = b</code>, then <code>b = temp</code>. Or <code>a, b = b, a</code>.`],
      sol: R`a = int(input())
b = int(input())
a, b = b, a
print(a, b)`,
    }),
    B.ex({
      id: 'names-rotate', title: 'Rotate three',
      prompt: R`Read integers into <code>a</code>, <code>b</code>, <code>c</code>. Rotate left: afterwards <code>a</code> holds the old b, <code>b</code> the old c, <code>c</code> the old a. Print them as <code>a b c</code>.`,
      starter: R`a = int(input())
b = int(input())
c = int(input())
`,
      tests: [
        ['tok("1","2","3") == ["2","3","1"]', '1 2 3 prints 2 3 1'],
        ['tok("9","8","7") == ["8","7","9"]', '9 8 7 prints 8 7 9'],
        ['runin("4","5","6").ns["c"] == 4', 'c holds the old a'],
      ],
      hints: [R`Parking one value in a temp works for 3 names too: save a first.`, R`<code>a, b, c = b, c, a</code> evaluates the whole right side before binding anything.`],
      sol: R`a = int(input())
b = int(input())
c = int(input())
a, b, c = b, c, a
print(a, b, c)`,
    }),
    B.ex({
      id: 'names-stale', fix: true, title: 'Fix: the stale tax',
      prompt: R`The final price should be <code>price + 10% tax</code> using the NEW price of 50, so <code>55.0</code>. It prints <code>52.0</code>. Why? Fix it so it prints 55.0.`,
      starter: R`price = 20
tax = price * 0.1
price = 50
total = price + tax
print(total)
`,
      tests: [
        ['out.strip() == "55.0"', 'prints 55.0'],
        ['"price = 50" in src.replace("  ", " ")', 'still uses the final price of 50'],
      ],
      hints: [R`<code>tax</code> was computed once, when price was 20. Names do not update themselves.`, R`Compute <code>tax</code> after <code>price</code> has its final value.`],
      sol: R`price = 20
price = 50
tax = price * 0.1
total = price + tax
print(total)`,
    }),
    B.recall('names-r1', R`Why does changing <code>x</code> after <code>y = x</code> not change <code>y</code>?`, R`Assignment attaches the label y to the VALUE x currently refers to. It does not link y to the name x. Later rebinding x moves only the label x.`),
    B.recall('names-r2', R`Why does <code>a = b; b = a</code> fail to swap?`, R`After <code>a = b</code>, both names refer to b's value and the old a value is lost. You must save it first (temp name) or use <code>a, b = b, a</code>, which evaluates the whole right side before binding.`),
  ],
});

LESSONS.push({
  id: 'strings', unit: 1, title: 'Text & indexing',
  q: 'A string is a row of characters. How do you get at one, and why does counting start at ZERO?',
  blocks: [
    B.p(R`A <code>str</code> is an ordered sequence of characters. You can ask for the character at a position (<b>index</b>), a range of characters (<b>slice</b>), its length, or ask it to build new strings (methods).`),
    B.demo(R`s = "python"
print(s[0], s[5], s[-1])
print(s[1:4])
print(s[:2] + s[2:])
print(len(s))`, { note: 'Predict each line before you press RUN.' }),
    B.why(R`<b>Why zero?</b> An index is not a count of characters, it is a <b>distance from the start</b> (an offset). The first character is 0 steps from the start. This makes the arithmetic clean: the character at offset <code>i</code> of a string starting at memory address <code>A</code> lives at <code>A + i</code>. <b>Why does a slice exclude its end?</b> <code>s[a:b]</code> has exactly <code>b - a</code> characters, and <code>s[:k] + s[k:]</code> is always the whole string, with no gap and no overlap. Hold on to that "half-open range" idea; <code>range()</code> uses it too.`),
    B.pred({
      id: 'str-p1', q: 'What does this print?',
      code: R`s = "python"
print(s[1:4])`,
      opts: ['pyt', 'yth', 'ytho', 'tho'], ans: 1,
      why: R`Offsets 1, 2, 3: y, t, h. End offset 4 is excluded. Length = 4 − 1 = 3.`,
    }),
    B.pred({
      id: 'str-p2', q: 'What does this print?',
      code: R`s = "hello"
s.upper()
print(s)`,
      opts: ['HELLO', 'hello', 'None', 'An error'], ans: 1,
      why: R`Strings are <b>immutable</b>: no operation can change one in place. <code>s.upper()</code> builds a NEW string and returns it, and here we threw it away. To keep it: <code>s = s.upper()</code>.`,
    }),
    B.pred({
      id: 'str-p3', q: 'What happens?',
      code: R`s = "abc"
s[0] = "X"`,
      opts: ['s becomes "Xbc"', 'TypeError', 'IndexError', 'Nothing'], ans: 1,
      why: R`Immutability again. Why design it this way? A string can be used as a dictionary key and shared freely between names without anyone changing it behind your back (lesson 9). Building a changed copy is the price.`,
    }),
    B.demo(R`name = "Ada"
year = 1843
print(f"{name} wrote the first program in {year}")
print(f"{2 + 3 * 4=}")
words = "the quick brown fox".split()
print(words)
print("-".join(words))`, { title: 'f-strings and split/join' }),
    B.ex({
      id: 'str-edges', title: 'First, last, length',
      prompt: R`Read a word. Print its <b>first letter, last letter, and length</b> separated by spaces. <code>python</code> → <code>p n 6</code>.`,
      starter: R`word = input()
`,
      tests: [
        ['tok("python") == ["p","n","6"]', 'python → p n 6'],
        ['tok("a") == ["a","a","1"]', 'a → a a 1'],
        ['tok("level") == ["l","l","5"]', 'level → l l 5'],
      ],
      hints: [R`First is index 0. Last is index <code>-1</code>.`],
      sol: R`word = input()
print(word[0], word[-1], len(word))`,
    }),
    B.ex({
      id: 'str-mid', title: 'Strip the ends',
      prompt: R`Read a word and print it with its first and last character removed. <code>python</code> → <code>ytho</code>. A 2-letter word prints an empty line.`,
      starter: R`word = input()
`,
      tests: [
        ['outs("python") == "ytho"', 'python → ytho'],
        ['outs("abc") == "b"', 'abc → b'],
        ['outs("ab") == ""', 'ab → (empty)'],
      ],
      hints: [R`Slice from offset 1 up to (but excluding) the last character.`, R`<code>word[1:-1]</code>`],
      sol: R`word = input()
print(word[1:-1])`,
    }),
    B.ex({
      id: 'str-name', title: 'Surname first',
      prompt: R`Read a two-word name in lowercase, like <code>ada lovelace</code>. Print <code>Lovelace, Ada</code>.`,
      starter: R`name = input()
`,
      tests: [
        ['outs("ada lovelace") == "Lovelace, Ada"', 'ada lovelace → Lovelace, Ada'],
        ['outs("alan turing") == "Turing, Alan"', 'alan turing → Turing, Alan'],
      ],
      hints: [R`<code>.split()</code> turns it into two words.`, R`<code>.capitalize()</code> or <code>.title()</code> fixes the case. Use an f-string for the comma.`],
      sol: R`first, last = input().split()
print(f"{last.capitalize()}, {first.capitalize()}")`,
    }),
    B.ex({
      id: 'str-upper', fix: true, title: 'Fix: the result nobody kept',
      prompt: R`This should print the word in capitals. It does not. Why?`,
      starter: R`word = input()
word.upper()
print(word)
`,
      tests: [
        ['outs("abc") == "ABC"', 'abc → ABC'],
        ['outs("Hi There") == "HI THERE"', 'Hi There → HI THERE'],
      ],
      hints: [R`Strings are immutable. What does <code>.upper()</code> RETURN, and where does that value go?`],
      sol: R`word = input()
word = word.upper()
print(word)`,
    }),
    B.recall('str-r1', R`Why do indexes start at 0, and why does <code>s[a:b]</code> exclude <code>b</code>?`, R`An index is an offset (distance from the start), so the first item is 0 away. Half-open slices have length b−a and adjacent slices tile with no gap or overlap: <code>s[:k] + s[k:] == s</code>.`),
    B.recall('str-r2', R`Why does <code>s.upper()</code> alone not change <code>s</code>?`, R`Strings are immutable. Methods return new strings; you must capture the result with an assignment.`),
  ],
});

LESSONS.push({
  id: 'decisions', unit: 1, title: 'Decisions',
  q: 'How does a program choose a path, and what counts as "true"?',
  blocks: [
    B.p(R`Comparisons (<code>==  !=  &lt;  &lt;=  &gt;  &gt;=</code>) produce <code>bool</code> values. <code>and</code>, <code>or</code>, <code>not</code> combine them. <code>if / elif / else</code> uses a bool to choose one block.`),
    B.why(R`<b>Why indentation?</b> Most languages use braces <code>{ }</code> AND indent for humans, and the two can disagree, which hides bugs. Python makes the indentation the structure: what you see is what runs. The cost is that spaces matter. <b>Why <code>==</code> versus <code>=</code>?</b> They are different verbs: <code>=</code> does (bind a name), <code>==</code> asks (are these equal?).`),
    B.pred({
      id: 'dec-p1', q: 'What does this print?',
      code: R`x = 5
if x > 3:
    print("A")
if x > 4:
    print("B")
elif x > 1:
    print("C")
else:
    print("D")`,
      opts: ['A', 'A then B', 'A then B then C', 'B'], ans: 1,
      why: R`Two separate chains. The first <code>if</code> stands alone and prints A. The second chain is <code>if / elif / else</code>: the FIRST true branch runs and the rest are skipped. <code>x &gt; 4</code> is true, so B prints and <code>elif</code> is never even evaluated.`,
    }),
    B.pred({
      id: 'dec-p2', q: 'What does this print?',
      code: R`print(bool(""), bool("0"), bool(0), bool([]))`,
      opts: ['False False False False', 'False True False False', 'True True False False', 'False True True False'], ans: 1,
      why: R`<b>Truthiness</b>: "empty" or "zero" things are falsy: <code>0</code>, <code>0.0</code>, <code>""</code>, <code>[]</code>, <code>{}</code>, <code>None</code>. Everything else is truthy, including the string <code>"0"</code>, because it has a character in it. This lets you write <code>if items:</code> instead of <code>if len(items) &gt; 0:</code>.`,
    }),
    B.pred({
      id: 'dec-p3', q: 'What does this print?',
      code: R`print(0 and 1 / 0)`,
      opts: ['ZeroDivisionError', '0', 'False', 'None'], ans: 1,
      why: R`<code>and</code> <b>short-circuits</b>: if the left side is falsy, the answer is already decided, so the right side never runs. And it returns the actual operand, not a plain True/False. This enables guards like <code>x != 0 and 10 / x &gt; 1</code>. Likewise <code>"" or "default"</code> returns <code>"default"</code>.`,
    }),
    B.demo(R`age = 25
print(18 <= age < 65)
name = ""
print(name or "anonymous")`, { note: 'Chained comparison: 18 <= age < 65 means exactly what it looks like.' }),
    B.ex({
      id: 'dec-leap', title: 'Leap year',
      prompt: R`Read a year. Print <code>leap</code> or <code>common</code>. A year is leap if divisible by 4, EXCEPT years divisible by 100, unless also divisible by 400.`,
      starter: R`year = int(input())
`,
      tests: [
        ['outs("2024") == "leap"', '2024 leap'],
        ['outs("1900") == "common"', '1900 common'],
        ['outs("2000") == "leap"', '2000 leap'],
        ['outs("2023") == "common"', '2023 common'],
        ['outs("2100") == "common"', '2100 common'],
        ['outs("1600") == "leap"', '1600 leap'],
      ],
      hints: [R`Write the rule as: (div by 4 and not div by 100) or (div by 400).`],
      sol: R`year = int(input())
if (year % 4 == 0 and year % 100 != 0) or year % 400 == 0:
    print("leap")
else:
    print("common")`,
    }),
    B.ex({
      id: 'dec-tri', title: 'Triangle classifier',
      prompt: R`Read three side lengths (one per line). Print <code>invalid</code> if any side is &lt;= 0 or the two shorter sides do not sum to MORE than the longest (a degenerate flat triangle is invalid). Otherwise print <code>equilateral</code>, <code>isosceles</code> or <code>scalene</code>.`,
      starter: R`a = int(input())
b = int(input())
c = int(input())
`,
      tests: [
        ['outs("3","3","3") == "equilateral"', '3,3,3'],
        ['outs("3","3","5") == "isosceles"', '3,3,5'],
        ['outs("3","4","5") == "scalene"', '3,4,5'],
        ['outs("1","2","3") == "invalid"', '1,2,3 (flat)'],
        ['outs("0","1","1") == "invalid"', '0,1,1'],
        ['outs("2","2","4") == "invalid"', '2,2,4 (flat, isosceles-looking)'],
        ['outs("5","3","3") == "isosceles"', '5,3,3 (order does not matter)'],
      ],
      hints: [R`Validity must be checked BEFORE type: 2,2,4 looks isosceles but is not a triangle.`, R`Sort the sides mentally: validity is <code>x + y &gt; z</code> for every arrangement, or check all three.`],
      sol: R`a = int(input())
b = int(input())
c = int(input())
if min(a, b, c) <= 0 or a + b <= c or a + c <= b or b + c <= a:
    print("invalid")
elif a == b == c:
    print("equilateral")
elif a == b or b == c or a == c:
    print("isosceles")
else:
    print("scalene")`,
    }),
    B.ex({
      id: 'dec-fizz', fix: true, title: 'Fix: first true wins',
      prompt: R`Print <code>Fizz</code> if n is divisible by 3, <code>Buzz</code> if by 5, <code>FizzBuzz</code> if by both, else the number. The program has a bug: 15 prints Fizz. Fix it without adding more branches.`,
      starter: R`n = int(input())
if n % 3 == 0:
    print("Fizz")
elif n % 5 == 0:
    print("Buzz")
elif n % 15 == 0:
    print("FizzBuzz")
else:
    print(n)
`,
      tests: [
        ['outs("15") == "FizzBuzz"', '15 → FizzBuzz'],
        ['outs("30") == "FizzBuzz"', '30 → FizzBuzz'],
        ['outs("9") == "Fizz"', '9 → Fizz'],
        ['outs("10") == "Buzz"', '10 → Buzz'],
        ['outs("7") == "7"', '7 → 7'],
      ],
      hints: [R`An <code>elif</code> chain stops at the FIRST true condition. Which condition is the most specific?`, R`Move the most specific check to the top.`],
      sol: R`n = int(input())
if n % 15 == 0:
    print("FizzBuzz")
elif n % 3 == 0:
    print("Fizz")
elif n % 5 == 0:
    print("Buzz")
else:
    print(n)`,
    }),
    B.recall('dec-r1', R`When do you use separate <code>if</code>s versus <code>if/elif</code>?`, R`Separate ifs are independent questions; several may fire. elif chains are ONE decision where only the first true branch runs, so order matters: put specific cases first.`),
    B.recall('dec-r2', R`What does short-circuiting buy you?`, R`The right side of <code>and</code>/<code>or</code> runs only if needed, so you can guard dangerous operations (<code>x != 0 and 10/x &gt; 1</code>) and supply defaults (<code>name or "anon"</code>).`),
  ],
});
