/* UNIT 5 (continued): REALITY — text patterns, time, modules/environments, HTTP/JSON APIs, tabular data */
LESSONS.push({
  id: 'regex', unit: 5, title: 'Regular expressions',
  q: 'How do you describe the SHAPE of a piece of text instead of one exact string?',
  blocks: [
    B.p(R`A <b>regular expression</b> (regex) is a tiny language for describing a <i>set</i> of strings: "four digits, a dash, two digits". Python's <code>re</code> module compiles the description into a matcher. Patterns are written as <b>raw strings</b> <code>r"..."</code> so that backslashes reach the regex engine untouched.`),
    B.note(R`<b>Toolbox.</b> <code>\d</code> digit · <code>\w</code> letter/digit/_ · <code>\s</code> whitespace · <code>.</code> any char · <code>[abc]</code> one of · <code>[^abc]</code> none of · <code>*</code> 0+ · <code>+</code> 1+ · <code>?</code> 0 or 1 · <code>{n}</code> exactly n · <code>^ $</code> start/end · <code>( )</code> capture group · <code>a|b</code> either.`),
    B.demo(R`import re
text = "Order 66 shipped 2024-03-15 to ada@example.com"
print(re.findall(r"\d+", text))
m = re.search(r"(\d{4})-(\d{2})-(\d{2})", text)
print(m.group(0), m.groups())
print(re.sub(r"\d", "#", text))
print(re.search(r"(?P<user>\w+)@(?P<host>[\w.]+)", text).groupdict())`, { note: 'Four verbs: findall (all matches), search (first match anywhere), sub (replace), groups (the captured parts).' }),
    B.pred({
      id: 'rx-p1', q: 'What does this print?',
      code: R`import re
print(re.findall(r"\d+", "a1b22c333"))`,
      opts: [R`['1', '2', '2', '3', '3', '3']`, R`['1', '22', '333']`, R`['a1', 'b22', 'c333']`, R`[1, 22, 333]`], ans: 1,
      why: R`<code>\d+</code> means "one or more digits", and the engine takes the longest run it can at each spot. <code>findall</code> returns <b>strings</b>, never numbers; convert with <code>int()</code> yourself.`,
    }),
    B.pred({
      id: 'rx-p2', q: 'What does this print?',
      code: R`import re
print(re.search(r"<.+>", "<a><b>").group())
print(re.search(r"<.+?>", "<a><b>").group())`,
      opts: ['<a> then <a>', '<a><b> then <a>', '<a><b> then <a><b>', '<a> then <a><b>'], ans: 1,
      why: R`Quantifiers are <b>greedy</b> by default: they grab as much as possible and give back only if the rest of the pattern needs it. Adding <code>?</code> makes them <b>lazy</b> (as little as possible). Forgetting this is the classic regex bug.`,
    }),
    B.pred({
      id: 'rx-p3', q: 'What does this print?',
      code: R`import re
print(re.match(r"b", "abc"))`,
      opts: ['a match object', 'None', 'An error', 'b'], ans: 1,
      why: R`<code>match</code> only tries at the <b>start</b> of the string; <code>search</code> tries every position; <code>fullmatch</code> demands the WHOLE string match. "No match" is <code>None</code>, so always check before calling <code>.group()</code>.`,
    }),
    B.why(R`<b>How does the engine work, and why does it matter?</b> Python's regex engine <i>backtracks</i>: it tries one way to match, and if later parts fail it rewinds and tries another. That makes common patterns fast, but nested quantifiers like <code>(a+)+b</code> on a long string of <code>a</code>s can take exponential time ("catastrophic backtracking"). Regex is also the wrong tool for nested structures such as HTML or JSON: use a real parser. Rule of thumb: if <code>split</code>, <code>in</code>, <code>startswith</code> do the job, use those; reach for regex when you are matching a <i>pattern</i>.`),
    B.ex({
      id: 'rx-numbers', title: 'extract_numbers',
      prompt: R`Write <code>extract_numbers(text)</code> returning every whole number in the text as an <code>int</code>, including negatives: <code>"a-5b10c"</code> → <code>[-5, 10]</code>.`,
      starter: R`import re

def extract_numbers(text):
    pass
`,
      tests: [
        ['extract_numbers("a-5b10c") == [-5, 10]', 'negatives'], ['extract_numbers("none") == []', 'no numbers'],
        ['extract_numbers("12 apples, 7 pears") == [12, 7]', 'sentence'], ['extract_numbers("x-") == []', 'a lone minus is not a number'],
      ],
      hints: [R`An optional minus sign: <code>-?</code>. Then one or more digits.`, R`<code>[int(x) for x in re.findall(r"-?\d+", text)]</code>`],
      sol: R`import re

def extract_numbers(text):
    return [int(x) for x in re.findall(r"-?\d+", text)]`,
    }),
    B.ex({
      id: 'rx-log', title: 'parse_log (named groups)',
      prompt: R`Log lines look like <code>2024-03-15 ERROR disk full</code>: a date, an UPPERCASE level, then a message. Write <code>parse_log(line)</code> returning <code>{"date":..., "level":..., "msg":...}</code>, or <code>None</code> if the line doesn't have that shape (including a lowercase level).`,
      starter: R`import re

def parse_log(line):
    pass
`,
      tests: [
        ['parse_log("2024-03-15 ERROR disk full") == {"date": "2024-03-15", "level": "ERROR", "msg": "disk full"}', 'valid line'],
        ['parse_log("garbage") is None', 'garbage'], ['parse_log("2024-03-15 info lower") is None', 'lowercase level rejected'],
        ['parse_log("2024-3-15 WARN x") is None', 'bad date shape'],
      ],
      hints: [R`Named groups: <code>(?P&lt;date&gt;...)</code>. A match object has <code>.groupdict()</code>.`, R`Anchor with <code>^</code> and <code>$</code> so the whole line must fit.`],
      sol: R`import re

def parse_log(line):
    m = re.match(r"^(?P<date>\d{4}-\d{2}-\d{2}) (?P<level>[A-Z]+) (?P<msg>.+)$", line)
    return m.groupdict() if m else None`,
    }),
    B.ex({
      id: 'rx-snake', title: 'snake_case',
      prompt: R`Write <code>snake_case(name)</code>: <code>"camelCaseString"</code> → <code>"camel_case_string"</code>. Insert an underscore before each capital letter that isn't at the start, then lowercase. (A zero-width pattern with <code>re.sub</code> does it in one line.)`,
      starter: R`import re

def snake_case(name):
    pass
`,
      tests: [
        ['snake_case("camelCaseString") == "camel_case_string"', 'camelCaseString'], ['snake_case("x") == "x"', 'single letter'],
        ['snake_case("Already") == "already"', 'leading capital gets no underscore'], ['snake_case("aB") == "a_b"', 'aB'],
      ],
      hints: [R`Lookahead <code>(?=[A-Z])</code> matches a position before a capital without consuming it. <code>(?&lt;!^)</code> says "not at the very start".`],
      sol: R`import re

def snake_case(name):
    return re.sub(r"(?<!^)(?=[A-Z])", "_", name).lower()`,
    }),
    B.ex({
      id: 'rx-hex', fix: true, title: 'Fix: is_hex_color accepts junk',
      prompt: R`<code>is_hex_color("#ff00aa")</code> should be True only for a <b>whole</b> string of <code>#</code> plus exactly six hex digits. The current version also accepts <code>"#ff00aaa"</code> and <code>"xx#ff00aa"</code>. Why? Fix it.`,
      starter: R`import re

def is_hex_color(s):
    return bool(re.search(r"#[0-9a-fA-F]{6}", s))
`,
      tests: [
        ['is_hex_color("#ff00AA") is True', 'valid'], ['is_hex_color("#ff00A") is False', 'too short'], ['is_hex_color("ff00aa") is False', 'no #'],
        ['is_hex_color("#ff00aaa") is False', 'too long'], ['is_hex_color("x#ff00aa") is False', 'junk before'], ['is_hex_color("") is False', 'empty'],
      ],
      hints: [R`<code>search</code> finds the pattern ANYWHERE inside the string.`, R`Use <code>re.fullmatch</code>, or anchor with <code>^...$</code>.`],
      sol: R`import re

def is_hex_color(s):
    return bool(re.fullmatch(r"#[0-9a-fA-F]{6}", s))`,
    }),
    B.recall('rx-r1', R`What is the difference between <code>match</code>, <code>search</code> and <code>fullmatch</code>?`, R`match: only at the start. search: first position anywhere. fullmatch: the entire string must match. Validation almost always wants fullmatch.`),
    B.recall('rx-r2', R`What does "greedy" mean, and how do you change it?`, R`A greedy quantifier (<code>*</code>, <code>+</code>) consumes as much as it can and backs off only if needed. Add <code>?</code> (<code>.+?</code>) to make it consume as little as possible.`),
  ],
});

