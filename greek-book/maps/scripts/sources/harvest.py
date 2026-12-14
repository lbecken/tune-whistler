#!/usr/bin/env python3
"""Harvest translation credits from spreads/*.html.
Rerun: python3 /tmp/claude-0/s/569447175945/scratchpad/sources/harvest.py [--review|--issues]
Prints author -> translation(s) -> chapters, from 'tr. Name, year' / 'trans.' credits as printed."""
import re, glob, html, sys, collections
ROOT = '/home/user/tune-whistler/greek-book/spreads/'
ROMAN = {1:'I',2:'II',3:'III',4:'IV',5:'V',6:'VI',7:'VII',8:'VIII'}

# translator key (regex on the credited name) -> (display name, default ancient author)
TR = [
 (r'^Butcher and Lang|^S\. H\. Butcher and A\. Lang', ('S. H. Butcher and A. Lang', 'Homer')),
 (r'^(S\. H\. )?Butcher', ('S. H. Butcher', 'Aristotle')),
 (r'^Gilbert Murray', ('Gilbert Murray', 'Orphic gold tablet')),
 (r'^(A\. T\. )?Murray', ('A. T. Murray', 'Homer')),
 (r'^(H\. G\. )?Evelyn-White', ('H. G. Evelyn-White', 'Hesiod')),
 (r'^(A\. D\. )?Godley', ('A. D. Godley', 'Herodotus')),
 (r'^Macaulay', ('G. C. Macaulay', 'Herodotus')),
 (r'^(R\. |Richard )?Crawley', ('R. Crawley', 'Thucydides')),
 (r'^(B\. |Bernadotte )?Perrin', ('B. Perrin', 'Plutarch')),
 (r'^Babbitt', ('F. C. Babbitt', 'Plutarch')),
 (r'^M\. Morgan$|^J\. Philips', ('rev. W. W. Goodwin', 'Plutarch')),
 (r'^(M\. H\. )?Morgan', ('M. H. Morgan', 'Vitruvius')),
 (r'^(B\. )?Jowett', ('B. Jowett', 'Plato')),
 (r'^H\. W\. and F\. G\. Fowler|^H\. W\.$', ('H. W. and F. G. Fowler', 'Lucian')),
 (r'^(H\. N\. )?Fowler', ('H. N. Fowler', 'Plato')),
 (r'^(J\. G\. )?Frazer', ('J. G. Frazer', 'Pausanias')),
 (r'^(F\. G\. )?Kenyon', ('F. G. Kenyon', 'Aristotle')),
 (r'^(H\. W\. )?Smyth', ('H. W. Smyth', 'Aeschylus')),
 (r'^(R\. C\. )?Jebb', ('R. C. Jebb', 'Sophocles')),
 (r'^E\. P\. Coleridge', ('E. P. Coleridge', 'Euripides')),
 (r'^(B\. B\. )?Rogers', ('B. B. Rogers', 'Aristophanes')),
 (r'^R\. W\. Rogers', ('R. W. Rogers', 'Cyrus Cylinder')),
 (r'^W\. J\. M\. Starkie', ('W. J. M. Starkie', 'Aristophanes')),
 (r'^(W\. R\. )?Paton', ('W. R. Paton', 'Greek Anthology')),
 (r'^(J\. )?Burnet', ('J. Burnet', 'Early philosophers')),
 (r'^(F\. )?Adams', ('F. Adams', 'Hippocratic writings')),
 (r'^(J\. )?Bostock', ('J. Bostock and H. T. Riley', 'Pliny the Elder')),
 (r'^H\. T\. Riley', ('H. T. Riley', 'Plautus')),
 (r'^(R\. D\. )?Hicks', ('R. D. Hicks', 'Diogenes Laertius')),
 (r'^(H\. L\. )?Jones', ('H. L. Jones', 'Strabo')),
 (r'^Hamilton', ('H. C. Hamilton and W. Falconer', 'Strabo')),
 (r'^(E\. J\. )?Chinnock', ('E. J. Chinnock', 'Arrian')),
 (r'^(J\. S\. )?Watson', ('J. S. Watson', 'Justin')),
 (r'^(Evelyn )?Shuckburgh', ('E. S. Shuckburgh', 'Polybius')),
 (r'^Heath', ('T. L. Heath', 'Archimedes')),
 (r'^(C\. D\. )?Yonge', ('C. D. Yonge', '?Yonge')),
 (r'^(C\. L\. )?Brownson', ('C. L. Brownson', 'Xenophon')),
 (r'^(E\. C\. )?Marchant', ('E. C. Marchant', 'Xenophon')),
 (r'^(H\. G\. )?Dakyns', ('H. G. Dakyns', 'Xenophon')),
 (r'^(G\. |George )?Norlin', ('G. Norlin', 'Isocrates')),
 (r'^A\. W\. Pickard', ('A. W. Pickard-Cambridge', 'Demosthenes')),
 (r'^Arthur Hort', ('A. Hort', 'Theophrastus')),
 (r'^D’Arcy', ('D’Arcy W. Thompson', 'Aristotle')),
 (r'^F\. H\. Peters', ('F. H. Peters', 'Aristotle')),
 (r'^Rolfe', ('J. C. Rolfe', 'Suetonius')),
 (r'^Keyes', ('C. W. Keyes', 'Cicero')),
 (r'^Sandys', ('J. Sandys', 'Pindar')),
 (r'^Seaton', ('R. C. Seaton', 'Apollonius of Rhodes')),
 (r'^J\. Banks', ('J. Banks', 'Tyrtaeus')),
 (r'^Greenwood', ('J. G. Greenwood', 'Heron')),
 (r'^Spillan', ('Spillan and Edmonds', 'Livy')),
 (r'^Fairclough', ('H. R. Fairclough', 'Horace')),
 (r'^Thackeray', ('H. St. J. Thackeray', 'Letter of Aristeas')),
 (r'^T\. W\. Rhys Davids', ('T. W. Rhys Davids', 'Questions of King Milinda')),
 (r'^Zenos', ('A. C. Zenos', 'Socrates Scholasticus')),
 (r'^Freese', ('J. H. Freese', 'Photius')),
 (r'^Grenfell', ('B. P. Grenfell and A. S. Hunt', 'Papyri from Oxyrhynchus')),
 (r'^(S\. |Stephen )?Lambert|^E\. Stewart', ('Attic Inscriptions Online', 'Athenian inscriptions')),
 (r'^King', ('L. W. King and R. C. Thompson', 'Darius, Behistun inscription')),
 (r'^J\. H\. Breasted', ('J. H. Breasted', 'Ramesses III, Medinet Habu')),
 (r'^J\. Ph\. Vogel', ('J. Ph. Vogel', 'Heliodorus pillar')),
 (r'^Emily Wilson', ('Emily Wilson', 'NOT A QUOTATION (reading list)')),
 (r'^Galanakis', ('Galanakis', 'MODERN (Greek law of 1834)')),
]
# context overrides: (file substring, name regex, year or None, context regex in the 200 chars before) -> author
OVR = [
 ('', r'Jowett', '1885', None, 'Aristotle'),
 ('p3-c16-s1', r'Jowett', None, r'Aristotle', 'Aristotle'),
 ('p3-c16-s3', r'Jowett', None, r'Aristotle', 'Aristotle'),
 ('', r'Frazer', '1921', None, 'Apollodorus'),
 ('', r'Evelyn-White', None, r'Hymn to Demeter', 'Homeric Hymns'),
 ('', r'Yonge', '1854', None, 'Athenaeus'),
 ('', r'Yonge', '1855', None, 'Philo of Alexandria'),
 ('', r'Yonge', '1862', None, 'Ammianus Marcellinus'),
 ('', r'Yonge', '1877', None, 'Cicero'),
 ('', r'Yonge', '1853', None, 'Cicero'),
 ('', r'Heath', '1908', None, 'Euclid'),
 ('', r'Heath', '1913', None, 'Aristarchus'),
 ('p7-c40-s1', r'Heath', '1897', r'Tzetzes', 'Tzetzes'),
 ('p7-c40-s1', r'Heath', '1897', r'Pappus|Give me a place', 'Archimedes'),
 ('', r'Dakyns', '1892', None, 'Old Oligarch'),
 ('', r'Paton', None, r'Antipater', 'Greek Anthology'),
]
def chap(fn):
    m = re.match(r'p(\d)-c(\d\d)', fn)
    p, c = int(m.group(1)), int(m.group(2))
    if p == 0: return 'Prologue' if c == 1 else 'front'
    if p == 9: return 'back'
    if c == 0: return f'Part {ROMAN[p]} opener'
    if c == 99: return f'Part {ROMAN[p]} timeline'
    return str(c)

