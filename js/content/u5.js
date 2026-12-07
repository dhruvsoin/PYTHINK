/* UNIT 5: REALITY */
LESSONS.push({
  id: 'errors', unit: 5, title: 'Errors & debugging',
  q: 'When code breaks, how do you FIND the problem instead of guessing?',
  blocks: [
    B.p(R`An error is not a failure of you; it is the machine telling you, precisely, what it could not do. Python's message has two halves: <b>what</b> went wrong (the last line: type + message) and <b>where</b> (the lines above, from outermost call to the innermost). <b>Read a traceback from the bottom up.</b>`),
    B.demo(R`def parse(text):
    return int(text)

def total(items):
    s = 0
    for t in items:
        s += parse(t)
    return s

print(total(["4", "5", "x6"]))`, { note: 'RUN it. Read the last line first, then the line numbers upward.' }),
    B.h('The usual suspects'),
    B.pred({
      id: 'err-p1', q: 'Which error does int("3.5") raise?',
      opts: ['TypeError', 'ValueError', 'SyntaxError', 'It returns 3'], ans: 1,
      run: false,
      why: R`<b>ValueError</b>: the argument has the right TYPE (a str) but an unacceptable VALUE. <b>TypeError</b> is a wrong type altogether: <code>"a" + 1</code>. Others: <code>IndexError</code> (position out of range), <code>KeyError</code> (missing dict key), <code>NameError</code> (unknown name), <code>ZeroDivisionError</code>, <code>AttributeError</code> (<code>None.upper()</code>), <code>SyntaxError</code> (the code isn't valid Python: raised before anything runs).`,
    }),
    B.pred({
      id: 'err-p2', q: 'What does this print?',
      code: R`try:
    print("A")
    x = int("zz")
    print("B")
except ValueError:
    print("C")
finally:
    print("D")`,
      opts: ['A B D', 'A C D', 'A C', 'A B C D'], ans: 1,
      why: R`A prints. The failing line raises, so B is skipped and control jumps to the matching <code>except</code>: C. <code>finally</code> always runs, error or not: D. Use <code>finally</code> to clean up (close files, release resources).`,
    }),
    B.trap(R`<b>Never write a bare <code>except:</code></b> (or catch everything and <code>pass</code>). It silences bugs you haven't met yet, including typos inside the try block. Catch the SPECIFIC error you expect and know how to handle.`),
    B.why(R`<b>Two styles.</b> LBYL: "look before you leap": <code>if key in d: ...</code>. EAFP: "easier to ask forgiveness than permission": <code>try: d[key] ... except KeyError</code>. Python favours EAFP when failure is rare, because checking first can itself race or duplicate work, and the happy path stays uncluttered. <b>Why exceptions at all?</b> An error code returned from a function can be ignored by a lazy caller; an exception can't: it travels up the call stack until somebody handles it or the program stops.`),
    B.note(R`<b>A debugging method (use it every time):</b> 1. Reproduce it reliably. 2. Shrink it to the smallest failing example. 3. State a hypothesis about what is wrong. 4. Test the hypothesis (TRACE, or add a print). 5. Fix. 6. Ask WHY it happened so you don't repeat it. Changing code at random is not debugging.`),
    B.ex({
      id: 'err-safeint', title: 'safe_int',
      prompt: R`Write <code>safe_int(text, default=0)</code> that returns <code>int(text)</code>, or <code>default</code> if text is not a valid integer.`,
      starter: R`def safe_int(text, default=0):
    pass
`,
      tests: [
        ['safe_int("42") == 42', '"42"'], ['safe_int("x") == 0', '"x" → default 0'], ['safe_int("", -1) == -1', 'empty → given default'],
        ['safe_int("3.5") == 0', '"3.5" is not an int'], ['safe_int(" 7 ") == 7', 'whitespace tolerated by int()'],
        ['safe_int(None, 5) == 5', 'None is a TypeError, not a ValueError'], ['"except:" not in src.replace(" ", "")', 'no bare except'],
      ],
      hints: [R`<code>try: return int(text) except ...</code>. Which exception types can <code>int()</code> raise here? Try <code>int(None)</code> in the playground.`],
      sol: R`def safe_int(text, default=0):
    try:
        return int(text)
    except (ValueError, TypeError):
        return default`,
    }),
    B.ex({
      id: 'err-parse', title: 'parse_scores',
      prompt: R`Write <code>parse_scores(line)</code>: split a comma-separated line into a list of ints, SKIPPING blanks and anything that isn't an integer. <code>"1,2,x,4,"</code> → <code>[1, 2, 4]</code>.`,
      starter: R`def parse_scores(line):
    scores = []
    for part in line.split(","):
        scores.append(int(part))
    return scores
`,
      tests: [
        ['parse_scores("1,2,x,4,") == [1, 2, 4]', 'mixed junk'], ['parse_scores("") == []', 'empty'],
        ['parse_scores("10, 20") == [10, 20]', 'spaces ok'], ['parse_scores("a,b") == []', 'nothing valid'],
      ],
      hints: [R`Wrap the conversion in try/except inside the loop and just continue on failure.`],
      sol: R`def parse_scores(line):
    scores = []
    for part in line.split(","):
        try:
            scores.append(int(part))
        except ValueError:
            continue
    return scores`,
    }),
    B.ex({
      id: 'err-age', title: 'get_age (raise your own)',
      prompt: R`Write <code>get_age(person)</code> where person is a dict. Return <code>int(person["age"])</code>. Raise <code>ValueError</code> if the key is missing, the value isn't a valid integer, or the age is negative. (Raising is how a function says "I cannot do what you asked".)`,
      starter: R`def get_age(person):
    pass
`,
      tests: [
        ['get_age({"age": "31"}) == 31', 'string number'], ['get_age({"age": 7}) == 7', 'int'],
        ['raises(get_age, {}) == "ValueError"', 'missing key'], ['raises(get_age, {"age": "abc"}) == "ValueError"', 'not a number'],
        ['raises(get_age, {"age": -5}) == "ValueError"', 'negative'], ['get_age({"age": 0}) == 0', 'zero is allowed'],
      ],
      hints: [R`Catch <code>KeyError</code> and <code>ValueError</code> (and <code>TypeError</code> for None) around the conversion, then <code>raise ValueError("...")</code>.`, R`Check negativity AFTER conversion.`],
      sol: R`def get_age(person):
    try:
        age = int(person["age"])
    except (KeyError, ValueError, TypeError):
        raise ValueError("invalid age")
    if age < 0:
        raise ValueError("negative age")
    return age`,
    }),
    B.recall('err-r1', R`In which order do you read a traceback, and why?`, R`Bottom up. The last line says WHAT failed (type and message); the frames above, from the outer call down to the failing line, say WHERE and how the program got there.`),
    B.recall('err-r2', R`Why is a bare <code>except:</code> dangerous?`, R`It catches everything, including bugs and typos you didn't anticipate, and hides them, so the program continues in a wrong state with no signal. Catch only the specific exceptions you can handle.`),
  ],
});