LESSONS.push({
  id: 'datetime', unit: 5, title: 'Dates, times & zones',
  q: 'Why is time harder than it looks, and how do you stop it from corrupting your data?',
  blocks: [
    B.p(R`The <code>datetime</code> module gives you <code>date</code> (a calendar day), <code>datetime</code> (a day and a time), and <code>timedelta</code> (a <i>length</i> of time). Subtracting two dates gives a <code>timedelta</code>; adding a <code>timedelta</code> to a date gives a date. Never do this arithmetic by hand with 30-day months.`),
    B.demo(R`from datetime import date, datetime, timedelta
d = date(2024, 2, 28)
print(d + timedelta(days=2), d.weekday(), d.strftime("%A %d %B %Y"))
print((date(2024, 3, 1) - date(2024, 2, 1)).days)
t = datetime.strptime("15/03/2024 09:30", "%d/%m/%Y %H:%M")
print(t.isoformat(), t + timedelta(hours=20))`, { note: 'strftime formats a date to text; strptime parses text to a date. Mnemonic: p = parse.' }),
    B.pred({
      id: 'dt-p1', q: 'What does this print?',
      code: R`from datetime import date, timedelta
print(date(2024, 2, 28) + timedelta(days=2))`,
      opts: ['2024-02-30', '2024-03-01', '2024-03-02', 'An error'], ans: 1,
      why: R`2024 is a leap year, so February has a 29th: Feb 28 → Feb 29 → <b>Mar 1</b>. In 2023 the same code would give Mar 2. The library knows the calendar rules so you never have to.`,
    }),
    B.pred({
      id: 'dt-p2', q: 'What happens?',
      code: R`from datetime import datetime, timezone
a = datetime(2024, 1, 1)                          # naive
b = datetime(2024, 1, 1, tzinfo=timezone.utc)     # aware
print(a < b)`,
      opts: ['True', 'False', 'TypeError', 'ValueError'], ans: 2,
      why: R`A <b>naive</b> datetime has no time zone, so "midnight on Jan 1" could be any of 24+ real instants. Python refuses to guess and raises <code>TypeError</code> rather than silently compare apples to oranges. An <b>aware</b> datetime carries its offset from UTC.`,
    }),
    B.pred({
      id: 'dt-p3', q: 'What does this print?',
      code: R`from datetime import datetime, timezone, timedelta
utc = datetime(2024, 1, 1, 12, 0, tzinfo=timezone.utc)
ist = datetime(2024, 1, 1, 17, 30, tzinfo=timezone(timedelta(hours=5, minutes=30)))
print(utc == ist)`,
      opts: ['True', 'False', 'TypeError', 'Depends on your computer'], ans: 0,
      why: R`17:30 at +05:30 is 12:00 UTC: the <b>same instant</b> written two ways. Aware datetimes compare by the instant they denote, not by how they are written.`,
    }),
    B.why(R`<b>Why is time hard?</b> Calendars are irregular (months of 28–31 days, leap years), and time zones are <i>politics</i>: governments change offsets and daylight-saving rules. So: <b>store and compute in UTC</b> (one timeline with no gaps or repeats), and <b>convert to a local zone only when displaying</b>. Store a naive local time and you cannot tell, later, which instant it meant. (This course uses fixed offsets via <code>timezone(timedelta(...))</code>; named zones use <code>zoneinfo</code> and need a time-zone database that a browser sandbox may not have.)`),
    B.ex({
      id: 'dt-between', title: 'days_between',
      prompt: R`Write <code>days_between(a, b)</code> for two ISO date strings (<code>"YYYY-MM-DD"</code>): the number of days from a to b (negative if b is earlier).`,
      starter: R`from datetime import date, timedelta

def days_between(a, b):
    pass
`,
      tests: [
        ['days_between("2024-02-01", "2024-03-01") == 29', 'leap February'], ['days_between("2023-02-01", "2023-03-01") == 28', 'ordinary February'],
        ['days_between("2024-03-01", "2024-02-01") == -29', 'negative'], ['days_between("2024-05-05", "2024-05-05") == 0', 'same day'],
      ],
      hints: [R`<code>date.fromisoformat(text)</code> parses it. Subtract; use <code>.days</code>.`],
      sol: R`from datetime import date, timedelta

def days_between(a, b):
    return (date.fromisoformat(b) - date.fromisoformat(a)).days`,
    }),
    B.ex({
      id: 'dt-age', title: 'age_on',
      prompt: R`Write <code>age_on(birth, today)</code> (ISO strings): completed years of age on that day. Someone born 2000-02-29 is 23 on 2024-02-28 and 24 on 2024-02-29. (Do not divide days by 365.)`,
      starter: R`from datetime import date

def age_on(birth, today):
    pass
`,
      tests: [
        ['age_on("2000-02-29", "2024-02-28") == 23', 'day before birthday'], ['age_on("2000-02-29", "2024-02-29") == 24', 'on birthday'],
        ['age_on("1990-05-15", "2024-05-14") == 33', 'one day short'], ['age_on("1990-05-15", "2024-05-15") == 34', 'birthday'],
      ],
      hints: [R`years = difference of the year numbers. Subtract 1 if this year's birthday hasn't happened yet.`, R`Compare <code>(month, day)</code> tuples: tuples compare left to right.`],
      sol: R`from datetime import date

def age_on(birth, today):
    b = date.fromisoformat(birth)
    t = date.fromisoformat(today)
    years = t.year - b.year
    if (t.month, t.day) < (b.month, b.day):
        years -= 1
    return years`,
    }),
    B.ex({
      id: 'dt-utc', title: 'to_utc',
      prompt: R`Write <code>to_utc(text)</code> for an ISO timestamp with an offset, like <code>"2024-03-15T10:00:00+05:30"</code>. Return the same instant in UTC as an ISO string: <code>"2024-03-15T04:30:00+00:00"</code>. Watch the date change when the offset crosses midnight.`,
      starter: R`from datetime import datetime, timezone

def to_utc(text):
    pass
`,
      tests: [
        ['to_utc("2024-03-15T10:00:00+05:30") == "2024-03-15T04:30:00+00:00"', 'positive offset'],
        ['to_utc("2024-03-15T01:00:00+05:30") == "2024-03-14T19:30:00+00:00"', 'previous day'],
        ['to_utc("2024-03-15T20:00:00-04:00") == "2024-03-16T00:00:00+00:00"', 'negative offset, next day'],
        ['to_utc("2024-03-15T10:00:00+00:00") == "2024-03-15T10:00:00+00:00"', 'already UTC'],
      ],
      hints: [R`<code>datetime.fromisoformat(text)</code> gives an aware datetime when the text has an offset.`, R`<code>.astimezone(timezone.utc).isoformat()</code>`],
      sol: R`from datetime import datetime, timezone

def to_utc(text):
    return datetime.fromisoformat(text).astimezone(timezone.utc).isoformat()`,
    }),
    B.ex({
      id: 'dt-bizdays', title: 'add_business_days',
      prompt: R`Write <code>add_business_days(start, n)</code>: the ISO date n weekdays (Mon–Fri) after <code>start</code>, skipping weekends. 2024-03-15 is a Friday, so +1 gives <code>"2024-03-18"</code>. <code>n = 0</code> returns the start unchanged.`,
      starter: R`from datetime import date, timedelta

def add_business_days(start, n):
    pass
`,
      tests: [
        ['add_business_days("2024-03-15", 1) == "2024-03-18"', 'Fri + 1 = Mon'], ['add_business_days("2024-03-15", 5) == "2024-03-22"', 'Fri + 5 = next Fri'],
        ['add_business_days("2024-03-15", 0) == "2024-03-15"', 'zero'], ['add_business_days("2024-03-16", 1) == "2024-03-18"', 'from Saturday'],
        ['add_business_days("2024-03-14", 2) == "2024-03-18"', 'Thu + 2 = Mon'],
      ],
      hints: [R`Step one calendar day at a time; only count the day when <code>d.weekday() &lt; 5</code> (Mon=0 … Sun=6).`],
      sol: R`from datetime import date, timedelta

def add_business_days(start, n):
    d = date.fromisoformat(start)
    while n > 0:
        d += timedelta(days=1)
        if d.weekday() < 5:
            n -= 1
    return d.isoformat()`,
    }),
    B.recall('dt-r1', R`Why does Python refuse to compare naive and aware datetimes?`, R`A naive datetime doesn't say which instant it means (its zone is unknown), so any answer would be a guess. Raising TypeError forces you to decide.`),
    B.recall('dt-r2', R`What is the standard rule for handling time zones in a program?`, R`Store and compute in UTC; convert to a local zone only at the edges when showing a person. UTC has no daylight-saving jumps or repeated hours.`),
  ],
});

