/* UNIT 7: LEVEL UP — Python's power tools (arguments, generators, decorators, inheritance/protocols, specs) */
LESSONS.push({
  id: 'args', unit: 7, title: 'Arguments in depth',
  q: 'How can one function accept any number of arguments, and why does Python let you NAME them at the call site?',
  blocks: [
    B.p(R`Arguments can be passed <b>by position</b> (<code>f(1, 2)</code>) or <b>by keyword</b> (<code>f(a=1, b=2)</code>). A function can collect <i>extra</i> positional arguments into a tuple with <code>*args</code> and extra keyword arguments into a dict with <code>**kwargs</code>. The same stars at the <i>call</i> site do the reverse: they <b>unpack</b> a sequence or dict into separate arguments. Parameters written after a bare <code>*</code> can only be given by keyword.`),
    B.demo(R`def show(a, *args, sep="-", **kw):
    print(a, args, sep, kw)

show(1)
show(1, 2, 3)
show(1, 2, sep="+", color="red")
nums = [4, 5]
opts = {"sep": "/", "x": 9}
show(0, *nums, **opts)
print(*nums, sep=" | ")`, { note: 'TRACE the last two calls and watch what a, args and kw become.' }),
    B.pred({
      id: 'args-p1', q: 'What does this print?',
      code: R`def f(a, *args, **kw):
    print(a, args, kw)

f(1, 2, 3, x=4)`,
      opts: ['1 (2, 3) {\'x\': 4}', '1 [2, 3] {x: 4}', '1 2 3 4', 'TypeError'], ans: 0,
      why: R`<code>a</code> takes the first positional value. <code>*args</code> gathers the rest into a <b>tuple</b> (<code>(2, 3)</code>). <code>**kw</code> gathers unmatched keywords into a <b>dict</b>. The names <code>args</code>/<code>kw</code> are only convention; the stars do the work.`,
    }),
    B.pred({
      id: 'args-p2', q: 'What happens?',
      code: R`def g(a, b):
    return a + b

print(g(1, a=2))`,
      opts: ['3', 'TypeError: got multiple values for argument "a"', '2', 'NameError'], ans: 1,
      why: R`The positional <code>1</code> already filled <code>a</code>; then <code>a=2</code> tries to fill it again. Python matches positional arguments first, then keywords, and refuses to guess when they collide.`,
    }),
    B.why(R`<b>Why keywords at all?</b> Compare <code>connect("db", 5, True)</code> with <code>connect("db", timeout=5, retry=True)</code>: the second documents itself at the call site, and survives a parameter being added in the middle. <b>Why <code>*args, **kwargs</code>?</b> They let a function <i>forward</i> whatever it receives without knowing the details: the basis of wrappers and decorators (next lessons). Remember the default-argument trap from lesson 12: defaults are evaluated once, so never use a mutable default.`),
    B.ex({
      id: 'args-mean', title: 'mean_of(*nums)',
      prompt: R`Write <code>mean_of(*nums)</code> returning the mean of however many numbers are passed. Passing none raises <code>ValueError</code>.`,
      starter: R`def mean_of(*nums):
    pass
`,
      tests: [
        ['mean_of(1, 2, 3) == 2', 'three numbers'], ['mean_of(5) == 5', 'one number'], ['mean_of(1, 2) == 1.5', 'float result'],
        ['raises(mean_of) == "ValueError"', 'no arguments'], ['mean_of(*[2, 4, 6]) == 4', 'unpacking a list at the call'],
      ],
      hints: [R`Inside the function <code>nums</code> is an ordinary tuple.`],
      sol: R`def mean_of(*nums):
    if not nums:
        raise ValueError("need at least one number")
    return sum(nums) / len(nums)`,
    }),
    B.ex({
      id: 'args-merge', title: 'merge_dicts(*dicts)',
      prompt: R`Write <code>merge_dicts(*dicts)</code> returning a NEW dict combining all the dicts; when keys repeat, the <b>later</b> dict wins. The inputs must not be modified. No arguments gives <code>{}</code>.`,
      starter: R`def merge_dicts(*dicts):
    pass
`,
      tests: [
        ['merge_dicts({"a": 1}, {"a": 2, "b": 3}) == {"a": 2, "b": 3}', 'later wins'], ['merge_dicts() == {}', 'none'],
        ['(lambda x: (merge_dicts(x, {"z": 1}), x)[1])({"a": 1}) == {"a": 1}', 'input unchanged'], ['merge_dicts({"a": 1}, {"b": 2}, {"a": 3}) == {"a": 3, "b": 2}', 'three dicts'],
      ],
      hints: [R`Start from an empty dict and <code>.update()</code> it with each argument in order.`],
      sol: R`def merge_dicts(*dicts):
    out = {}
    for d in dicts:
        out.update(d)
    return out`,
    }),
    B.ex({
      id: 'args-tag', title: 'make_tag',
      prompt: R`Write <code>make_tag(name, *children, **attrs)</code> building an HTML string. <code>make_tag("a", "hi", href="x")</code> → <code>'&lt;a href="x"&gt;hi&lt;/a&gt;'</code>. Children are concatenated in order; attributes appear in the order given; with no attributes there is no extra space.`,
      starter: R`def make_tag(name, *children, **attrs):
    pass
`,
      tests: [
        [R`make_tag("a", "hi", href="x") == '<a href="x">hi</a>'`, 'one attribute'], ['make_tag("p", "x") == "<p>x</p>"', 'no attributes'],
        [R`make_tag("div", "a", "b", id="i", cls="c") == '<div id="i" cls="c">ab</div>'`, 'two children, two attrs'], ['make_tag("br") == "<br></br>"', 'no children'],
      ],
      hints: [R`Build the attribute text from <code>attrs.items()</code>, each as <code> key="value"</code>, with a leading space.`],
      sol: R`def make_tag(name, *children, **attrs):
    attr_text = "".join(f' {k}="{v}"' for k, v in attrs.items())
    return f"<{name}{attr_text}>{''.join(children)}</{name}>"`,
    }),
    B.ex({
      id: 'args-logged', title: 'call_logged (forwarding)',
      prompt: R`Write <code>call_logged(f, *args, **kwargs)</code> that calls <code>f</code> with the same arguments and returns a pair <code>(result, description)</code>, where description looks like a call: <code>"max(3, 9, 4)"</code>, <code>"sorted([3, 1], reverse=True)"</code>. Use <code>repr</code> of each argument and <code>f.__name__</code>.`,
      starter: R`def call_logged(f, *args, **kwargs):
    pass
`,
      tests: [
        ['call_logged(max, 3, 9, 4) == (9, "max(3, 9, 4)")', 'positional'], ['call_logged(pow, 2, 5) == (32, "pow(2, 5)")', 'pow'],
        ['call_logged(sorted, [3, 1], reverse=True) == ([3, 1], "sorted([3, 1], reverse=True)")', 'keyword argument'],
        ['call_logged(len, "abc") == (3, "len(\'abc\')")', 'strings use repr'],
      ],
      hints: [R`Forward with <code>f(*args, **kwargs)</code>.`, R`Parts: <code>[repr(a) for a in args]</code> plus <code>[f"{k}={v!r}" for k, v in kwargs.items()]</code>, joined with <code>", "</code>.`],
      sol: R`def call_logged(f, *args, **kwargs):
    result = f(*args, **kwargs)
    parts = [repr(a) for a in args] + [f"{k}={v!r}" for k, v in kwargs.items()]
    return result, f"{f.__name__}({', '.join(parts)})"`,
    }),
    B.recall('args-r1', R`What do <code>*args</code> and <code>**kwargs</code> collect, and what do the same stars do at a call site?`, R`In a definition: *args gathers extra positional arguments into a tuple, **kwargs gathers extra keyword arguments into a dict. In a call: *seq unpacks a sequence into positional arguments and **mapping unpacks a dict into keyword arguments.`),
    B.recall('args-r2', R`Why are keyword arguments good API design?`, R`They make calls self-documenting and robust: order mistakes disappear and new parameters can be added without breaking existing calls.`),
  ],
});

