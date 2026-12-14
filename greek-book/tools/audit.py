#!/usr/bin/env python3
"""Read-only copy audit helper for Wine-Dark Sea.

Extracts the VISIBLE text of every spread (tags stripped; SVG <text> kept; <style>, <script>,
comments and attributes such as alt ignored), keeping file and line numbers and the element
context of every text run, then runs mechanical checks whose hits a human must judge.

Usage (from greek-book/):
  python3 tools/audit.py dump  [OUT_DIR]        one .txt per spread: "LINE<TAB>text" (visible text only)
  python3 tools/audit.py grep  REGEX [--ctx]    regex over visible text, file:line: text
  python3 tools/audit.py check NAME [OUT]       NAME in: quotes spelling dates xref kicker images myth
                                                credits present structure money names
  python3 tools/audit.py all   OUT_DIR          run every check, one file per check

Never writes into spreads/, styles/, assets/ or tools/ other than this file.
"""
import json, os, re, sys
from html.parser import HTMLParser
from collections import defaultdict, Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPREADS = os.path.join(ROOT, 'spreads')
# spreads still being written or regenerated: skipped
SKIP = ('p8-c99', 'p9-c06', 'p9-c07', 'p9-c08', 'p0-c00-s1', 'p0-c00-s2')
BLOCK = {'p', 'div', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'figcaption', 'td', 'th', 'tr', 'text',
         'blockquote', 'aside', 'section', 'header', 'figure', 'ul', 'ol', 'dt', 'dd', 'br', 'time',
         'table', 'g', 'svg', 'footer', 'caption', 'title', 'desc'}
VOID = {'br', 'img', 'hr', 'meta', 'link', 'input', 'source', 'wbr', 'area', 'col', 'embed', 'param', 'track'}
SVG_VOID_OK = True


def spread_files():
    out = []
    for f in sorted(os.listdir(SPREADS)):
        if not f.endswith('.html') or f.startswith('_'):
            continue
        if f.startswith(SKIP):
            continue
        out.append(f)
    return out