LESSONS.push({
  id: 'files', unit: 5, title: 'Files, JSON & the library',
  q: 'How does a program remember anything after it stops, and how do you reuse code you did not write?',
  blocks: [
    B.p(R`Variables vanish when the program ends. A <b>file</b> is a named sequence of bytes the operating system keeps. <code>open(path, mode)</code> gives you a handle; <code>"r"</code> read, <code>"w"</code> write (erases first!), <code>"a"</code> append. Here the files live in a private in-browser file system, so you can experiment freely.`),
    B.demo(R`with open("notes.txt", "w") as f:
    f.write("first line\n")
    f.write("second line\n")

with open("notes.txt") as f:
    for line in f:
        print(repr(line))`, { note: 'Note the \\n at the end of each line you read back. repr() makes it visible.' }),
    B.why(R`<b>Why <code>with</code>?</b> Writes are <i>buffered</i>: data waits in memory and reaches the disk only when the file is flushed or closed. Forgetting to close can lose data, and operating systems limit open files. <code>with</code> guarantees <code>close()</code> runs even if an exception happens inside, the same promise as <code>finally</code>. <b>Why modules?</b> Nobody writes everything from scratch: <code>import json</code> brings in code others tested. Python's "batteries included" standard library covers files, dates, maths, randomness, JSON, CSV, regex and more.`),
    B.pred({
      id: 'file-p1', q: 'What does this print?',
      code: R`print("a\nb\n".split("\n"), "a\nb\n".splitlines())`,
      opts: [R`['a', 'b'] ['a', 'b']`, R`['a', 'b', ''] ['a', 'b']`, R`['a', 'b', ''] ['a', 'b', '']`, R`['a\nb'] ['a', 'b']`], ans: 1,
      why: R`A trailing newline means <code>split("\n")</code> sees an empty piece after it. <code>splitlines()</code> understands line endings and doesn't produce that phantom empty line. Off-by-one errors with newlines are the file version of the fence-post problem.`,
    }),
    B.pred({
      id: 'file-p2', q: 'What does this print?',
      code: R`import json
print(json.dumps({"a": (1, 2), "ok": True, "none": None}))`,
      opts: [R`{"a": (1, 2), "ok": True, "none": None}`, R`{"a": [1, 2], "ok": true, "none": null}`, R`{'a': [1, 2], 'ok': True}`, 'TypeError'], ans: 1,
      why: R`JSON is a language-neutral text format with its own spelling: <code>true</code>, <code>null</code>, double quotes, and only lists (no tuples). Tuples become arrays, so a round trip gives back a list: the format cannot express "tuple".`,
    }),
    B.demo(R`from collections import Counter
import random, math

print(Counter("mississippi").most_common(2))
random.seed(7)                     # same seed → same "random" numbers
print(random.randint(1, 100), random.randint(1, 100))
print(math.sqrt(2), math.isclose(0.1 + 0.2, 0.3))`, { title: 'A tiny tour of the standard library' }),
    B.ex({
      id: 'file-lines', title: 'save_lines / load_lines',
      prompt: R`Write <code>save_lines(path, lines)</code> (one item per line, each ending with a newline) and <code>load_lines(path)</code> (return the lines WITHOUT their newlines). Use <code>with</code>.`,
      starter: R`def save_lines(path, lines):
    pass

def load_lines(path):
    pass
`,
      tests: [
        ['(save_lines("t_a.txt", ["x", "y z"]) or load_lines("t_a.txt")) == ["x", "y z"]', 'round trip'],
        ['(save_lines("t_b.txt", ["x", "y z"]) or readfile("t_b.txt")) == "x\\ny z\\n"', 'file text is exact'],
        ['(save_lines("t_c.txt", []) or load_lines("t_c.txt")) == []', 'empty list'], ['"with " in src', 'uses with'],
      ],
      hints: [R`Write: <code>f.write(line + "\n")</code> for each line.`, R`Read: <code>line.rstrip("\n")</code> or <code>f.read().splitlines()</code>.`],
      sol: R`def save_lines(path, lines):
    with open(path, "w") as f:
        for line in lines:
            f.write(line + "\n")

def load_lines(path):
    with open(path) as f:
        return f.read().splitlines()`,
    }),
    B.ex({
      id: 'file-count', title: 'count_words_in_file',
      prompt: R`Write <code>count_words_in_file(path)</code> returning the number of whitespace-separated words in the file.`,
      starter: R`def count_words_in_file(path):
    pass
`,
      tests: [
        ['(writefile("t1.txt", "a b\\nc\\n") or count_words_in_file("t1.txt")) == 3', 'three words over two lines'],
        ['(writefile("t2.txt", "") or count_words_in_file("t2.txt")) == 0', 'empty file'],
        ['(writefile("t3.txt", "  x   y \\n\\n\\nz") or count_words_in_file("t3.txt")) == 3', 'messy whitespace'],
      ],
      hints: [R`<code>f.read().split()</code> already ignores all whitespace runs.`],
      sol: R`def count_words_in_file(path):
    with open(path) as f:
        return len(f.read().split())`,
    }),
    B.ex({
      id: 'file-json', title: 'save_json / load_json',
      prompt: R`Write <code>save_json(path, data)</code> and <code>load_json(path)</code> using the <code>json</code> module. Nested dicts, lists and None must survive the round trip.`,
      starter: R`import json

def save_json(path, data):
    pass

def load_json(path):
    pass
`,
      tests: [
        ['(lambda d: (save_json("t.json", d), load_json("t.json"))[1] == d)({"a": [1, 2], "b": {"c": None}})', 'round trip'],
        ['__import__("json").loads(readfile("t.json")) == {"a": [1, 2], "b": {"c": None}}', 'file holds valid JSON'],
      ],
      hints: [R`<code>json.dump(data, f)</code> and <code>json.load(f)</code> work directly with file handles.`],
      sol: R`import json

def save_json(path, data):
    with open(path, "w") as f:
        json.dump(data, f)

def load_json(path):
    with open(path) as f:
        return json.load(f)`,
    }),
    B.ex({
      id: 'file-top', title: 'top_n (with ties)',
      prompt: R`Write <code>top_n(text, n)</code>: the n most frequent lowercase words as a list of <code>(word, count)</code>, most frequent first; <b>ties alphabetical</b>. <code>Counter.most_common</code> alone leaves ties in insertion order, so you must sort explicitly.`,
      starter: R`from collections import Counter

def top_n(text, n):
    pass
`,
      tests: [
        ['top_n("b a b a c", 2) == [("a", 2), ("b", 2)]', 'tie → alphabetical'], ['top_n("x y x", 1) == [("x", 2)]', 'n = 1'],
        ['top_n("A a B", 2) == [("a", 2), ("b", 1)]', 'case-insensitive'], ['top_n("", 3) == []', 'empty'],
      ],
      hints: [R`Sort the items of the Counter with a key like <code>(-count, word)</code>: negating the count flips just that part.`],
      sol: R`from collections import Counter

def top_n(text, n):
    counts = Counter(text.lower().split())
    ranked = sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))
    return ranked[:n]`,
    }),
    B.recall('file-r1', R`Why use <code>with open(...)</code> instead of calling <code>close()</code> yourself?`, R`Output is buffered and only guaranteed on disk after close/flush; <code>with</code> closes the file even if an exception occurs, so data isn't lost and OS resources aren't leaked.`),
    B.recall('file-r2', R`Why does a tuple come back from JSON as a list?`, R`JSON has no tuple type, only arrays; the format can't express the distinction, so loading yields a list.`),
  ],
});