LESSONS.push({
  id: 'generators', unit: 7, title: 'Iterators & generators',
  q: 'How can a program process a billion items while holding only ONE of them in memory?',
  blocks: [
    B.p(R`A <b>for</b> loop (lesson 6) works on anything <b>iterable</b>. Under the hood it calls <code>iter()</code> to get an <b>iterator</b>, then <code>next()</code> repeatedly until <code>StopIteration</code>. A <b>generator function</b> is the easiest way to write an iterator: use <code>yield</code> instead of <code>return</code>. Each <code>yield</code> hands back one value and <b>pauses</b> the function, remembering exactly where it was and all its local variables, until the next value is requested.`),
    B.demo(R`def count_to(n):
    print("starting")
    i = 1
    while i <= n:
        yield i
        i += 1
    print("done")

g = count_to(3)
print("created")
print(next(g))
print(next(g))
print(list(g))`, { note: 'TRACE it. Notice that nothing runs at creation, and how the frame pauses at each yield.' }),
    B.pred({
      id: 'gen-p1', q: 'What does this print, in order?',
      code: R`def count():
    print("start")
    yield 1
    print("middle")
    yield 2

g = count()
print("created")
print(next(g))`,
      opts: ['start, created, 1', 'created, start, 1', 'created, 1', 'start, middle, created, 1'], ans: 1,
      why: R`Calling a generator function runs <b>none</b> of its body; it just builds a generator object. The body starts running at the first <code>next()</code>, and stops at the first <code>yield</code>, so "middle" hasn't happened. This is <b>lazy evaluation</b>: work is done only when a value is demanded.`,
    }),
    B.pred({
      id: 'gen-p2', q: 'What does this print?',
      code: R`g = (x * x for x in range(3))
print(list(g), list(g))`,
      opts: ['[0, 1, 4] [0, 1, 4]', '[0, 1, 4] []', '[] []', 'An error'], ans: 1,
      why: R`A generator is <b>one-shot</b>: values are produced as they are consumed and are not stored. The second <code>list(g)</code> finds it exhausted. To reuse values, store them in a list, or call the generator function again for a fresh generator.`,
    }),
    B.demo(R`import sys
big_list = [i for i in range(100000)]
big_gen = (i for i in range(100000))
print(sys.getsizeof(big_list) > 100 * sys.getsizeof(big_gen))
print(sum(i * i for i in range(10**6)))`, { title: 'The memory difference', note: 'The generator stores the recipe, not the values.' }),
    B.why(R`<b>Why generators exist.</b> A list of a billion numbers needs gigabytes; a generator of the same numbers needs a few hundred bytes because only the current state exists. They also allow <b>infinite</b> sequences (you take only as many as you need), and they let you <b>pipeline</b>: <code>read lines → filter → transform → sum</code> without ever building the intermediate lists. The price: no indexing, no <code>len()</code>, single pass. The <code>itertools</code> module (<code>islice</code>, <code>count</code>, <code>chain</code>, <code>groupby</code>…) is a toolbox of lazy building blocks.`),
    B.ex({
      id: 'gen-take', title: 'take(n, iterable)',
      prompt: R`Write <code>take(n, iterable)</code> returning a LIST of the first <code>n</code> items. It must work on infinite iterables, so don't try to convert the whole thing to a list first.`,
      starter: R`def take(n, iterable):
    pass
`,
      tests: [
        ['take(5, __import__("itertools").count(10)) == [10, 11, 12, 13, 14]', 'infinite input'], ['take(0, [1, 2]) == []', 'zero'], ['take(3, [1, 2]) == [1, 2]', 'fewer than n available'],
        ['take(2, "abc") == ["a", "b"]', 'any iterable'],
      ],
      hints: [R`Loop with <code>for</code> and <code>break</code> after n items, or use <code>itertools.islice</code>.`],
      sol: R`def take(n, iterable):
    out = []
    if n <= 0:
        return out
    for item in iterable:
        out.append(item)
        if len(out) == n:
            break
    return out`,
    }),
    B.ex({
      id: 'gen-fib', title: 'fib_gen (infinite)',
      prompt: R`Write a generator function <code>fib_gen()</code> that yields the Fibonacci numbers 0, 1, 1, 2, 3, 5, … forever.`,
      starter: R`def fib_gen():
    pass
`,
      tests: [
        ['list(__import__("itertools").islice(fib_gen(), 10)) == [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]', 'first ten'],
        ['__import__("inspect").isgeneratorfunction(fib_gen)', 'is a generator function (uses yield)'],
        ['(lambda g: (next(g), next(g), next(g))[2])(fib_gen()) == 1', 'works step by step'], ['list(__import__("itertools").islice(fib_gen(), 1)) == [0]', 'first one'],
      ],
      hints: [R`Keep two variables <code>a, b = 0, 1</code>; <code>yield a</code>; then <code>a, b = b, a + b</code> inside <code>while True</code>.`],
      sol: R`def fib_gen():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b`,
    }),
    B.ex({
      id: 'gen-chunks', title: 'chunks',
      prompt: R`Write a generator <code>chunks(items, n)</code> yielding successive lists of length n (the last may be shorter). <code>list(chunks([1,2,3,4,5], 2))</code> → <code>[[1,2],[3,4],[5]]</code>.`,
      starter: R`def chunks(items, n):
    pass
`,
      tests: [
        ['list(chunks([1, 2, 3, 4, 5], 2)) == [[1, 2], [3, 4], [5]]', 'uneven'], ['list(chunks([], 3)) == []', 'empty'], ['list(chunks([1, 2, 3], 3)) == [[1, 2, 3]]', 'exact'],
        ['__import__("inspect").isgeneratorfunction(chunks)', 'is lazy (a generator)'],
      ],
      hints: [R`<code>for i in range(0, len(items), n):</code> then <code>yield items[i:i + n]</code>.`],
      sol: R`def chunks(items, n):
    for i in range(0, len(items), n):
        yield items[i:i + n]`,
    }),
    B.ex({
      id: 'gen-running', title: 'running_total (a pipeline stage)',
      prompt: R`Write a generator <code>running_total(numbers)</code> that takes any iterable of numbers and yields the cumulative sums: <code>1, 2, 3, 4</code> → <code>1, 3, 6, 10</code>. It must also work on an infinite input.`,
      starter: R`def running_total(numbers):
    pass
`,
      tests: [
        ['list(running_total([1, 2, 3, 4])) == [1, 3, 6, 10]', 'finite'], ['list(running_total([])) == []', 'empty'],
        ['list(__import__("itertools").islice(running_total(__import__("itertools").count(1)), 4)) == [1, 3, 6, 10]', 'infinite input'],
        ['__import__("inspect").isgeneratorfunction(running_total)', 'is a generator function'],
      ],
      hints: [R`Keep a <code>total</code> variable outside the loop; <code>yield total</code> after each addition.`],
      sol: R`def running_total(numbers):
    total = 0
    for x in numbers:
        total += x
        yield total`,
    }),
    B.recall('gen-r1', R`What does <code>yield</code> do that <code>return</code> doesn't?`, R`It hands back a value but keeps the function's frame alive (paused), so the next request resumes right after the yield with all locals intact. return ends the function for good.`),
    B.recall('gen-r2', R`Give two reasons to use a generator instead of a list.`, R`Memory: only one item exists at a time. Laziness: you can model infinite or very large sequences and stop whenever you want, and you can chain stages into a pipeline without building intermediate lists.`),
  ],
});