class Extract(HTMLParser):
    """Collect (line, text, stack) runs. stack = tuple of (tag, frozenset(classes), attrs-dict)."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.runs = []
        self.skip = 0
        self.attrs_seen = []  # (line, tag, attrs) for every start tag

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        line = self.getpos()[0]
        self.attrs_seen.append((line, tag, a))
        if tag in ('style', 'script') or (tag in ('title', 'desc') and any(t == 'svg' for t, c, x in self.stack)):
            # <style>/<script> and SVG accessibility text (<title>, <desc>) are not printed
            self.skip += 1
            self.stack.append((tag, frozenset(), a))
            return
        if tag in VOID:
            if tag == 'br':
                self.runs.append((line, '\n', tuple(self.stack)))
            return
        if tag in BLOCK:
            self.runs.append((line, '\n', tuple(self.stack)))
        self.stack.append((tag, frozenset((a.get('class') or '').split()), a))

    def handle_startendtag(self, tag, attrs):
        a = dict(attrs)
        self.attrs_seen.append((self.getpos()[0], tag, a))
        if tag == 'br':
            self.runs.append((self.getpos()[0], '\n', tuple(self.stack)))

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        # pop to matching tag
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                if tag in ('style', 'script') or (tag in ('title', 'desc') and any(t == 'svg' for t, c, x in self.stack[:i])):
                    self.skip -= 1
                del self.stack[i:]
                break
        if tag in BLOCK:
            self.runs.append((self.getpos()[0], '\n', tuple(self.stack)))

    def handle_data(self, data):
        if self.skip:
            return
        line = self.getpos()[0]
        # split multi-line data so each piece keeps its own line number
        parts = data.split('\n')
        for k, p in enumerate(parts):
            if k:
                self.runs.append((line + k, ' ', tuple(self.stack)))
            if p:
                self.runs.append((line + k, p, tuple(self.stack)))


_cache = {}


def parse(f):
    if f in _cache:
        return _cache[f]
    src = open(os.path.join(SPREADS, f), encoding='utf-8').read()
    p = Extract()
    p.feed(src)
    p.close()
    _cache[f] = (src, p)
    return _cache[f]


def lines_of(f):
    """visible text per source line: {line: text} (runs on the same line joined)."""
    src, p = parse(f)
    d = defaultdict(str)
    for line, t, st in p.runs:
        d[line] += (' ' if t == '\n' else t)
    return {k: re.sub(r'[ \t]+', ' ', v).strip() for k, v in d.items() if v.strip()}


def blocks_of(f):
    """visible text split into blocks (paragraph-like units) with the starting line and context.
    returns list of (line, text, ctxclasses:set, tags:set, offsets) where offsets maps char index -> line"""
    src, p = parse(f)
    out = []
    cur, cur_line, offs, ctx = [], None, [], None
    for line, t, st in p.runs:
        if t == '\n':
            if cur:
                txt = ''.join(cur)
                out.append((cur_line, txt, ctx, offs))
            cur, cur_line, offs, ctx = [], None, [], None
            continue
        if cur_line is None:
            cur_line = line
            cls = set()
            for tag, c, a in st:
                cls |= set(c)
                cls.add('<' + tag + '>')
            ctx = cls
        offs.append((sum(len(x) for x in cur), line))
        cur.append(t)
    if cur:
        out.append((cur_line, ''.join(cur), ctx, offs))
    res = []
    for line, txt, ctx, offs in out:
        norm = re.sub(r'\s+', ' ', txt)
        if norm.strip():
            res.append((line, txt, ctx, offs))
    return res


def line_at(offs, i):
    ln = offs[0][1]
    for o, l in offs:
        if o <= i:
            ln = l
        else:
            break
    return ln


def visible_text(f):
    return '\n'.join(re.sub(r'\s+', ' ', b[1]).strip() for b in blocks_of(f))


def iter_hits(regex, flags=0):
    rx = re.compile(regex, flags)
    for f in spread_files():
        for line, txt, ctx, offs in blocks_of(f):
            for m in rx.finditer(txt):
                yield f, line_at(offs, m.start()), m, re.sub(r'\s+', ' ', txt).strip(), ctx


def snippet(txt, m, w=70):
    s = max(0, m.start() - w)
    e = min(len(txt), m.end() + w)
    return re.sub(r'\s+', ' ', txt[s:e])


# ---------------------------------------------------------------- checks
def check_quotes(out):
    for f in spread_files():
        for line, txt, ctx, offs in blocks_of(f):
            for m in re.finditer(r'[,.]”', txt):
                kind = 'COMMA-IN' if m.group()[0] == ',' else 'PERIOD-IN'
                # opening quote for this closing quote
                op = txt.rfind('“', 0, m.start())
                quoted = txt[op + 1:m.start() + 1] if op >= 0 else ''
                out.write(f'{kind}\t{f}:{line_at(offs, m.start())}\t[{len(quoted.split())}w]\t{snippet(txt, m, 90)}\n')
            for m in re.finditer(r"[\"']", txt):
                out.write(f'STRAIGHT\t{f}:{line_at(offs, m.start())}\t{snippet(txt, m, 40)}\n')
            for m in re.finditer(r'\S  +\S', txt):
                # only report if the double space is inside one source line (not a line wrap)
                pass
    # double spaces inside a single source line of visible text
    for f in spread_files():
        src, p = parse(f)
        for line, t, st in p.runs:
            if t != '\n' and re.search(r'\S(\u00a0 |\u00a0\u00a0| \u00a0)\S', t):  # spaces collapse in HTML; only NBSP pairs show
                if any(tag == 'pre' for tag, c, a in st):
                    continue
                out.write(f'DOUBLESPACE\t{f}:{line}\t{t.strip()[:120]}\n')


BRIT = r'\b(colou?r(?=s?\b)|colour\w*|honour\w*|favour\w*|labour\w*|harbour\w*|neighbour\w*|behaviour\w*|armour\w*|rumour\w*|vapour\w*|odour\w*|valour\w*|splendour\w*|vigour\w*|humour\w*|centre\w*|theatre\w*|metre\w*|litre\w*|fibre\w*|sombre|spectre\w*|sceptre\w*|lustre|calibre|manoeuvr\w*|travell\w*|traveller\w*|cancell\w*|labell\w*|modell\w*|jewell\w*|marvell\w*|counsell\w*|quarrell\w*|signall\w*|channell\w*|fuelled|levelled|defence\w*|offence\w*|licence\w*|pretence|programme\w*|catalogue\w*|dialogue|analys(e|ed|ing)\b|paralys(e|ed)|\w+is(e|ed|es|ing|ation|ations)\b|gray\w*|grey\w*|mould\w*|plough\w*|sulphur|aluminium|tyre\w*|kerb|draught\w*|grovell\w*|whilst|amongst|learnt|spelt|burnt|dreamt|leapt|towards|storey\w*|pyjamas|cheque|enrol\w*|fulfil\b|skilful\w*|wilful\w*|instal\b|judgement|ageing|mediaeval|encyclopaedi\w*|archaeolog\w*|palaeo\w*|anaesth\w*|foetus|oesophag\w*|paediatr\w*|aesthetic\w*|axe\b|axes\b)'
ISE_OK = {'rise', 'rises', 'risen', 'arise', 'arises', 'arising', 'wise', 'otherwise', 'likewise', 'clockwise',
          'precise', 'concise', 'promise', 'promised', 'promises', 'promising', 'premise', 'surprise', 'surprised',
          'surprises', 'surprising', 'exercise', 'exercised', 'exercises', 'exercising', 'advertise', 'advise',
          'advised', 'advises', 'revise', 'revised', 'revises', 'revising', 'devise', 'devised', 'supervise',
          'supervised', 'televise', 'compromise', 'compromised', 'franchise', 'merchandise', 'enterprise',
          'disguise', 'disguised', 'chastise', 'chastised', 'despise', 'despised', 'demise', 'excise', 'incise',
          'incised', 'circumcise', 'circumcised', 'improvise', 'improvised', 'comprise', 'comprised', 'comprises',
          'raise', 'raised', 'raises', 'raising', 'praise', 'praised', 'praises', 'praising', 'poise', 'poised',
          'noise', 'noises', 'cruise', 'bruise', 'bruised', 'guise', 'paradise', 'treatise', 'treatises', 'expertise',
          'mise', 'anise', 'elise', 'louise', 'denise', 'sunrise', 'sunrises', 'uprise', 'uprising', 'uprisings',
          'reprise', 'apprise', 'vise', 'arise', 'rising', 'raisins', 'cerise', 'valise', 'concisely', 'precisely',
          'artemise', 'artemisia', 'reprised', 'demised', 'premised', 'mises', 'franchises', 'enterprises',
          'compromises', 'devises', 'advertised', 'exorcise', 'exorcised', 'comprising', 'premises', 'disguises'}


def check_spelling(out):
    rx = re.compile(BRIT, re.I)
    for f, line, m, txt, ctx in iter_hits(BRIT, re.I):
        w = m.group().lower()
        if re.fullmatch(r'\w+is(e|ed|es|ing|ation|ations)', w) and w in ISE_OK:
            continue
        if re.fullmatch(r'\w+is(e|ed|es|ing|ation|ations)', w) and not re.search(
                r'(ali|ani|ri|ti|ci|gni|mi|ni|li|ri|pi|vi|si|zi|hi|di|bi|oni|ari|eri|ori|uri|cti|nti|sti|pti)s(e|ed|es|ing|ation|ations)$', w):
            continue
        q = 'Q' if ('<blockquote>' in ctx or 'source' in ctx or 'quote' in ctx or 'pull' in ctx) else ' '
        out.write(f'{m.group()}\t{q}\t{f}:{line}\t{snippet(txt, m, 60)}\n')


def check_dates(out):
    pats = [
        ('BC/AD', r'\b(BC|AD|B\.C\.|A\.D\.)\b'),
        ('MONTH-DAY', r'\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(st|nd|rd|th)?\b'),
        ('DAYMONTH', r'\b\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)\b'),
        ('HYPHEN-RANGE', r'\b\d{1,4}\s?-\s?\d{1,4}\b'),
        ('CIRCA', r'\b(c\.|ca\.|circa)\s?\d'),
        ('ABOUT', r'\b(about|around)\s+\d'),
        ('NOSEP', r'(?<![\d,.#/:–-])\b\d{5,}\b'),
        ('SEP4', r'(?<![\d,.])\b\d,\d{3}\b(?![,\d])'),
        ('PCT', r'(per ?cent|percent|%)'),
        ('CENTURY', r'\b\d{1,2}(st|nd|rd|th)[- ]century\b'),
        ('HUNDREDS', r'\b\d{1,2}00s\b'),
    ]
    for name, rx in pats:
        for f, line, m, txt, ctx in iter_hits(rx):
            out.write(f'{name}\t{f}:{line}\t{snippet(txt, m, 50)}\n')


def check_xref(out):
    """xref spans: number range, visible text, and the sentence around each (for promise testing)."""
    for f in spread_files():
        src, p = parse(f)
        # walk runs to collect text inside xref spans
        cur = None
        for line, t, st in p.runs:
            inx = [a for tag, c, a in st if 'xref' in c]
            if inx:
                a = inx[-1]
                key = (line, a.get('data-chapter'))
                if cur is None or cur[0] != id(a):
                    if cur:
                        out.write(cur[1])
                    cur = [id(a), '']
                    cur[1] = f'XREF\t{f}:{line}\tdata-chapter={a.get("data-chapter")}\ttext='
                if t != '\n':
                    cur[1] += t
            else:
                if cur:
                    out.write(cur[1] + '\n')
                    cur = None
        if cur:
            out.write(cur[1] + '\n')


def xref_records():
    recs = []
    for f in spread_files():
        for line, txt, ctx, offs in blocks_of(f):
            pass
        src, p = parse(f)
        # rebuild: for each block, find xref spans by marker insertion
    return recs


def check_kicker(out):
    for f in spread_files():
        for line, txt, ctx, offs in blocks_of(f):
            if 'kicker' in ctx:
                out.write(f'KICKER\t{f}:{line}\t{re.sub(chr(10), " ", txt).strip()}\n')


def check_structure(out):
    for f in spread_files():
        src, p = parse(f)
        secs = [(l, a) for l, t, a in p.attrs_seen if t == 'section' and 'spread' in (a.get('class') or '')]
        h1 = [l for l, t, a in p.attrs_seen if t == 'h1']
        kick = [l for l, t, a in p.attrs_seen if 'kicker' in (a.get('class') or '').split()]
        if len(secs) != 1:
            out.write(f'SECTIONS={len(secs)}\t{f}\n')
        for l, a in secs:
            out.write(f'SEC\t{f}:{l}\tpart={a.get("data-part")}\tch={a.get("data-chapter")}\tfrom={a.get("data-from")}\tto={a.get("data-to")}\ttitle={a.get("data-title")!r}\tfurn={a.get("data-furniture")}\th1={len(h1)}\tkicker={len(kick)}\n')


def check_images(out):
    reg = json.load(open(os.path.join(ROOT, 'assets', 'images.json')))
    used = defaultdict(list)
    for f in spread_files():
        src, p = parse(f)
        for l, t, a in p.attrs_seen:
            if 'data-img' in a:
                used[a['data-img']].append(f'{f}:{l}')
    # also count skipped files' usage so we do not call an id unused because its spread was skipped
    skipped_use = set()
    for f in os.listdir(SPREADS):
        if f.endswith('.html') and f.startswith(SKIP):
            for m in re.finditer(r'data-img="([^"]+)"', open(os.path.join(SPREADS, f)).read()):
                skipped_use.add(m.group(1))
    for k, v in sorted(used.items()):
        files = sorted(set(x.split(':')[0] for x in v))
        if len(files) > 1:
            out.write(f'MULTI\t{k}\t' + ' '.join(files) + '\n')
        if k not in reg:
            out.write(f'MISSING\t{k}\t' + ' '.join(v) + '\n')
    for k in sorted(reg):
        if k not in used and k not in skipped_use:
            out.write(f'UNUSED\t{k}\n')


def check_myth(out):
    for f in spread_files():
        bl = blocks_of(f)
        for line, txt, ctx, offs in bl:
            if 'claim' in ctx and 'myth' in ctx:
                out.write(f'CLAIM\t{f}:{line}\t{re.sub(r"\s+", " ", txt).strip()}\n')
            elif 'truth' in ctx and 'myth' in ctx:
                out.write(f'TRUTH\t{f}:{line}\t{re.sub(r"\s+", " ", txt).strip()[:300]}\n')


def check_credits(out):
    rx = r'(\btr\.\s*[^,;)<]{2,60}(,\s*[^;)]{0,30}\d{4})?|\btrans\.|translated by|translation by|translated for this book|our translation)'
    for f, line, m, txt, ctx in iter_hits(rx, re.I):
        out.write(f'{f}:{line}\t{snippet(txt, m, 80)}\n')


def check_present(out):
    rx = r'\b(today|now|nowadays|still|currently|recently|so far|to date|as this book went to press|at present|these days|this year|largest ever|oldest known|newest|latest|ongoing|continues? to|is being|are being|in \d{4}, )\b'
    for f, line, m, txt, ctx in iter_hits(rx, re.I):
        out.write(f'{m.group()}\t{f}:{line}\t{snippet(txt, m, 90)}\n')


def check_money(out):
    rx = r'([$€£¥]\s?\d|\b\d[\d,.]*\s?(dollars?|euros?|pounds? sterling|million dollars|cents?|drachmas?|obols?|talents?|staters?|minas?|denarii|sesterces)\b|\b(dollars?|euros?|price|cost|paid|pay|worth|sold for|wage)\b)'
    for f, line, m, txt, ctx in iter_hits(rx, re.I):
        out.write(f'{f}:{line}\t{snippet(txt, m, 70)}\n')


CHECKS = {
    'quotes': check_quotes, 'spelling': check_spelling, 'dates': check_dates, 'xref': check_xref,
    'kicker': check_kicker, 'structure': check_structure, 'images': check_images, 'myth': check_myth,
    'credits': check_credits, 'present': check_present, 'money': check_money,
}


def main():
    a = sys.argv[1:]
    if not a:
        print(__doc__)
        return
    cmd = a[0]
    if cmd == 'dump':
        od = a[1] if len(a) > 1 else '/tmp/audit-dump'
        os.makedirs(od, exist_ok=True)
        for f in spread_files():
            with open(os.path.join(od, f.replace('.html', '.txt')), 'w') as o:
                for line, txt, ctx, offs in blocks_of(f):
                    o.write(f'{line}\t{re.sub(r"\s+", " ", txt).strip()}\n')
        with open(os.path.join(od, 'ALL.txt'), 'w') as o:
            for f in spread_files():
                for line, txt, ctx, offs in blocks_of(f):
                    o.write(f'{f}:{line}\t{re.sub(r"\s+", " ", txt).strip()}\n')
    elif cmd == 'grep':
        for f, line, m, txt, ctx in iter_hits(a[1], re.I if '-i' in a else 0):
            print(f'{f}:{line}\t{snippet(txt, m, 80) if "--ctx" not in a else txt}')
    elif cmd == 'check':
        o = open(a[2], 'w') if len(a) > 2 else sys.stdout
        CHECKS[a[1]](o)
    elif cmd == 'all':
        od = a[1]
        os.makedirs(od, exist_ok=True)
        for k, fn in CHECKS.items():
            with open(os.path.join(od, k + '.tsv'), 'w') as o:
                fn(o)



# ---------------------------------------------------------------- xref promises
STOP = set('''The A An In On At Of And But Or For To From With By As It Its This That These Those His Her Their Our
He She They We You I Chapter Chapters See Part Prologue BCE CE Greek Greeks Athens Athenian Athenians When Where What Who
Why How After Before Later Most Some Many One Two Three Each Every Here There Then Today Not No More Also Only Even
Above Below Left Right Top Bottom Next Previous Book Books Museum Metropolitan Art New York British London Paris'''.split())


def xref_records():
    """yield (file, line, chapter_attr, visible_text, block_text, offset) for every span.xref"""
    out = []
    for f in spread_files():
        src, p = parse(f)
        # rebuild block texts while marking xref runs
        cur, cur_line, spans, inx_prev = [], None, [], None
        def flush():
            if cur:
                txt = ''.join(t for t, _ in cur)
                pos = 0
                marks = []
                for t, a in cur:
                    if a is not None:
                        marks.append((pos, pos + len(t), a))
                    pos += len(t)
                # merge consecutive pieces of the same span
                merged = []
                for s, e, a in marks:
                    if merged and merged[-1][2] is a and merged[-1][1] == s:
                        merged[-1] = (merged[-1][0], e, a)
                    else:
                        merged.append((s, e, a))
                for s, e, a in merged:
                    out.append((f, a['_line'], a.get('data-chapter'), txt[s:e], txt, s))
        for line, t, st in p.runs:
            if t == '\n':
                flush(); cur = []; continue
            xa = None
            for tag, c, a in st:
                if 'xref' in c:
                    xa = a
            if xa is not None and '_line' not in xa:
                xa['_line'] = line
            cur.append((t, xa))
        flush()
    return out


def chapter_texts():
    d = defaultdict(str)
    for f in spread_files():
        m = re.match(r'p\d-c(\d\d)-', f)
        if m and m.group(1) not in ('00', '99'):
            d[int(m.group(1))] += '\n' + visible_text(f)
    return d


def check_xrefs(out):
    recs = xref_records()
    ct = chapter_texts()
    for f, line, ch, vis, txt, s in recs:
        vis_n = re.sub(r'\s+', ' ', vis).strip()
        try:
            n = int(ch)
        except (TypeError, ValueError):
            out.write(f'BADATTR\t{f}:{line}\t{ch!r}\t{vis_n}\n'); continue
        nums = [int(x) for x in re.findall(r'\d+', vis_n)]
        if not (1 <= n <= 45):
            out.write(f'RANGE\t{f}:{line}\t{n}\t{vis_n}\n')
        if n not in nums:
            out.write(f'TEXT\t{f}:{line}\tdata={n}\t{vis_n}\n')
        own = re.match(r'p\d-c(\d\d)-', f)
        # the sentence the pointer belongs to: text before the span, minus trailing pointers/punctuation;
        # if the pointer follows a full stop, it points from the sentence just ended
        t = re.sub(r'\s+', ' ', txt)
        pre = t[:s]
        pre = re.sub(r'(\s*(Chapters?|and|,|·|\(|see|See|More in|More:|→)\s*\d*)+\s*$', '', pre).rstrip(' (·→:')
        body = pre.rstrip('.;:)” ')
        cut = max(body.rfind('. '), body.rfind('? '), body.rfind('! '))
        sent = pre[cut + 1:] if cut >= 0 else pre
        sent = sent[-200:]
        if len(sent.strip()) < 3:
            sent = t[max(0, s - 200):s]
        keys = [w for w in re.findall(r"\b[A-Z][\w’-]{2,}", sent) if w not in STOP]
        keys = [re.sub(r'’s?$', '', k) for k in keys if re.sub(r'’s?$', '', k) not in STOP]
        lower_keys = [w for w in re.findall(r'\b[a-z]{5,}\b', sent) if w not in ('which', 'their', 'about', 'there', 'where', 'later', 'first', 'chapter')][-5:]
        tgt = ct.get(n, '')
        hit = [k for k in keys if k in tgt]
        lh = [k for k in lower_keys if re.search(r'\b' + k[:-1], tgt)]
        if (keys and not hit) or (not keys and not lh):
            out.write(f'PROMISE?\t{f}:{line}\t→{n}\tkeys={keys[-5:]}|{lower_keys}\t…{sent[-170:]}\n')


CHECKS['xrefs'] = check_xrefs


if __name__ == '__main__':
    main()