CRED = re.compile(r'\b(tr\.|trans\.|Tr\.|Trans\.)\s+(.+?)(?=,\s*\d{4}|\s\d{4}|\)|·|;|\s(?:rev\.)|$|,\s*(?:Attic|Everyman|Books|\d)|\s(?=[A-Z][a-z]{2,}(?!\.)))')
def texts():
    for f in sorted(glob.glob(ROOT + '*.html')):
        fn = f.split('/')[-1]
        if fn.startswith('p9'): continue   # back matter is not harvested
        s = open(f).read()
        s = re.sub(r'<style.*?</style>', '', s, flags=re.S)
        s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
        t = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s)))
        t = re.sub(r' ([,\.\)])', r'\1', t)
        yield fn, t

def harvest():
    out = []
    for fn, t in texts():
        for m in re.finditer(r'\b(tr\.|trans\.|Tr\.|Trans\.)\s+((?:(?:[A-Z][a-z]?\.|[A-Z][\w’\'\-]+)(?:\s+(?:and|&)\s+|\s+(?=[A-Z])|(?=[,\)·;:\s\.]|$)))+)', t):
            kind, name = m.group(1), m.group(2).strip()
            rest = t[m.end(2):m.end(2)+40]
            ym = re.match(r'\s*(?:\(Everyman ed\.,\s*|,\s*rev\. W\. W\. Goodwin,\s*|,\s*|\s+)(\d{4})', rest)
            y = ym.group(1) if ym else None
            if name.startswith('Richard Crawley (Everyman'): name = 'Richard Crawley'
            disp = auth = None
            for rx, (d, a) in TR:
                if re.search(rx, name): disp, auth = d, a; break
            if disp is None: disp, auth = name, '??'
            before = t[max(0, m.start() - 200):m.start()]
            for fsub, nrx, yr, crx, a in OVR:
                if fsub in fn and re.search(nrx, name) and (yr is None or yr == y) and (crx is None or re.search(crx, before)):
                    auth = a; break
            full = t[m.start():m.end(2)+ (ym.end() if ym else 0)]
            out.append(dict(fn=fn, ch=chap(fn), kind=kind, name=name, disp=disp, year=y, author=auth, raw=full, before=before[-90:]))
    return out