LESSONS.push({
  id: 'decorators', unit: 7, title: 'Decorators',
  q: 'How do you add behaviour to many functions without touching any of them?',
  blocks: [
    B.p(R`Lesson 13 showed that functions are values and closures remember variables. A <b>decorator</b> is just a function that takes a function and returns a (usually wrapped) function. <code>@deco</code> above a <code>def</code> is shorthand for <code>f = deco(f)</code>. It is the build-up: <b>(1)</b> write a wrapper by hand, <b>(2)</b> replace the original name with it, <b>(3)</b> let <code>@</code> do step 2 for you.`),
    B.demo(R`def shout(f):
    def wrapper(*args, **kwargs):
        return f(*args, **kwargs).upper()
    return wrapper

def hi(name):
    return "hi " + name

hi = shout(hi)            # what @shout does for you
print(hi("ada"))

@shout
def bye(name):
    return "bye " + name
print(bye("bob"))`, { note: 'TRACE it and watch hi get re-pointed at the wrapper.' }),
    B.pred({
      id: 'deco-p1', q: 'What does the last line print?',
      code: R`def shout(f):
    def wrapper(*a):
        return f(*a).upper()
    return wrapper

@shout
def hi(n):
    return "hi " + n

print(hi("ada"), hi.__name__)`,
      opts: ['hi ada hi', 'HI ADA hi', 'HI ADA wrapper', 'hi ada wrapper'], ans: 2,
      why: R`The name <code>hi</code> now refers to <code>wrapper</code>, so the result is shouted AND the function's identity is the wrapper's. Debuggers, docs and tracebacks would all say "wrapper". The fix is <code>functools.wraps(f)</code> applied to the wrapper: it copies <code>__name__</code> and <code>__doc__</code> over.`,
    }),
    B.pred({
      id: 'deco-p2', q: 'What does this print?',
      code: R`def tag(t):
    def deco(f):
        def w():
            return f"<{t}>{f()}</{t}>"
        return w
    return deco

@tag("b")
@tag("i")
def x():
    return "hi"

print(x())`,
      opts: ['<i><b>hi</b></i>', '<b><i>hi</i></b>', '<b>hi</b>', '<i>hi</i>'], ans: 1,
      why: R`Stacked decorators apply bottom-up: <code>x = tag("b")(tag("i")(x))</code>. The inner one (<code>i</code>) wraps first, so <code>b</code> ends up outside. A decorator that takes its own arguments (<code>tag("b")</code>) is a <b>factory</b>: a function that returns the actual decorator, hence the three nested levels.`,
    }),
    B.why(R`<b>Why decorators?</b> Some concerns cut across many functions: timing, logging, caching, retrying, permission checks. Copy-pasting that code into every function mixes it with the real logic. A decorator keeps it in <b>one place</b>, applied by a single line, and removable by deleting that line. Real examples you'll meet: <code>@functools.cache</code>, <code>@property</code>, <code>@staticmethod</code>, <code>@dataclass</code>, and web frameworks' <code>@app.route("/")</code>.`),
    B.ex({
      id: 'deco-counted', title: 'counted',
      prompt: R`Write decorator <code>counted(f)</code>: every call is forwarded to f (all arguments, and its return value is returned), and the wrapper keeps a counter in an attribute <code>calls</code>. Keep the original name with <code>functools.wraps</code>.`,
      starter: R`import functools

def counted(f):
    pass
`,
      tests: [
        ['(lambda f: (f(1), f(2), f.calls)[2])(counted(lambda x: x)) == 2', 'counts calls'], ['counted(lambda a, b=1: a + b)(2, b=5) == 7', 'forwards args and keywords'],
        ['counted(len).__name__ == "len"', 'keeps the name'], ['counted(lambda: 0).calls == 0', 'starts at zero'],
      ],
      hints: [R`Set <code>wrapper.calls = 0</code> after defining wrapper; increment <code>wrapper.calls += 1</code> inside it. Functions are objects, so they can hold attributes.`],
      sol: R`import functools

def counted(f):
    @functools.wraps(f)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return f(*args, **kwargs)
    wrapper.calls = 0
    return wrapper`,
    }),
    B.ex({
      id: 'deco-memo', title: 'memoize',
      prompt: R`Write decorator <code>memoize(f)</code> that caches results by the call's positional arguments (assume hashable), so <code>f</code> runs at most once per distinct argument tuple. (Lesson 14's memo dict, packaged once for every function.)`,
      starter: R`def memoize(f):
    pass
`,
      tests: [
        ['(lambda calls: (lambda g: (g(3), g(3), g(4), len(calls))[3])(memoize(lambda x: calls.append(x) or x * 2)))([]) == 2', 'f runs once per distinct argument'],
        ['memoize(lambda a, b: a + b)(2, 3) == 5', 'multiple args'], ['(lambda g: g(5) == 10 and g(5) == 10)(memoize(lambda x: x * 2))', 'returns the cached value'],
      ],
      hints: [R`A dict in the enclosing scope: <code>cache = {}</code>. The key is the args tuple.`],
      sol: R`def memoize(f):
    cache = {}
    def wrapper(*args):
        if args not in cache:
            cache[args] = f(*args)
        return cache[args]
    return wrapper`,
    }),
    B.ex({
      id: 'deco-retry', title: 'retry(times) (a decorator factory)',
      prompt: R`Write <code>retry(times)</code> returning a decorator. The decorated function is called up to <code>times</code> times: if it raises, try again; if it succeeds return its value; if every attempt fails, re-raise the last exception.`,
      starter: R`import functools

def retry(times):
    pass
`,
      tests: [
        ['retry(3)(script(ValueError(), ValueError(), "ok"))() == "ok"', 'succeeds on the third try'], ['raises(retry(2)(script(ValueError(), ValueError(), "ok"))) == "ValueError"', 'gives up after 2'],
        ['(lambda s: (retry(5)(s)(), s.calls)[1])(script("fine")) == 1', 'no retry when it works'], ['retry(2)(lambda a, b=0: a + b)(1, b=2) == 3', 'forwards arguments'],
      ],
      hints: [R`Three levels: <code>retry(times)</code> → <code>decorator(f)</code> → <code>wrapper(*args, **kwargs)</code>.`, R`In the wrapper: loop <code>times</code> times, <code>try: return f(...)</code>, <code>except Exception as e: last = e</code>; after the loop <code>raise last</code>.`],
      sol: R`import functools

def retry(times):
    def decorator(f):
        @functools.wraps(f)
        def wrapper(*args, **kwargs):
            last = None
            for _ in range(times):
                try:
                    return f(*args, **kwargs)
                except Exception as e:
                    last = e
            raise last
        return wrapper
    return decorator`,
    }),
    B.ex({
      id: 'deco-positive', fix: true, title: 'Fix: the guard that forgets its arguments',
      prompt: R`<code>positive_args</code> should raise <code>ValueError</code> if any positional argument is <code>&lt;= 0</code>, otherwise call the function normally. The version below only works for one-argument functions, and loses the result. Fix it.`,
      starter: R`def positive_args(f):
    def wrapper(x):
        if x <= 0:
            raise ValueError("must be positive")
        f(x)
    return wrapper
`,
      tests: [
        ['positive_args(lambda a, b: a + b)(1, 2) == 3', 'two arguments and a return value'], ['raises(positive_args(lambda a: a), -1) == "ValueError"', 'rejects -1'],
        ['raises(positive_args(lambda a, b: a + b), 5, 0) == "ValueError"', 'checks every positional arg'], ['positive_args(lambda *a: sum(a))(1, 2, 3) == 6', 'any number of arguments'],
      ],
      hints: [R`The wrapper must accept whatever f accepts: <code>*args, **kwargs</code>. And a wrapper that doesn't <code>return</code> produces <code>None</code>.`],
      sol: R`def positive_args(f):
    def wrapper(*args, **kwargs):
        if any(a <= 0 for a in args):
            raise ValueError("must be positive")
        return f(*args, **kwargs)
    return wrapper`,
    }),
    B.recall('deco-r1', R`What does <code>@deco</code> above <code>def f</code> actually do?`, R`It runs <code>f = deco(f)</code> right after the function is defined, so the name f now refers to whatever deco returned (typically a wrapper that calls the original).`),
    B.recall('deco-r2', R`Why does a wrapper take <code>*args, **kwargs</code>, and why use <code>functools.wraps</code>?`, R`So it can forward any call signature to the wrapped function without knowing it. wraps copies the original's name and docstring onto the wrapper so debugging, help() and tracebacks stay truthful.`),
  ],
});