LESSONS.push({
  id: 'modules', unit: 5, title: 'Modules & environments',
  q: 'When you write import x, what does Python actually DO, and why does every project need its own environment?',
  blocks: [
    B.p(R`A <b>module</b> is just a <code>.py</code> file. <code>import x</code> does four things: <b>(1)</b> look for <code>x.py</code> in the folders listed in <code>sys.path</code>; <b>(2)</b> if it hasn't been imported before, <b>run the file once from top to bottom</b>; <b>(3)</b> store the resulting module object in <code>sys.modules</code>; <b>(4)</b> bind the name <code>x</code> to it. A <b>package</b> is a folder of modules (with an <code>__init__.py</code>).`),
    B.demo(R`import sys, importlib
sys.path.insert(0, ".")
with open("greeter.py", "w") as f:
    f.write("print('loading greeter, __name__ =', __name__)\ndef hi(n):\n    return 'hi ' + n\n")
importlib.invalidate_caches()
import greeter
import greeter
print(greeter.hi("ada"))
print("greeter" in sys.modules)`, { note: 'We just created a module file and imported it. Predict how many times "loading" prints, then run.' }),
    B.pred({
      id: 'mod-p1', q: 'In the demo, the line "loading greeter…" is printed…',
      opts: ['never', 'once', 'twice (two import lines)', 'every time hi() is called'], ans: 1, run: false,
      why: R`The second <code>import greeter</code> finds the module already in <code>sys.modules</code> and just rebinds the name. Module code runs <b>once per process</b>. That is why a module's top-level code is a good place for one-time setup and a bad place for anything you want repeated.`,
    }),
    B.pred({
      id: 'mod-p2', q: 'In the demo, what is <code>__name__</code> printed inside greeter.py?',
      opts: ['"__main__"', '"greeter"', '"module"', 'It raises NameError'], ans: 1, run: false,
      why: R`A file run directly has <code>__name__ == "__main__"</code>; the same file when imported has <code>__name__ ==</code> its module name. That is the point of the idiom <code>if __name__ == "__main__":</code>: code that should run only when the file is the program, not when it is a library.`,
    }),
    B.why(R`<b>Why environments?</b> Third-party packages are installed by <code>pip</code> into a <code>site-packages</code> folder that <code>sys.path</code> includes. Project A needs <code>requests 2.25</code>, project B needs <code>2.31</code>, but a single global folder can hold only one version of each. A <b>virtual environment</b> is a private <code>site-packages</code> per project. A <b>requirements file</b> records the versions so someone else (or you, next year) can rebuild the same environment. Version numbers are <i>tuples of integers</i>, not strings: <code>"1.10" &lt; "1.9"</code> is True as text, which is wrong as a version.`),
    B.note(R`<b>On your own computer</b> (these can't run in the browser): <code>python -m venv .venv</code> · activate it (<code>.venv\Scripts\activate</code> on Windows, <code>source .venv/bin/activate</code> elsewhere) · <code>pip install requests</code> · <code>pip freeze &gt; requirements.txt</code> · <code>pip install -r requirements.txt</code>. Newer tools like <code>uv</code> do the same jobs faster.`),
    B.ex({
      id: 'mod-req', title: 'parse_requirements',
      prompt: R`Write <code>parse_requirements(text)</code> for the contents of a requirements file. Return <code>{name: spec}</code> with lowercase names and spaces removed from the spec. Ignore blank lines, <code># comments</code> and trailing comments. A package with no version has spec <code>""</code>.<br>Example: <code>"requests==2.31.0\nNumPy &gt;= 1.26  # math\nflask"</code> → <code>{"requests": "==2.31.0", "numpy": "&gt;=1.26", "flask": ""}</code>.`,
      starter: R`import re

def parse_requirements(text):
    pass
`,
      tests: [
        [R`parse_requirements("requests==2.31.0\n# tools\n\nNumPy >= 1.26  # math\nflask\n") == {"requests": "==2.31.0", "numpy": ">=1.26", "flask": ""}`, 'mixed file'],
        ['parse_requirements("") == {}', 'empty'], ['parse_requirements("# only a comment") == {}', 'comment only'],
        ['parse_requirements("a-b_c.d<2") == {"a-b_c.d": "<2"}', 'name characters'],
      ],
      hints: [R`Per line: cut at <code>#</code>, strip, skip if empty.`, R`<code>re.match(r"([A-Za-z0-9_.-]+)\s*(.*)", line)</code> splits name from spec.`],
      sol: R`import re

def parse_requirements(text):
    reqs = {}
    for line in text.splitlines():
        line = line.split("#")[0].strip()
        if not line:
            continue
        m = re.match(r"([A-Za-z0-9_.-]+)\s*(.*)", line)
        reqs[m.group(1).lower()] = m.group(2).replace(" ", "")
    return reqs`,
    }),
    B.ex({
      id: 'mod-newer', title: 'newer (versions are not strings)',
      prompt: R`Write <code>newer(a, b)</code>: True if version string <code>a</code> is strictly newer than <code>b</code>. Compare numerically, and treat missing parts as 0 (<code>"1.2"</code> equals <code>"1.2.0"</code>). Note that <code>"1.10" &gt; "1.9"</code> is <b>False</b> as plain strings.`,
      starter: R`def newer(a, b):
    pass
`,
      tests: [
        ['newer("1.10.0", "1.9.5") is True', '1.10 is newer than 1.9'], ['newer("2.0", "2.0") is False', 'equal'], ['newer("1.2.1", "1.2") is True', 'extra part'],
        ['newer("1.2", "1.2.1") is False', 'older'], ['newer("1.2", "1.2.0") is False', 'padding makes equal'],
      ],
      hints: [R`Convert each to a tuple of ints. Tuples compare element by element.`, R`Pad both tuples to the same length with zeros before comparing.`],
      sol: R`def newer(a, b):
    x = [int(p) for p in a.split(".")]
    y = [int(p) for p in b.split(".")]
    n = max(len(x), len(y))
    x += [0] * (n - len(x))
    y += [0] * (n - len(y))
    return tuple(x) > tuple(y)`,
    }),
    B.ex({
      id: 'mod-satisfies', title: 'satisfies',
      prompt: R`A helper <code>vt</code> (version → 3-tuple) is provided. Write <code>satisfies(version, spec)</code> where spec is like <code>"&gt;=1.9"</code>, <code>"==2.0.0"</code>, <code>"&lt;1.2.3"</code>, <code>"!=1.2.4"</code>, or <code>""</code> (anything goes).`,
      starter: R`def vt(v):
    parts = [int(x) for x in v.split(".")]
    while len(parts) < 3:
        parts.append(0)
    return tuple(parts)

def satisfies(version, spec):
    pass
`,
      tests: [
        ['satisfies("1.10.0", ">=1.9") is True', '1.10 >= 1.9'], ['satisfies("1.9.5", ">=1.10") is False', '1.9.5 < 1.10'],
        ['satisfies("2.0", "==2.0.0") is True', 'padding'], ['satisfies("1.2.3", "") is True', 'no constraint'],
        ['satisfies("1.2.3", "<1.2.3") is False', 'strict <'], ['satisfies("1.2.3", "!=1.2.4") is True', '!='],
      ],
      hints: [R`Split the operator from the number: <code>re.fullmatch(r"(==|!=|&gt;=|&lt;=|&gt;|&lt;)(.+)", spec)</code> (try the 2-character operators first).`, R`Compare <code>vt(version)</code> with <code>vt(number)</code> using the matching operator.`],
      sol: R`import re

def vt(v):
    parts = [int(x) for x in v.split(".")]
    while len(parts) < 3:
        parts.append(0)
    return tuple(parts)

def satisfies(version, spec):
    if not spec:
        return True
    m = re.fullmatch(r"(==|!=|>=|<=|>|<)(.+)", spec)
    op, target = m.group(1), vt(m.group(2))
    v = vt(version)
    return {"==": v == target, "!=": v != target, ">=": v >= target,
            "<=": v <= target, ">": v > target, "<": v < target}[op]`,
    }),
    B.ex({
      id: 'mod-make', title: 'make_module',
      prompt: R`Write <code>make_module(name, source)</code>: write <code>source</code> to the file <code>name.py</code>, import it, and return the module. Make sure Python can see the current folder and notices the new file. Then explain to yourself what a second call with the same name does.`,
      starter: R`import sys, importlib

def make_module(name, source):
    pass
`,
      tests: [
        [R`make_module("tm_a", "X = 5\ndef f():\n    return X * 2").f() == 10`, 'functions inside the new module work'],
        ['make_module("tm_b", "N = __name__").N == "tm_b"', '__name__ is the module name'],
        ['make_module("tm_c", "X = 1").X == 1 and make_module("tm_c", "X = 2").X == 1', 'second import is cached (sys.modules)'],
      ],
      hints: [R`<code>sys.path.insert(0, ".")</code> if "." isn't there yet, and <code>importlib.invalidate_caches()</code> after writing the file.`, R`<code>importlib.import_module(name)</code> imports by a string name.`],
      sol: R`import sys, importlib

def make_module(name, source):
    with open(name + ".py", "w") as f:
        f.write(source)
    if "." not in sys.path:
        sys.path.insert(0, ".")
    importlib.invalidate_caches()
    return importlib.import_module(name)`,
    }),
    B.recall('mod-r1', R`Why does a module's top-level code run only once, no matter how often it is imported?`, R`After the first import the module object is stored in sys.modules; later imports just fetch it from there instead of re-running the file.`),
    B.recall('mod-r2', R`What problem does a virtual environment solve?`, R`Different projects need different (conflicting) versions of the same package. A per-project environment gives each its own site-packages, and a requirements file records the versions so the environment can be rebuilt.`),
  ],
});

