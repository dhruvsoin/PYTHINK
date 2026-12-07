/* Reference page data. Compact cheat sheet + "which tool for which job" atlas. */
window.REF = {
  cheats: [
    { t: 'Types & conversion', code: R`int("42")  float("3.5")  str(7)  bool(0)  list("ab")
type(x)              # what is it?
isinstance(x, int)   # is it that kind?
7 // 2  7 % 2  7 / 2  2 ** 10   # 3  1  3.5  1024
abs(-3)  round(2.567, 2)  divmod(17, 5)   # (3, 2)` },
    { t: 'Strings', code: R`s = "Hello, World"
s[0]  s[-1]  s[1:5]  s[::-1]       # index, last, slice, reversed
s.lower() s.upper() s.strip() s.title()
s.split(",")   ",".join(["a","b"])
s.replace("l", "L")  s.find("W")  s.startswith("He")
"o" in s       f"{name!r:>10} {x:.2f} {n:05d}"` },
    { t: 'Lists', code: R`a = [3, 1, 2]
a.append(4)  a.insert(0, 9)  a.extend([7, 8])
a.pop()  a.pop(0)  a.remove(1)     # mutate in place
a.sort()  a.reverse()               # return None!
sorted(a, key=len, reverse=True)    # new list
a[:]  a.copy()  list(a)             # shallow copies
len(a)  min(a)  max(a)  sum(a)  a.index(2)  a.count(2)` },
    { t: 'Dicts & sets', code: R`d = {"a": 1}
d["b"] = 2   d.get("z", 0)   "a" in d   del d["a"]
d.keys()  d.values()  d.items()   d.setdefault("k", [])
{k: v for k, v in pairs}
s = {1, 2, 3}  s.add(4)  s & t  s | t  s - t  s ^ t` },
    { t: 'Loops & comprehensions', code: R`for i in range(5): ...           # 0..4
for i, x in enumerate(items, start=1): ...
for a, b in zip(xs, ys): ...
while cond: ...   break   continue
[f(x) for x in xs if p(x)]
{x for x in xs}   {k: v for ...}   sum(x for x in xs)
any(...)  all(...)` },
    { t: 'Functions', code: R`def f(a, b=2, *args, **kwargs):
    """What it does."""
    return a + b
f(1)  f(1, b=5)  f(*[1, 2])
lambda x: x * 2
sorted(words, key=lambda w: (len(w), w))
from functools import cache` },
    { t: 'Errors', code: R`try:
    risky()
except (ValueError, KeyError) as e:
    print(e)
else:
    ...          # no exception
finally:
    ...          # always
raise ValueError("why")` },
    { t: 'Files & JSON', code: R`with open("f.txt") as f:
    text = f.read()      # or: for line in f:
with open("f.txt", "w") as f:
    f.write("hi\n")
import json
json.dumps(obj)  json.loads(text)
json.dump(obj, f)  json.load(f)` },
    { t: 'Classes', code: R`class P:
    def __init__(self, x):
        self.x = x
    def __repr__(self):
        return f"P({self.x})"
    def __eq__(self, o):
        return isinstance(o, P) and self.x == o.x
@property      # attribute-style access to a method
@dataclass     # from dataclasses: auto __init__/__repr__/__eq__` },
    { t: 'Common errors', code: R`SyntaxError     code is not valid Python (before running)
NameError       name not defined (yet / typo)
TypeError       wrong type for the operation
ValueError      right type, bad value: int("x")
IndexError      list position out of range
KeyError        dict key missing
AttributeError  object has no such attribute (often None)
RecursionError  no base case / too deep
ZeroDivisionError  ...` },
    { t: 'Generators & iterators', code: R`def count(start, step=1):
    while True:
        yield start          # pauses here, resumes on next()
        start += step
g = count(10, 2);  next(g)   # 10
(x * x for x in range(5))    # generator expression: lazy
iter(obj)  next(it, default)
from itertools import islice, chain, count, groupby
list(islice(count(), 5))     # take 5 from an infinite stream` },
    { t: 'Decorators & dataclasses', code: R`import functools
def deco(f):
    @functools.wraps(f)
    def wrapper(*args, **kwargs):
        return f(*args, **kwargs)
    return wrapper
@deco
def work(): ...
from dataclasses import dataclass, field
@dataclass
class P:
    x: int
    tags: list = field(default_factory=list)` },
    { t: 'Regex & dates', code: R`import re
re.findall(r"\d+", s)  re.search(p, s)  re.fullmatch(p, s)
re.sub(r"\s+", " ", s)   m.group(1)  m.groupdict()
r"(?P<year>\d{4})-(?P<mon>\d{2})"   # named groups
from datetime import date, datetime, timedelta, timezone
date.fromisoformat("2024-03-15") + timedelta(days=30)
datetime.now(timezone.utc).isoformat()
datetime.strptime("15/03/2024", "%d/%m/%Y")` },
    { t: 'Doctests & types', code: R`def add(a: int, b: int) -> int:
    """Add two numbers.

    >>> add(2, 3)
    5
    """
    return a + b
# run:  python -m doctest -v file.py
assert x > 0, "x must be positive"   # internal sanity check
# hints are NOT enforced at run time; check with mypy/pyright` },
  ],
  atlas: [
    ['Fetch web pages / APIs', 'requests, httpx', 'Friendly HTTP clients; httpx also does async.'],
    ['Scrape HTML', 'beautifulsoup4, lxml', 'Parse and query messy HTML.'],
    ['Build a website / API', 'Flask, FastAPI, Django', 'Flask = small & simple; FastAPI = typed APIs; Django = batteries included.'],
    ['Work with tables of data', 'pandas', 'DataFrames: filter, group, join, clean.'],
    ['Numbers & arrays fast', 'NumPy', 'Vectorised maths; the base of the scientific stack.'],
    ['Plot charts', 'matplotlib, plotly', 'matplotlib for static; plotly for interactive.'],
    ['Machine learning (classic)', 'scikit-learn', 'Consistent API for most classical models.'],
    ['Deep learning', 'PyTorch', 'Dominant research and production framework.'],
    ['Talk to a database', 'sqlite3 (built in), SQLAlchemy', 'sqlite3 needs nothing; SQLAlchemy is an ORM + SQL toolkit.'],
    ['Command-line tools', 'argparse (built in), click, typer', 'Parse arguments and generate --help.'],
    ['Test your code', 'pytest', 'Plain asserts, fixtures, great output.'],
    ['Dates & times', 'datetime, zoneinfo (built in)', 'Prefer timezone-aware datetimes.'],
    ['Parse patterns in text', 're (built in)', 'Regular expressions; read the docs table once.'],
    ['Read/write CSV, JSON', 'csv, json (built in)', 'No install needed.'],
    ['Run things in parallel', 'concurrent.futures, asyncio', 'Threads/processes vs. cooperative async I/O.'],
    ['Package & environments', 'venv, pip, uv', 'Isolate each project\'s dependencies.'],
    ['Format & lint', 'ruff', 'One fast tool for linting and formatting.'],
    ['Type-check', 'mypy, pyright', 'Catch type bugs before running.'],
    ['Define & validate data shapes', 'dataclasses (built in), pydantic', 'dataclass for plain records; pydantic validates and converts external data.'],
    ['Run async / concurrent I/O', 'asyncio (built in), httpx', 'One thread, many waiting tasks: ideal for network-heavy code.'],
    ['Background jobs / task queues', 'Celery, RQ', 'Move slow work out of the request; needs a broker such as Redis.'],
    ['Cache results', 'functools.cache (built in), redis-py', 'In-process memo for pure functions; Redis when processes must share.'],
    ['Log what happened', 'logging (built in), loguru', 'Levels and handlers instead of print; loguru is lower-ceremony.'],
    ['Browser automation / dynamic pages', 'Playwright, Selenium', 'When requests+BeautifulSoup cannot see JavaScript-rendered content.'],
    ['Images', 'Pillow', 'Open, resize, crop, convert; the standard imaging library.'],
    ['Text / NLP basics', 're (built in), spaCy', 'Regex for patterns; spaCy for tokenising, tagging and entities.'],
    ['Interactive notebooks', 'Jupyter, marimo', 'Explore data with code and output side by side.'],
    ['Paths & files', 'pathlib (built in), shutil', 'Object-style paths; prefer over string concatenation.'],
    ['Test data & edge cases', 'hypothesis', 'Generates many inputs to find the one that breaks your assumption.'],
    ['Symbolic maths / science', 'SymPy, SciPy', 'Exact algebra and numerical algorithms.'],
    ['Command-line progress / tables', 'tqdm, rich', 'Progress bars and readable terminal output.'],
    ['Build a quick GUI / dashboard', 'Streamlit, tkinter (built in)', 'Streamlit for data apps in the browser; tkinter for local desktop windows.'],
  ],
};
