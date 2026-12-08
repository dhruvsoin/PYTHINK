/* PYTHINK — tiny Python syntax highlighter. Pure function: source text in, escaped HTML out.
   Not a parser: one regex pass over comments, strings, numbers, decorators and identifiers.
   Good enough to make code readable; it never changes what the code means. */
(function () {
  const KW = new Set('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'.split(' '));
  const BI = new Set('print input len range int float str bool list dict set tuple sum min max abs sorted reversed enumerate zip map filter any all open type isinstance round repr iter next id super object divmod pow chr ord format hash callable getattr setattr hasattr vars dir bytes frozenset'.split(' '));
  const CONST = new Set(['True', 'False', 'None']);
  const PFX = '[rRbBfFuU]{0,2}';
  const Q3 = PFX + '"{3}[\\s\\S]*?(?:"{3}|$)|' + PFX + "'{3}[\\s\\S]*?(?:'{3}|$)";
  const TOKEN = new RegExp(
    '(#[^\\n]*)|(' + Q3 + '|' + PFX + '"(?:\\\\.|[^"\\\\\\n])*"?|' + PFX + "'(?:\\\\.|[^'\\\\\\n])*'?)" +
    '|(\\b\\d[\\d_]*\\.?\\d*(?:[eE][+-]?\\d+)?\\b)|(@[A-Za-z_][\\w.]*)|([A-Za-z_]\\w*)', 'g');
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  window.hlPy = function (src) {
    let out = '', last = 0, prev = '';
    String(src).replace(TOKEN, (m, com, str, num, dec, id, off) => {
      out += esc(src.slice(last, off)); last = off + m.length;
      let cls = '';
      if (com) cls = 'c'; else if (str) cls = 's'; else if (num) cls = 'n'; else if (dec) cls = 'd';
      else if (id) {
        if (CONST.has(id)) cls = 'k2';
        else if (KW.has(id)) cls = 'k';
        else if (prev === 'def' || prev === 'class') cls = 'fn';
        else if (id === 'self' || id === 'cls') cls = 'sf';
        else if (BI.has(id)) cls = 'b';
        prev = id;
      }
      out += cls ? '<span class="t-' + cls + '">' + esc(m) + '</span>' : esc(m);
      return m;
    });
    return out + esc(String(src).slice(last));
  };
})();