LESSONS.push({
  id: 'inherit', unit: 7, title: 'Inheritance & protocols',
  q: 'How can different kinds of objects be used interchangeably, and how do you make YOUR objects work with len(), +, ==, and for?',
  blocks: [
    B.p(R`A class can <b>inherit</b> from another: <code>class Square(Shape)</code> gets everything <code>Shape</code> has and may <b>override</b> methods; <code>super()</code> calls the parent's version. But Python's deeper idea is <b>duck typing</b>: "if it walks like a duck and quacks like a duck…" Code cares about what an object <i>can do</i> (has a <code>.speak()</code>), not what class it is. And operators and built-ins are themselves just calls to special <b>dunder methods</b> (<code>__len__</code>, <code>__add__</code>, <code>__eq__</code>, <code>__iter__</code>…): implement them and your objects join the language.`),
    B.demo(R`class Animal:
    def __init__(self, name):
        self.name = name
    def speak(self):
        return "..."
    def intro(self):
        return f"{self.name} says {self.speak()}"

class Dog(Animal):
    def speak(self):
        return "woof"

class Robot:                 # not an Animal at all
    name = "R2"
    def speak(self):
        return "beep"

for thing in (Animal("generic"), Dog("rex"), Robot()):
    print(thing.name, "->", thing.speak())
print(Dog("rex").intro())`, { note: 'Robot is not an Animal, but it works wherever only .speak() is needed. That is duck typing.' }),
    B.pred({
      id: 'inh-p1', q: 'What does this print?',
      code: R`class A:
    def hi(self):
        return "A"

class B(A):
    def hi(self):
        return "B" + super().hi()

print(B().hi())`,
      opts: ['A', 'B', 'BA', 'AB'], ans: 2,
      why: R`<code>B.hi</code> overrides <code>A.hi</code>, but calls the parent's version through <code>super()</code> and extends it. Overriding replaces; <code>super()</code> lets you build on what you replaced.`,
    }),
    B.pred({
      id: 'inh-p2', q: 'What does this print?',
      code: R`from dataclasses import dataclass

@dataclass
class P:
    x: int
    y: int

print(P(1, 2) == P(1, 2), P(1, 2))`,
      opts: ['False P(x=1, y=2)', 'True P(x=1, y=2)', 'True <P object>', 'TypeError'], ans: 1,
      why: R`<code>@dataclass</code> reads the annotated fields and <b>writes</b> <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code> for you (the same boilerplate you hand-wrote for Point in lesson 22). Great for classes that mostly hold data.`,
    }),
    B.why(R`<b>Inheritance vs composition.</b> Inheritance models "is-a" (a Dog is an Animal) and couples the child tightly to its parent: change the parent and every child feels it. Composition models "has-a" (a Car has an Engine) and is usually more flexible. A good rule: <b>prefer composition; inherit when the is-a relationship is real</b> and you want to share behaviour or override it. <b>Why dunder methods?</b> <code>len(x)</code> calls <code>x.__len__()</code>; <code>a + b</code> calls <code>a.__add__(b)</code>; <code>for i in x</code> calls <code>x.__iter__()</code>. Python's built-ins don't know your class: they just ask for the protocol method, so any class that provides it works everywhere.`),
    B.ex({
      id: 'inh-shapes', title: 'Shapes',
      prompt: R`Write class <code>Shape</code> whose <code>area()</code> raises <code>NotImplementedError</code>; <code>Circle(r)</code> and <code>Square(side)</code> inherit from it and override <code>area()</code> (use <code>3.14159</code> for pi). Write <code>total_area(shapes)</code> that sums <code>area()</code> over any list of shapes.`,
      starter: R`class Shape:
    pass

class Circle(Shape):
    pass

class Square(Shape):
    pass

def total_area(shapes):
    pass
`,
      tests: [
        ['abs(Circle(1).area() - 3.14159) < 1e-9', 'circle area'], ['Square(3).area() == 9', 'square area'], ['raises(Shape().area) == "NotImplementedError"', 'base class is abstract'],
        ['total_area([Square(2), Square(3)]) == 13', 'total of squares'], ['isinstance(Square(1), Shape) and isinstance(Circle(1), Shape)', 'real subclasses'], ['total_area([]) == 0', 'empty list'],
      ],
      hints: [R`<code>raise NotImplementedError</code> in the base class means "subclasses must provide this".`],
      sol: R`class Shape:
    def area(self):
        raise NotImplementedError

class Circle(Shape):
    def __init__(self, r):
        self.r = r
    def area(self):
        return 3.14159 * self.r ** 2

class Square(Shape):
    def __init__(self, side):
        self.side = side
    def area(self):
        return self.side ** 2

def total_area(shapes):
    return sum(s.area() for s in shapes)`,
    }),
    B.ex({
      id: 'inh-vector', title: 'Vector (operators)',
      prompt: R`Write class <code>Vector(*components)</code> supporting: <code>repr</code> → <code>"Vector(1, 2)"</code>; <code>==</code> by components; <code>+</code> with another Vector (<code>ValueError</code> if the sizes differ); <code>*</code> by a number (<code>Vector(1,2)*3 == Vector(3,6)</code>); and <code>len(v)</code> = number of components.`,
      starter: R`class Vector:
    def __init__(self, *components):
        self.components = tuple(components)
`,
      tests: [
        ['repr(Vector(1, 2)) == "Vector(1, 2)"', 'repr'], ['Vector(1, 2) + Vector(3, 4) == Vector(4, 6)', 'addition'], ['Vector(1, 2) * 3 == Vector(3, 6)', 'scalar multiplication'],
        ['len(Vector(1, 2, 3)) == 3', 'len'], ['raises(lambda: Vector(1, 2) + Vector(1)) == "ValueError"', 'size mismatch'], ['Vector(1, 2) != Vector(2, 1)', 'inequality'],
      ],
      hints: [R`Dunder names: <code>__repr__</code>, <code>__eq__</code>, <code>__add__</code>, <code>__mul__</code>, <code>__len__</code>.`, R`Build new vectors with <code>Vector(*new_components)</code>.`],
      sol: R`class Vector:
    def __init__(self, *components):
        self.components = tuple(components)
    def __repr__(self):
        return "Vector(" + ", ".join(map(str, self.components)) + ")"
    def __eq__(self, other):
        return isinstance(other, Vector) and self.components == other.components
    def __add__(self, other):
        if len(self) != len(other):
            raise ValueError("size mismatch")
        return Vector(*(a + b for a, b in zip(self.components, other.components)))
    def __mul__(self, k):
        return Vector(*(a * k for a in self.components))
    def __len__(self):
        return len(self.components)`,
    }),
    B.ex({
      id: 'inh-countdown', title: 'Countdown (an iterable class)',
      prompt: R`Write class <code>Countdown(n)</code> so that <code>list(Countdown(3))</code> is <code>[3, 2, 1]</code>. Implement <code>__iter__</code> (a generator method is the easiest way). It must be re-iterable: looping over the same object twice gives the same values both times.`,
      starter: R`class Countdown:
    def __init__(self, n):
        self.n = n
`,
      tests: [
        ['list(Countdown(3)) == [3, 2, 1]', 'basic'], ['(lambda c: list(c) == list(c) == [2, 1])(Countdown(2))', 're-iterable'], ['sum(Countdown(4)) == 10', 'works with sum'],
        ['list(Countdown(0)) == []', 'zero'], ['max(Countdown(5)) == 5', 'works with max'],
      ],
      hints: [R`<code>def __iter__(self):</code> with a loop that <code>yield</code>s. Each call creates a fresh generator, which is why it is re-iterable.`],
      sol: R`class Countdown:
    def __init__(self, n):
        self.n = n
    def __iter__(self):
        for i in range(self.n, 0, -1):
            yield i`,
    }),
    B.ex({
      id: 'inh-student', title: 'A dataclass',
      prompt: R`Using <code>@dataclass</code>, write <code>Student</code> with fields <code>name: str</code> and <code>grades: list</code> (default: a NEW empty list per student), plus a method <code>average()</code> (0.0 when there are no grades).`,
      starter: R`from dataclasses import dataclass, field

class Student:
    pass
`,
      tests: [
        ['Student("a").grades == []', 'default empty list'], ['Student("a").grades is not Student("b").grades', 'defaults not shared'], ['Student("a", [1, 3]).average() == 2', 'average'],
        ['Student("a").average() == 0.0', 'no grades'], ['Student("a", [1]) == Student("a", [1])', 'equality for free'], ['repr(Student("a")) == "Student(name=\'a\', grades=[])"', 'repr for free'],
      ],
      hints: [R`A mutable default must use <code>field(default_factory=list)</code> (the same trap as lesson 12; dataclasses refuse a plain <code>= []</code>).`],
      sol: R`from dataclasses import dataclass, field

@dataclass
class Student:
    name: str
    grades: list = field(default_factory=list)

    def average(self):
        return sum(self.grades) / len(self.grades) if self.grades else 0.0`,
    }),
    B.recall('inh-r1', R`What is duck typing, and how is it different from inheritance?`, R`Duck typing: code only requires that an object provides the needed methods, regardless of its class. Inheritance is a formal is-a relationship that shares and overrides behaviour. Duck typing needs no common ancestor.`),
    B.recall('inh-r2', R`How does <code>len(x)</code> know how to handle your class?`, R`len just calls x.__len__(). Python's built-ins and operators delegate to dunder protocol methods, so any class defining them integrates with the language.`),
  ],
});