LESSONS.push({
  id: 'http', unit: 5, title: 'HTTP & JSON APIs',
  q: 'What is actually sent when a program "calls an API", and how do you handle every way it can go wrong?',
  blocks: [
    B.p(R`An <b>API</b> over HTTP is a conversation: your program sends a <b>request</b> (a <i>method</i> like GET, a <i>URL</i>, optional headers and body) and gets a <b>response</b> (a <i>status code</i>, headers, a body, usually JSON). On a desktop you would write <code>requests.get(url, timeout=5)</code>. A browser sandbox can't open raw network sockets and is restricted by CORS, so here you will practise everything <b>around</b> the call (building URLs, reading status codes, parsing JSON, retrying) against realistic canned responses. The logic you write is identical to real-world code.`),
    B.demo(R`from urllib.parse import urlparse, parse_qs, urlencode
u = urlparse("https://api.example.com:8080/v1/users?id=7&tag=a&tag=b#top")
print(u.scheme, u.hostname, u.port, u.path)
print(parse_qs(u.query))
print(urlencode({"q": "python tips", "page": 2, "x": "a&b"}))`, { note: 'Never build query strings by gluing text: special characters must be percent-encoded. urlencode does it.' }),
    B.pred({
      id: 'http-p1', q: 'What does this print?',
      code: R`import json
print(json.loads('{"n": 1, "ok": true, "x": null}'))`,
      opts: [R`{'n': 1, 'ok': True, 'x': None}`, R`{"n": 1, "ok": true, "x": null}`, 'NameError: true', R`['n', 'ok', 'x']`], ans: 0,
      why: R`JSON spelling (<code>true</code>, <code>null</code>) is translated into Python values (<code>True</code>, <code>None</code>). The result is ordinary dicts, lists, strings, numbers, which is why JSON is the default language of web APIs.`,
    }),
    B.pred({
      id: 'http-p2', q: 'A response comes back with status 503. What is the right reaction?',
      opts: ['Fix your request: it was malformed', 'Wait and retry, because the server failed, not you', 'Treat it as success', 'Retry instantly in a tight loop forever'], ans: 1, run: false,
      why: R`Status classes: <b>2xx</b> success · <b>3xx</b> redirect · <b>4xx</b> <i>you</i> did something wrong (retrying the same request gives the same answer: 400, 401, 403, 404) · <b>5xx</b> the <i>server</i> failed (often temporary: retry a few times with a delay). Timeouts are also worth retrying. Never retry forever: cap the attempts, and in real code wait longer between tries ("exponential backoff").`,
    }),
    B.why(R`<b>Why timeouts and defensive parsing?</b> A network call crosses machines you don't control: it can hang, fail halfway, return a 500 page of HTML instead of JSON, or return JSON missing a field. A program that assumes the happy path works in the demo and fails in production. Treat <i>everything that crosses a boundary</i> (network, files, user input) as untrusted data: check status, catch parse errors, use <code>.get()</code> for optional fields. This is lesson 15 (errors) applied to the real world.`),
    B.ex({
      id: 'http-url', title: 'build_url',
      prompt: R`Write <code>build_url(base, path, params=None)</code>. Join base and path with exactly one slash, and append <code>?query</code> built with <code>urlencode</code> only if params is non-empty. <code>build_url("https://api.x.com", "/v1/search", {"q": "python tips", "page": 2})</code> → <code>"https://api.x.com/v1/search?q=python+tips&amp;page=2"</code>.`,
      starter: R`from urllib.parse import urlencode

def build_url(base, path, params=None):
    pass
`,
      tests: [
        ['build_url("https://api.x.com", "/v1/search", {"q": "python tips", "page": 2}) == "https://api.x.com/v1/search?q=python+tips&page=2"', 'encoded query'],
        ['build_url("https://api.x.com/", "v1/ping") == "https://api.x.com/v1/ping"', 'slashes normalised'],
        ['build_url("https://a.b", "/x", {}) == "https://a.b/x"', 'empty params → no ?'], ['build_url("https://a.b", "/x", {"q": "a&b"}) == "https://a.b/x?q=a%26b"', 'special characters escaped'],
      ],
      hints: [R`<code>base.rstrip("/") + "/" + path.lstrip("/")</code>`, R`<code>if params:</code> is false for both None and <code>{}</code>.`],
      sol: R`from urllib.parse import urlencode

def build_url(base, path, params=None):
    url = base.rstrip("/") + "/" + path.lstrip("/")
    if params:
        url += "?" + urlencode(params)
    return url`,
    }),
    B.ex({
      id: 'http-parse', title: 'parse_response',
      prompt: R`Write <code>parse_response(status, body)</code>. For 2xx, return the parsed JSON (raise <code>ValueError("bad json")</code> if the body isn't JSON). For 4xx raise <code>ValueError</code>. For 5xx raise <code>RuntimeError</code>. Any other status raises <code>ValueError</code>.`,
      starter: R`import json

def parse_response(status, body):
    pass
`,
      tests: [
        ['parse_response(200, "{\\"a\\": 1}") == {"a": 1}', '200 + JSON'], ['raises(parse_response, 404, "{}") == "ValueError"', '404 → ValueError'],
        ['raises(parse_response, 503, "") == "RuntimeError"', '503 → RuntimeError'], ['raises(parse_response, 200, "not json") == "ValueError"', 'bad JSON'],
        ['raises(parse_response, 302, "") == "ValueError"', 'unexpected status'], ['parse_response(204, "null") is None', '204-style null body'],
      ],
      hints: [R`Chain of range checks: <code>200 &lt;= status &lt; 300</code>.`, R`<code>json.JSONDecodeError</code> is already a <code>ValueError</code>; catching it lets you re-raise with your own message.`],
      sol: R`import json

def parse_response(status, body):
    if 200 <= status < 300:
        try:
            return json.loads(body)
        except ValueError:
            raise ValueError("bad json")
    if 400 <= status < 500:
        raise ValueError(f"client error {status}")
    if 500 <= status < 600:
        raise RuntimeError(f"server error {status}")
    raise ValueError("unexpected status")`,
    }),
    B.ex({
      id: 'http-retry', title: 'fetch_with_retry',
      prompt: R`<code>parse_response</code> is provided. <code>call()</code> returns <code>(status, body)</code> or raises <code>TimeoutError</code>. Write <code>fetch_with_retry(call, max_tries=3)</code>: return the parsed data; <b>retry</b> on server errors (<code>RuntimeError</code>) and <code>TimeoutError</code>; <b>never retry</b> client errors (<code>ValueError</code>: it would fail the same way); after <code>max_tries</code> failures raise the last error.`,
      starter: R`import json

def parse_response(status, body):
    if 200 <= status < 300:
        try:
            return json.loads(body)
        except ValueError:
            raise ValueError("bad json")
    if 400 <= status < 500:
        raise ValueError(f"client error {status}")
    if 500 <= status < 600:
        raise RuntimeError(f"server error {status}")
    raise ValueError("unexpected status")

def fetch_with_retry(call, max_tries=3):
    pass
`,
      tests: [
        [R`fetch_with_retry(script((503, "{}"), (200, "{\"a\": 1}"))) == {"a": 1}`, 'recovers after a 503'],
        ['(lambda s: (fetch_with_retry(s), s.calls))(script((200, "{}")))[1] == 1', 'success on first try = one call'],
        ['(lambda s: (raises(fetch_with_retry, s), s.calls))(script((404, "{}"), (200, "{}"))) == ("ValueError", 1)', '404 is not retried'],
        ['(lambda s: (raises(fetch_with_retry, s), s.calls))(script(TimeoutError(), TimeoutError(), TimeoutError(), (200, "{}"))) == ("TimeoutError", 3)', 'gives up after 3 tries'],
        ['(lambda s: (fetch_with_retry(s, max_tries=2), s.calls))(script(RuntimeError(), (200, "[]")))[1] == 2', 'custom max_tries'],
      ],
      hints: [R`A <code>for _ in range(max_tries)</code> loop with <code>try</code> inside. Remember the last exception in a variable.`, R`<code>except (RuntimeError, TimeoutError) as e:</code> catches only the retryable ones; <code>ValueError</code> passes straight through.`],
      sol: R`import json

def parse_response(status, body):
    if 200 <= status < 300:
        try:
            return json.loads(body)
        except ValueError:
            raise ValueError("bad json")
    if 400 <= status < 500:
        raise ValueError(f"client error {status}")
    if 500 <= status < 600:
        raise RuntimeError(f"server error {status}")
    raise ValueError("unexpected status")

def fetch_with_retry(call, max_tries=3):
    last = None
    for _ in range(max_tries):
        try:
            status, body = call()
            return parse_response(status, body)
        except (RuntimeError, TimeoutError) as e:
            last = e
    raise last`,
    }),
    B.ex({
      id: 'http-users', title: 'active_names (defensive parsing)',
      prompt: R`An API returns a JSON list of users. Write <code>active_names(json_text)</code>: the sorted names of users whose <code>"active"</code> is exactly <code>true</code>. Real data is messy: some entries lack <code>"active"</code>, some lack <code>"name"</code>. Skip those; don't crash.`,
      starter: R`import json

def active_names(json_text):
    pass
`,
      tests: [
        [R`active_names('[{"name":"bob","active":true},{"name":"al","active":false},{"name":"cy"},{"active":true}]') == ["bob"]`, 'messy list'],
        ['active_names("[]") == []', 'empty'], [R`active_names('[{"name":"z","active":true},{"name":"a","active":true}]') == ["a", "z"]`, 'sorted'],
        [R`active_names('[{"name":"x","active":"yes"}]') == []`, '"yes" is not true'],
      ],
      hints: [R`<code>u.get("active") is True</code> and <code>"name" in u</code>.`, R`Build the list with a comprehension, then <code>sorted</code>.`],
      sol: R`import json

def active_names(json_text):
    users = json.loads(json_text)
    return sorted(u["name"] for u in users if u.get("active") is True and "name" in u)`,
    }),
    B.recall('http-r1', R`Which HTTP failures are worth retrying and which are not, and why?`, R`Retry server errors (5xx) and timeouts: they are often temporary. Don't retry client errors (4xx): the same bad request will fail the same way, so fix the request instead. Always cap the attempts.`),
    B.recall('http-r2', R`Why use <code>urlencode</code> instead of gluing a query string together?`, R`Characters like &amp;, =, spaces and non-ASCII have special meaning in URLs and must be percent-encoded; urlencode does this correctly so the server reads the value you intended.`),
  ],
});