if __name__ == '__main__':
    rows = harvest()
    if '--table' in sys.argv: rows = []
    if '--review' in sys.argv:
        for r in rows: print(f"{r['fn'][:14]:14} {r['author'][:22]:22} {r['disp'][:22]:22} {r['year'] or '----'} | {r['raw'][:50]:50} | {r['before']}")
        sys.exit()
    if '--issues' in sys.argv:
        for r in rows:
            if r['kind'] != 'tr.': print('TRANS.', r['fn'], '|', r['raw'])
        for r in rows:
            if not r['year']: print('NOYEAR', r['fn'], '|', r['raw'])
        sys.exit()
    agg = collections.OrderedDict()
    for r in rows:
        a = agg.setdefault(r['author'], collections.OrderedDict())
        d = a.setdefault(r['disp'], {'years': set(), 'ch': []})
        if r['year']: d['years'].add(r['year'])
        if r['ch'] not in d['ch']: d['ch'].append(r['ch'])
    for a in sorted(agg):
        for d, v in agg[a].items():
            print(f"{a:28} | {d:32} | {', '.join(sorted(v['years'])) or '(no year)':22} | {', '.join(v['ch'])}")

def fullest():
    """Fullest printed form of each translator's name, from the credits themselves."""
    rows = harvest(); best = {}
    for r in rows:
        n = re.sub(r'\s+(Chapter|Scientists|Hippolytus|He|A|After|What|The|Runner|Pankratiasts|One|Scylla.*)$', '', r['name'])
        if len(n) > len(best.get(r['disp'], '')): best[r['disp']] = n
    return best

def ranges(chs):
    nums = sorted({int(c) for c in chs if c.isdigit()}); other = [c for c in chs if not c.isdigit()]
    out = []; i = 0
    while i < len(nums):
        j = i
        while j + 1 < len(nums) and nums[j+1] == nums[j] + 1: j += 1
        out.append(f'{nums[i]}–{nums[j]}' if j - i >= 2 else (f'{nums[i]}, {nums[j]}' if j > i else str(nums[i])))
        i = j + 1
    return ', '.join(([ 'Prologue'] if 'Prologue' in other else []) + out), [o for o in other if o != 'Prologue']
if '--table' in sys.argv:
    rows = harvest(); fb = fullest(); agg = collections.OrderedDict()
    for r in rows:
        d = agg.setdefault((r['author'], r['disp']), {'years': set(), 'ch': []})
        if r['year']: d['years'].add(r['year'])
        if r['ch'] not in d['ch']: d['ch'].append(r['ch'])
    for (a, disp), v in sorted(agg.items()):
        rr, oth = ranges(v['ch'])
        print(f"{a:26} | {fb.get(disp, disp):34} | {', '.join(sorted(v['years'])) or '—':28} | {rr} {oth if oth else ''}")