LESSONS.push({
  id: 'specs', unit: 7, title: 'Specs, doctests & types',
  q: 'How do you write code so the EXAMPLES are the tests, and the signature tells the truth?',
  blocks: [
    B.p(R`Two of the repositories this course learned from share a habit: <b>show the behaviour as runnable examples</b>. A docstring can hold <code>&gt;&gt;&gt;</code> examples that Python's <code>doctest</code> module executes and checks, so documentation can never silently drift from reality. <b>Type hints</b> (<code>def f(x: int) -&gt; int</code>) record what a function expects and returns for readers and tools. And a good name beats a comment.`),
    B.demo(R`import doctest

def add(a: int, b: int) -> int:
    """Return a + b.

    >>> add(2, 3)
    5
    >>> add(-1, 1)
    0
    >>> add(1, 1)
    3
    """
    return a + b

doctest.run_docstring_examples(add, globals(), name="add")
print("(a failing example prints a report above; silence means all passed)")`, { note: 'The third example is wrong on purpose. Fix the 3 to a 2 and run again: silence = pass.' }),
    B.pred({
      id: 'spec-p1', q: 'What does this print?',
      code: R`def f(x: int) -> int:
    return x * 2

print(f("ab"))`,
      opts: ['TypeError: expected int', 'abab', 'ab', 'None'], ans: 1,
      why: R`Type hints are <b>not enforced at runtime</b>. Python ignores them when running; they are documentation for people and checkers (mypy, pyright, your editor). Enforcement, if you want it, comes from a tool run before the program, or from explicit checks. A hint that nothing checks is a promise, not a guarantee.`,
    }),
    B.pred({
      id: 'spec-p2', q: 'What does this raise?',
      code: R`balance = -5
assert balance >= 0, "balance went negative"`,
      opts: ['ValueError', 'AssertionError: balance went negative', 'Nothing: asserts are comments', 'TypeError'], ans: 1,
      why: R`<code>assert cond, msg</code> raises <code>AssertionError</code> when the condition is false. Use asserts for <b>"this can never happen unless my code is wrong"</b> (internal sanity checks). Use real exceptions (<code>ValueError</code>) for bad <i>input</i>: asserts can be switched off with <code>python -O</code>.`,
    }),
    B.why(R`<b>Why examples-as-tests?</b> An example is the shortest possible explanation <i>and</i> a test. Writing examples <b>before</b> the body (a lightweight "test-first" habit) forces you to decide what the function should do, including the awkward cases: empty input, negatives, the boundaries. If you can't write three examples, you don't yet know what you're building. This is how large open-source algorithm collections stay trustworthy with thousands of contributors: every function carries examples that CI runs on every change.`),
    B.ex({
      id: 'spec-leap', title: 'Make the docstring pass',
      spec: true,
      prompt: R`The docstring examples ARE the specification. Implement <code>is_leap</code> so that all of them pass. (The checker runs your docstring's examples as well as extra cases.)`,
      starter: R`def is_leap(year: int) -> bool:
    """Return True if year is a leap year.

    >>> is_leap(2024)
    True
    >>> is_leap(1900)
    False
    >>> is_leap(2000)
    True
    >>> is_leap(2023)
    False
    """
`,
      tests: [
        ['doctests(is_leap)[1] >= 4', 'keeps at least 4 docstring examples'], ['doctests(is_leap)[0] == 0', 'every docstring example passes'],
        ['is_leap(2100) is False and is_leap(1600) is True', 'extra cases: century rules'],
      ],
      hints: [R`Lesson 4's rule: divisible by 4, except centuries, unless divisible by 400.`],
      sol: R`def is_leap(year: int) -> bool:
    """Return True if year is a leap year.

    >>> is_leap(2024)
    True
    >>> is_leap(1900)
    False
    >>> is_leap(2000)
    True
    >>> is_leap(2023)
    False
    """
    return (year % 4 == 0 and year % 100 != 0) or year % 400 == 0`,
    }),
    B.ex({
      id: 'spec-slug', title: 'Infer the rule from the examples',
      spec: true,
      prompt: R`No written rule this time: work out what <code>clean_slug</code> does from its examples, then implement it. (Think: lowercase, what happens to runs of punctuation and spaces, what happens at the ends?)`,
      starter: R`def clean_slug(title: str) -> str:
    """
    >>> clean_slug("Hello, World!")
    'hello-world'
    >>> clean_slug("  Many   spaces  ")
    'many-spaces'
    >>> clean_slug("C++ & Python")
    'c-python'
    >>> clean_slug("---")
    ''
    """
`,
      tests: [
        ['doctests(clean_slug)[1] >= 4 and doctests(clean_slug)[0] == 0', 'every docstring example passes'], ['clean_slug("") == ""', 'empty'],
        ['clean_slug("Already-fine") == "already-fine"', 'hyphen kept'], ['clean_slug("a_b c") == "a-b-c"', 'underscore is not alphanumeric'], ['clean_slug("Python 3.12 Tips") == "python-3-12-tips"', 'digits kept, dot becomes a separator'],
      ],
      hints: [R`Everything that is not a letter or digit acts as a separator; separators collapse to ONE hyphen; no hyphens at the ends.`, R`<code>re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")</code>`],
      sol: R`import re

def clean_slug(title: str) -> str:
    """
    >>> clean_slug("Hello, World!")
    'hello-world'
    >>> clean_slug("  Many   spaces  ")
    'many-spaces'
    >>> clean_slug("C++ & Python")
    'c-python'
    >>> clean_slug("---")
    ''
    """
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")`,
    }),
    B.ex({
      id: 'spec-write', title: 'Write the spec yourself',
      spec: true,
      prompt: R`This function works, but it has no examples. Add <b>at least 3 correct <code>&gt;&gt;&gt;</code> examples</b> to its docstring, including the awkward cases (an even count, a single item, unsorted input). They must all pass.`,
      starter: R`def median(nums: list) -> float:
    """Return the middle value of a non-empty list of numbers."""
    s = sorted(nums)
    mid = len(s) // 2
    if len(s) % 2:
        return s[mid]
    return (s[mid - 1] + s[mid]) / 2
`,
      tests: [
        ['doctests(median)[1] >= 3', 'at least 3 docstring examples'], ['doctests(median)[0] == 0', 'every example passes'], ['src.count(">>>") >= 3', 'examples written with >>>'],
        ['median([3, 1, 2]) == 2 and median([1, 2, 3, 4]) == 2.5', 'the function still works'],
      ],
      hints: [R`Format: a line starting <code>&gt;&gt;&gt; median([1, 3, 2])</code> followed by the exact expected output line, e.g. <code>2</code>. A float prints as <code>2.5</code>.`],
      sol: R`def median(nums: list) -> float:
    """Return the middle value of a non-empty list of numbers.

    >>> median([3, 1, 2])
    2
    >>> median([1, 2, 3, 4])
    2.5
    >>> median([7])
    7
    """
    s = sorted(nums)
    mid = len(s) // 2
    if len(s) % 2:
        return s[mid]
    return (s[mid - 1] + s[mid]) / 2`,
    }),
    B.recall('spec-r1', R`Why are docstring examples better than a separate comment explaining behaviour?`, R`They are executable: doctest runs them, so if the code and the description drift apart the check fails. A comment can lie silently; an example cannot.`),
    B.recall('spec-r2', R`Do type hints stop you passing the wrong type? What do they do?`, R`No, Python doesn't enforce them at runtime. They document intent for readers and let tools like mypy/pyright (and editors) catch mismatches before the program runs.`),
  ],
});