LESSONS.push({
  id: 'tables', unit: 5, title: 'Tables, CSV & statistics',
  q: 'How do you turn a pile of rows into an answer, and what do tools like pandas actually automate?',
  blocks: [
    B.p(R`Most real data is <b>rows with named columns</b>: a spreadsheet, a database export, a CSV file. In pure Python a table is a <b>list of dicts</b>, one dict per row. The <code>csv</code> module reads the text; the <code>statistics</code> module summarises numbers. The most important operation is <b>group-by</b>: bucket rows by a key, then summarise each bucket (dicts from lesson 9).`),
    B.demo(R`import csv, io, statistics
text = "name,team,score\nada,red,91\nalan,blue,78\ngrace,red,85\nlinus,blue,64\n"
rows = list(csv.DictReader(io.StringIO(text)))
print(rows[0])
by_team = {}
for r in rows:
    by_team.setdefault(r["team"], []).append(int(r["score"]))
for team, scores in by_team.items():
    print(team, scores, "mean:", statistics.mean(scores))`, { note: 'csv gives you strings only. Note the int() conversion.' }),
    B.pred({
      id: 'tbl-p1', q: 'What does this print?',
      code: R`print(sorted(["10", "9", "100"]))`,
      opts: [R`['9', '10', '100']`, R`['10', '100', '9']`, R`['100', '10', '9']`, 'TypeError'], ans: 1,
      why: R`Text sorts character by character, like a dictionary: <code>"10"</code> &lt; <code>"100"</code> &lt; <code>"9"</code>. CSV values are always strings, so <b>convert before you sort, compare or add</b>.`,
    }),
    B.pred({
      id: 'tbl-p2', q: 'Which statistic changes MORE when one wild value is added to [1, 2, 3, 100] vs [1, 2, 3]?',
      code: R`import statistics
print(statistics.mean([1, 2, 3, 100]), statistics.median([1, 2, 3, 100]))`,
      opts: ['26.5 2.5: the mean is dragged by the outlier, the median barely moves', '26.5 26.5', '2.5 2.5', '2.5 26.5'], ans: 0,
      why: R`The <b>mean</b> uses every value's size, so one huge value drags it. The <b>median</b> only uses the middle position, so it is <i>robust</i>. Pick the statistic that matches the question: "typical value" with outliers → median.`,
    }),
    B.why(R`<b>What does pandas add?</b> The same operations (filter rows, group by a column, aggregate, join), done on whole columns at once in compiled code, so they are fast on millions of rows, plus tidy handling of missing values and dates. <code>df.groupby("team")["score"].mean()</code> is exactly the loop in the demo. If you understand the loop, you can predict what pandas does and debug it when it surprises you. (pandas can be loaded into the in-browser engine, but it is a large download, so this course sticks to the standard library.)`),
    B.ex({
      id: 'tbl-read', title: 'read_csv with types',
      prompt: R`Write <code>read_csv(text)</code>: a list of dicts from CSV text with a header row, converting each value to <code>int</code> if possible, else <code>float</code> if possible, else leaving it a string. Quoted commas must work (<code>"Paris, FR"</code>). Use the <code>csv</code> module, not <code>split(",")</code>.`,
      starter: R`import csv, io

def read_csv(text):
    pass
`,
      tests: [
        [R`read_csv("name,age,score\nada,36,91.5\nalan,41,88\n") == [{"name": "ada", "age": 36, "score": 91.5}, {"name": "alan", "age": 41, "score": 88}]`, 'types converted'],
        [R`read_csv("city,pop\n\"Paris, FR\",2100000\n") == [{"city": "Paris, FR", "pop": 2100000}]`, 'quoted comma'],
        ['read_csv("a,b\\n") == []', 'header only'], ['read_csv("") == []', 'empty'],
      ],
      hints: [R`<code>csv.DictReader(io.StringIO(text))</code> yields one dict per row.`, R`Write a small <code>convert(s)</code>: try <code>int(s)</code>, then <code>float(s)</code>, else return s.`],
      sol: R`import csv, io

def convert(s):
    for f in (int, float):
        try:
            return f(s)
        except ValueError:
            pass
    return s

def read_csv(text):
    return [{k: convert(v) for k, v in row.items()} for row in csv.DictReader(io.StringIO(text))]`,
    }),
    B.ex({
      id: 'tbl-group', title: 'group_mean',
      prompt: R`Write <code>group_mean(rows, key, value)</code>: a dict mapping each distinct <code>row[key]</code> to the mean of <code>row[value]</code> over its rows, rounded to 2 decimals.`,
      starter: R`def group_mean(rows, key, value):
    pass
`,
      tests: [
        ['group_mean([{"t":"a","v":1},{"t":"b","v":10},{"t":"a","v":2}], "t", "v") == {"a": 1.5, "b": 10.0}', 'two groups'],
        ['group_mean([{"t":"x","v":1},{"t":"x","v":2},{"t":"x","v":2}], "t", "v") == {"x": 1.67}', 'rounding'], ['group_mean([], "t", "v") == {}', 'empty'],
      ],
      hints: [R`Build <code>{key: [values]}</code> first (<code>setdefault</code>), then summarise each list.`],
      sol: R`def group_mean(rows, key, value):
    groups = {}
    for r in rows:
        groups.setdefault(r[key], []).append(r[value])
    return {k: round(sum(v) / len(v), 2) for k, v in groups.items()}`,
    }),
    B.ex({
      id: 'tbl-out', title: 'outliers',
      prompt: R`Write <code>outliers(values)</code>: the values (in original order) that lie MORE than 2 population standard deviations (<code>statistics.pstdev</code>) from the mean. An empty list gives <code>[]</code>; when all values are equal nothing is an outlier.`,
      starter: R`import statistics

def outliers(values):
    pass
`,
      tests: [
        ['outliers([10, 12, 11, 13, 12, 11, 10, 12, 100]) == [100]', 'one wild value'], ['outliers([5, 5, 5]) == []', 'all equal'],
        ['outliers([]) == []', 'empty'], ['outliers([1, 2, 3]) == []', 'no outliers in a small spread'],
      ],
      hints: [R`Compute <code>mean</code> and <code>pstdev</code> once, before the comprehension.`, R`Guard the empty list: <code>pstdev([])</code> raises an error.`],
      sol: R`import statistics

def outliers(values):
    if not values:
        return []
    m = statistics.mean(values)
    sd = statistics.pstdev(values)
    return [x for x in values if abs(x - m) > 2 * sd]`,
    }),
    B.ex({
      id: 'tbl-pivot', title: 'pivot_counts',
      prompt: R`Write <code>pivot_counts(rows, row_key, col_key)</code>: a dict of dicts counting how many rows have each (row value, column value) pair. Rows <code>[{"d":"a","s":"x"}, {"d":"a","s":"y"}, {"d":"a","s":"x"}, {"d":"b","s":"x"}]</code> with keys <code>"d"</code>, <code>"s"</code> give <code>{"a": {"x": 2, "y": 1}, "b": {"x": 1}}</code>. (This is a spreadsheet pivot table.)`,
      starter: R`def pivot_counts(rows, row_key, col_key):
    pass
`,
      tests: [
        ['pivot_counts([{"d":"a","s":"x"},{"d":"a","s":"y"},{"d":"a","s":"x"},{"d":"b","s":"x"}], "d", "s") == {"a": {"x": 2, "y": 1}, "b": {"x": 1}}', 'example'],
        ['pivot_counts([], "d", "s") == {}', 'empty'],
      ],
      hints: [R`Outer dict keyed by row value; its values are counting dicts (the pattern from lesson 9).`],
      sol: R`def pivot_counts(rows, row_key, col_key):
    table = {}
    for r in rows:
        inner = table.setdefault(r[row_key], {})
        inner[r[col_key]] = inner.get(r[col_key], 0) + 1
    return table`,
    }),
    B.recall('tbl-r1', R`Why must you convert CSV values before sorting or adding them?`, R`The csv module returns only strings. Strings sort alphabetically ("10" &lt; "9") and + concatenates them, so numeric work needs int()/float() first.`),
    B.recall('tbl-r2', R`Explain group-by in one sentence, and what pandas adds.`, R`Bucket the rows by a key and summarise each bucket (a dict of lists, then a reduction). pandas does the same on whole columns in fast compiled code, with missing-value and date handling built in.`),
  ],
});
