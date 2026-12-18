#!/usr/bin/env python3
"""Builds the year-by-year Little 500 fields that index.html carries (the block between the
`// <l500-fields>` markers).

Source: the IU Student Foundation results spreadsheets, linked from
https://www.myiu.org/events/little500/results.html
  little-500-race.xlsx            every finishing order, men 1951- and women 1988-
  little-500-qualifications.xlsx  every qualifying order (place 1 is the pole, the green jersey)
  little-500-team-pursuit.xlsx    Team Pursuit winners, 1994- (the white jersey stand-in, see WHITE)

Run:  python3 tools/build_fields.py <folder holding the three .xlsx files>
It rewrites the block in index.html in place. Needs openpyxl.
"""
import collections, colorsys, hashlib, json, os, re, sys
import openpyxl

SRC = sys.argv[1] if len(sys.argv) > 1 else '.'
HTML = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'index.html')

# ---------- names ----------
# The sheets were typed by hand over 75 years: typos, stray quotes, "(M" / "(W)" tags, "Cycling"
# on and off. key() folds the spellings of one team together; FIX maps the typos that survive it.
FIX = {
    'alphaepsilonpi': 'Alpha Epsilon Pi', 'alphassigmaphi': 'Alpha Sigma Phi', 'altaashton': 'ALTAshton',
    'amalgan': 'Amalgam', 'achtung': 'Achtung', 'beachriders': 'Beach Riders', 'chaingang': 'Chain Gang',
    'chihphi': 'Chi Phi', 'collinsbucaneers': 'Collins Buccaneers', 'collinsgratias': 'Collins Graitas',
    'cosomicdebris': 'Cosmic Debris', 'deltlachi': 'Delta Chi', 'deltlataudelta': 'Delta Tau Delta',
    'deltlaupsilon': 'Delta Upsilon', 'doddds': 'Dodds House', 'dodddshouse': 'Dodds House', 'dodds': 'Dodds House', 'doddshouse': 'Dodds House',
    'doddshousegargoyles': 'Dodds House', 'thedoddshouse': 'Dodds House', 'ellliothouse': 'Elliott House',
    'evans': 'Evans Scholars', 'evansscholers': 'Evans Scholars', 'evensscholars': 'Evans Scholars',
    'fergasonhouse': 'Ferguson House', 'ferguson': 'Ferguson House', 'fiji': 'Phi Gamma Delta',
    'jenkinsongtround': 'Jenkinson Ground', 'jetblach': 'JETBLACH', 'kapasigma': 'Kappa Sigma',
    'kappadeeltarho': 'Kappa Delta Rho', 'kappadetlarho': 'Kappa Delta Rho', 'lamdachialpha': 'Lambda Chi Alpha',
    'lambdachi': 'Lambda Chi Alpha', 'lisihi': 'LiSiHi', 'parrothead': 'Parrothead', 'phideltlatheta': 'Phi Delta Theta',
    'phikappaptau': 'Phi Kappa Tau', 'pikapaphi': 'Pi Kappa Phi', 'rainbow': 'Rainbow', 'ridedmc': 'RideDMC',
    'rogeri': 'Rogers I', 'rueterhouse': 'Ruter House', 'sigmaalphaepsi9lon': 'Sigma Alpha Epsilon',
    'sogmaalphaepsilon': 'Sigma Alpha Epsilon', 'sigmanufraternity': 'Sigma Nu', 'southballb': 'South Hall B',
    'thecutters': 'Cutters', 'cutters': 'Cutters', 'thecorleones': 'The Corleones', 'corleones': 'The Corleones',
    'thedunnhouse': 'Dunn House', 'thestewbums': 'Stew Bums', 'trophydash': 'Trophy Dash',
    'viciousanddelcious': 'Vicious & Delicious', 'wilkicoop': 'Willkie Co-op', 'wilkiecoop': 'Willkie Co-op',
    'wilkie': 'Willkie', 'wilkiesouth10': 'Willkie South 10', 'wilkiesouth3': 'Willkie South 3',
    'wilkiesouthiii': 'Willkie South III', 'wilkiesystemw': 'Willkie System W', 'wilkievii': 'Willkie VII',
    'willkiesosuthfive': 'Willkie South Five', 'wrightcucling': 'Wright', 'youngpioneer': 'Young Pioneers',
    'ziegler': 'Zeigler', 'teamsofa': 'Team SoFA', 'sofa': 'Team SoFA', 'zieglercollins': 'Zeigler',
    'northhallcfriars': 'North Hall Friars', 'towersb2briscoe': 'Towers B-2', 'forestgoodbody': 'Forest Hall',
    'ridetmc': 'TMC', 'iumensrugby': "IU Men's Rugby", 'funkysfunkinhotsprockets': "Funky's Funkin' Hot Sprockets",
    'funkys': "Funky's Funkin' Hot Sprockets", 'gdis': 'GDIs', 'briscoeras': 'Briscoe RAs', 'hoosierclimber': 'Hoosier Climber',
    'jungleexpress': 'Jungle Express', 'ski': 'SKI', 'csf': 'CSF', 'cru': 'Cru', '3ph': '3PH', 'macro': 'MACRO',
    'legion': 'LEGION', 'tfat': 'T.F.A.T.', 'godspeed': 'Godspeed', 'thetachi': 'Theta Chi',
    'phigammadelta': 'Phi Gamma Delta', 'deltakappaepsilon': 'Delta Kappa Epsilon',
    # women
    'alphxidelta': 'Alpha Xi Delta', 'alphaomicornpi': 'Alpha Omicron Pi', 'alphaomnicronpi': 'Alpha Omicron Pi',
    'alphadeltlapi': 'Alpha Delta Pi', 'alplhaepsilonphi': 'Alpha Epsilon Phi', 'centipedalforce': 'Centripedal Force',
    'confuoco': 'Con Fuoco', 'cyledelics': 'Cycledelics', 'deltazetsa': 'Delta Zeta', 'denovo': 'De Novo',
    'fosterniverana': 'Foster Nirvana', 'foster4cs': 'Foster 4ce', 'indpendentcouncil': 'Independent Council',
    'landsharks': 'Landsharks', 'roadrunners': 'Roadrunners', 'rideon': 'RideOn', 'teammarshal': 'Team Marshall',
    'teamsteller': 'Team Stellar', 'tridelts': 'Delta Delta Delta', 'vitalita': 'Vitalita!', 'wildthingforest': 'Wild Thing',
    'teterbtp': 'Teter BTP', 'teterbpt': 'Teter BTP', 'systemwwillkie': 'System W Willkie', 'systemwillkie': 'System W Willkie',
    'nursing': 'IU Nursing', 'chaarg': 'CHAARG', 'salt': 'SALT', 'wsr': 'WSR', 'melanzana': 'Melanzana',
}
def clean(t):
    t = str(t).replace('\\"', '').replace('\\s', 's').replace("\\'", '').replace('\\', "'")
    t = re.sub(r'\*+|\?|#|!', '', t)
    t = re.sub(r'\((4th run|Collins|Wright Quad|Wright|Friars|M|W)\)?', '', t)
    t = re.sub(r'\s*-+\s*(MQ|Wright Quad)$', '', t.strip())
    t = re.sub(r'\b[a-z]', lambda m: m.group().upper(), t) if re.match(r'[a-z]', t) or ' south ' in t else t
    t = re.sub(r'\s+(Cycling|Men|Women|Women Cycling)$', '', t.strip(), flags=re.I)
    t = re.sub(r'\s+1$', '', t.strip())           # "Melanzana 1" (a team's first entry in an event)
    return re.sub(r'\s+', ' ', t).strip(" '")
def key(t): return re.sub(r'[^a-z0-9]', '', t.lower())

# ---------- colours ----------
# Fraternity and sorority colours are each organization's own published colours, turned into a jersey
# and a trim. Everything else is a guess or a stand-in: residence halls and independents get a steady
# colour hashed from the name. Nobody's own kit is the champion's yellow, the pole's green or white
# (white is the Cutters' kit and the Spring Series jersey), so those three always read as jerseys.
KNOWN = {
    # the ten the game has always had keep the colours it gave them
    'Cutters': ('#f4f4f0', '#c8102e'), 'Black Key Bulls': ('#16161a', '#ffd400'), 'Sigma Alpha Epsilon': ('#1f3a93', '#d4af37'),
    'Phi Gamma Delta': ('#6a2c91', '#ffffff'), 'Phi Delta Theta': ('#0b2545', '#9fb7d9'), 'Delta Tau Delta': ('#7fb3e0', '#4b2a7b'),
    'Sigma Phi Epsilon': ('#ff7a00', '#111111'), 'Cinzano': ('#00a6a6', '#ffffff'), 'Chi Alpha': ('#2a2a2a', '#e6e6e6'),
    'Human Wheels': ('#ff4fa3', '#1a1a1a'),
    # fraternities
    'Acacia': ('#1b1b1b', '#c9a227'), 'Alpha Epsilon Pi': ('#2456b8', '#f2c230'), 'Alpha Sigma Phi': ('#8c1c2c', '#a9a9a9'),
    'Alpha Tau Omega': ('#2a7de1', '#f2c230'), 'Beta Theta Pi': ('#8fc1e8', '#f3a6c0'), 'Chi Phi': ('#c8102e', '#1f3a93'),
    'Delta Chi': ('#c21b1b', '#e8d29a'), 'Delta Upsilon': ('#c9a227', '#1f3a93'), 'Kappa Sigma': ('#b3122b', '#1c8a43'),
    'Lambda Chi Alpha': ('#4f2d7f', '#2e9d5a'), 'Phi Kappa Psi': ('#a3161c', '#1d5c38'), 'Phi Kappa Tau': ('#a51c30', '#c9a227'),
    'Phi Kappa Theta': ('#5b2a86', '#c9a227'), 'Phi Kappa Sigma': ('#101010', '#b8962e'), 'Phi Sigma Kappa': ('#b0127a', '#c8c8c8'),
    'Pi Kappa Alpha': ('#7b1e2b', '#d4af37'), 'Pi Kappa Phi': ('#1f4fbf', '#f2c230'), 'Sigma Alpha Mu': ('#6b3fa0', '#ffffff'),
    'Sigma Chi': ('#3a78c9', '#d4af37'), 'Sigma Nu': ('#232323', '#e9c349'), 'Sigma Pi': ('#b79ad8', '#c9a227'),
    'Tau Kappa Epsilon': ('#c41e3a', '#9a9a9a'), 'Theta Chi': ('#b01c2e', '#ffffff'), 'Theta Xi': ('#3f8fd6', '#c8c8c8'),
    'Zeta Beta Tau': ('#2b5fb3', '#e8c84a'), 'Alpha Phi Alpha': ('#141414', '#b8962e'), 'Kappa Delta Rho': ('#1f5fa8', '#f28c28'),
    'Delta Sigma Pi': ('#5a2d82', '#c9a227'), 'Beta Sigma Psi': ('#b51f2e', '#ffffff'), 'Alpha Kappa Lambda': ('#5b2a86', '#e8c84a'),
    'Alpha Kappa Psi': ('#14275a', '#c9a227'), 'Tau Epsilon Phi': ('#a78bd1', '#ffffff'), 'Phi Epsilon Pi': ('#6a2c91', '#e8c84a'),
    'Delta Kappa Epsilon': ('#2a6fc9', '#b3122b'), 'Delta Sigma Phi': ('#7fbf9a', '#ffffff'), 'Pi Lambda Phi': ('#4b2a7b', '#e8c84a'),
    'Alpha Chi Sigma': ('#12355b', '#f2c230'), 'Alpha Phi Omega': ('#1f4fbf', '#c9a227'), 'Phi Gamma Nu': ('#b3122b', '#e8c84a'),
    'Kappa Kappa Psi': ('#1f4fbf', '#ffffff'), 'Phi Kappa Alpha': ('#7b1e2b', '#d4af37'), 'Pi Kappa Tau': ('#a51c30', '#c9a227'),
    'Phi Kappa': ('#5b2a86', '#c9a227'), 'Phi Kappa Pi': ('#a3161c', '#1d5c38'), 'Evans Scholars': ('#1d6b3a', '#f2c230'),
    # sororities
    'Kappa Alpha Theta': ('#1c1c1f', '#e8b923'), 'Kappa Kappa Gamma': ('#7fb3e0', '#0b2545'), 'Delta Gamma': ('#1f3a93', '#f2b8c6'),
    'Alpha Chi Omega': ('#c8102e', '#6b7f3a'), 'Alpha Delta Pi': ('#5aa9e6', '#ffffff'), 'Alpha Epsilon Phi': ('#2e7d4f', '#ffffff'),
    'Alpha Gamma Delta': ('#b3122b', '#e8d29a'), 'Alpha Omicron Pi': ('#c41e3a', '#ffffff'), 'Alpha Phi': ('#7a1f3d', '#c8c8c8'),
    'Alpha Xi Delta': ('#16356b', '#7fb3e0'), 'Chi Omega': ('#b3122b', '#e6cf6a'), 'Delta Delta Delta': ('#2456b8', '#c8c8c8'),
    'Delta Zeta': ('#e79ab0', '#2e7d4f'), 'Gamma Phi Beta': ('#6b4a36', '#e8b8c4'), 'Kappa Delta': ('#6b7f3a', '#f3f0e6'),
    'Phi Mu': ('#e58aa6', '#ffffff'), 'Pi Beta Phi': ('#7a1f3d', '#a9c8e6'), 'Sigma Delta Tau': ('#b08a63', '#34558b'),
    'Sigma Kappa': ('#a78bd1', '#7a1f3d'), 'Zeta Tau Alpha': ('#30b5c0', '#8a8f98'), 'Theta Phi Alpha': ('#2456b8', '#c9a227'),
    'Delta Phi Epsilon': ('#5a2d82', '#e8c84a'), 'Alpha Sigma Alpha': ('#a3161c', '#f3f0e6'), 'Sigma Sigma Sigma': ('#5b2a86', '#ffffff'),
    'Sigma Delta Pi': ('#b3122b', '#e8c84a'), 'Alpha Zeta Nu': ('#2456b8', '#ffffff'),
    # independents and halls: guesses from the name, or the women's branch's stand-ins
    'Teter': ('#ff7a00', '#111111'), 'Melanzana': ('#6a2c91', '#ffffff'), 'CSF': ('#c8102e', '#ffffff'), 'RideOn': ('#00a6a6', '#ffffff'),
    'SKI': ('#ff4fa3', '#1a1a1a'), 'Gray Goat': ('#8a8f98', '#111111'), 'Black Ice': ('#101418', '#9fd8ef'), 'JETBLACH': ('#0d0d0d', '#e6e6e6'),
    'Bears': ('#6b4a36', '#f2c230'), 'Forest': ('#1d5c38', '#e8d29a'), 'Forest Hall': ('#1d5c38', '#e8d29a'), 'Army': ('#4b5320', '#e8c84a'),
    'Army ROTC': ('#4b5320', '#e8c84a'), 'Air Force': ('#2f5d9b', '#c8c8c8'), 'Americana': ('#b3122b', '#1f3a93'),
    'The Corleones': ('#141414', '#b3122b'), 'Gafombi': ('#c8102e', '#111111'), 'Dodds House': ('#7b1e2b', '#e8d29a'),
    'Team Major Taylor': ('#101010', '#c8102e'), 'Landsharks': ('#4a6fa5', '#e6e6e6'), 'Roadrunners': ('#2a7de1', '#ff7a00'),
    'Athena': ('#30b5c0', '#ffffff'), 'Phoenix': ('#d94a1e', '#f2c230'), 'Rainbow': ('#d94a8a', '#30b5c0'), 'Bison': ('#990000', '#f3eee0'),
    'South Hall Buccaneers': ('#a3161c', '#f4f2ea'), 'North Hall Friars': ('#6b4a36', '#f4f2ea'), 'South Cottage Grove': ('#2e7d4f', '#f4f2ea'),
    'Willkie Sprint': ('#f28c28', '#1f6fb5'), 'Beyond Control': ('#d94a8a', '#111111'), 'Team Sprint': ('#2a7de1', '#f4f2ea'), 'Le Pas': ('#b3122b', '#f4f2ea'),
}
# 30 kits for everyone else: none of them yellow, green-jersey green or white.
HUES = [0, 0.04, 0.08, 0.52, 0.56, 0.6, 0.64, 0.7, 0.76, 0.82, 0.88, 0.94, 0.47, 0.36, 0.1]
def hx(h, s, v): return '#%02x%02x%02x' % tuple(round(c * 255) for c in colorsys.hsv_to_rgb(h, s, v))
PALETTE = [(hx(h, 0.72, 0.78), '#ffffff') for h in HUES] + [(hx(h, 0.6, 0.38), hx((h + 0.5) % 1, 0.35, 0.95)) for h in HUES]
PALETTE[13] = ('#2f6b46', '#f2e6c0'); PALETTE[28] = ('#17402a', '#e8c84a')   # the two greens sit well clear of the pole's jersey
def color(name):
    if name in KNOWN: return KNOWN[name]
    fam = re.sub(r'\b(House|Hall|Team|The)\b', '', name).strip() or name
    return PALETTE[int(hashlib.md5(fam.encode()).hexdigest(), 16) % len(PALETTE)]

# ---------- short names (the HUD has room for six letters) ----------
GREEK = dict(alpha='A', beta='B', gamma='G', delta='D', epsilon='E', zeta='Z', eta='H', theta='T', iota='I', kappa='K', lambda_='L',
             mu='M', nu='N', xi='X', omicron='O', pi='P', rho='R', sigma='S', tau='T', upsilon='U', phi='P', chi='X', psi='P', omega='O')
GREEK['lambda'] = 'L'
SHORT = {'Cutters': 'CUT', 'Phi Gamma Delta': 'FIJI', 'Cinzano': 'CIN', 'Kappa Alpha Theta': 'THETA', 'Kappa Kappa Gamma': 'KAPPA',
         'Alpha Chi Omega': 'AXO', 'Alpha Delta Pi': 'ADPi', 'Delta Delta Delta': 'TRIDLT', 'Melanzana': 'MELZ', 'Alpha Omicron Pi': 'AOPi',
         'Sigma Alpha Mu': 'SAMMY', 'Zeta Beta Tau': 'ZBT', 'Alpha Epsilon Pi': 'AEPi', 'Alpha Epsilon Phi': 'AEPhi', 'Pi Kappa Alpha': 'PIKE',
         'Pi Kappa Phi': 'PKPhi', 'Phi Kappa Psi': 'PKPsi', 'Phi Kappa Tau': 'PKT', 'Phi Kappa Theta': 'PKTh', 'Phi Kappa Sigma': 'PKS',
         'Pi Beta Phi': 'PIPHI', 'Phi Mu': 'PHIMU', 'Chi Omega': 'CHIO', 'Chi Phi': 'CHIPHI', 'Sigma Phi Epsilon': 'SPE', 'Sigma Pi': 'SIGPI',
         'Sigma Nu': 'SNU', 'Sigma Chi': 'SIGCHI', 'Tau Kappa Epsilon': 'TKE', 'Delta Upsilon': 'DU', 'Delta Chi': 'DCHI', 'Delta Gamma': 'DG',
         'Delta Zeta': 'DZ', 'Kappa Delta': 'KD', 'Alpha Phi': 'APHI', 'Kappa Sigma': 'KSIG', 'Theta Chi': 'TCHI', 'Theta Xi': 'TXI',
         'Evans Scholars': 'EVANS', 'Dodds House': 'DODDS'}
def short(name):
    if name in SHORT: return SHORT[name]
    ws = re.findall(r"[A-Za-z0-9]+", name)
    if all(w.lower() in GREEK for w in ws): return ''.join(GREEK[w.lower()] for w in ws)
    ws = [w for w in ws if w.lower() not in ('the', 'team', 'house', 'hall', 'and')] or ws
    if len(ws) == 1: return ws[0].upper()[:6]
    if len(ws) == 2 and len(ws[0]) + len(ws[1]) <= 6: return (ws[0] + ws[1]).upper()
    if len(ws) == 2 and (ws[1].isdigit() or re.fullmatch(r'[IVX]+|[A-Z]', ws[1])): return (ws[0][:6 - len(ws[1])] + ws[1]).upper()
    return ''.join(w if w.isdigit() or re.fullmatch(r'[IVX]+', w) else w[0] for w in ws).upper()[:6]

# ---------- read ----------
def rows(f, sheet):
    out = []
    for i, r in enumerate(openpyxl.load_workbook(os.path.join(SRC, f), read_only=True)[sheet].iter_rows(values_only=True)):
        if i == 0 or r[2] is None or not str(r[2]).strip(): continue
        try: y = int(r[0])
        except Exception: y = None          # the sheet's first year cell is a formula
        try: p = int(str(r[3]).strip())
        except Exception: p = 999
        out.append([y, clean(r[2]), p])
    for i, r in enumerate(out):
        if r[0] is None: r[0] = out[i + 1][0]
    return out

teams, tix = [], {}                         # one row per team name, shared by both races
canon_count = collections.Counter()
raw = {}
for g, s in (('M', 'Male'), ('F', 'Female')):
    raw[g] = (rows('little-500-race.xlsx', s), rows('little-500-qualifications.xlsx', s), rows('little-500-team-pursuit.xlsx', s))
    for part in raw[g]:
        for y, t, p in part: canon_count[(key(t), t)] += 1
best = {}
for (k, t), n in canon_count.items():
    if k not in best or n > best[k][1]: best[k] = (t, n)
def canon(t): k = key(t); return FIX.get(k) or best[k][0]
def idx(name):
    if name not in tix:
        c, a = color(name); tix[name] = len(teams); teams.append([name, short(name), c, a])
    return tix[name]

# The white jersey goes to the Spring Series champion (ITTs, Miss-N-Out and Team Pursuit together).
# IUSF publishes no list of those, so: the champion where a report names one, otherwise that year's
# Team Pursuit winner (the series' last and biggest event) as a stand-in. No white jersey before 1994.
WHITE = {'M': {2017: 'Black Key Bulls', 2024: 'Sigma Phi Epsilon', 2025: 'Sigma Alpha Epsilon'},
         'F': {2024: 'Kappa Alpha Theta', 2025: 'Alpha Chi Omega'}}

out = {}
for g in 'MF':
    race, qual, tp = raw[g]
    by = collections.defaultdict(list)
    for y, t, p in race: by[y].append((p, canon(t)))
    pole = {y: canon(t) for y, t, p in qual if p == 1}
    tpw = {y: canon(t) for y, t, p in tp if p == 1 and y >= 1994}
    out[g] = {}
    for y in sorted(by):
        order = []
        for p, t in sorted(by[y], key=lambda r: r[0]):
            if t not in order: order.append(t)
        w = WHITE[g].get(y) or tpw.get(y)
        pw = pole.get(y)                    # "Foster Nirvana" qualified, "Foster" raced: the same team
        if pw and pw not in order: pw = next((t for t in order if pw.startswith(t + ' ') or t.startswith(pw + ' ')), pw)
        pole[y] = pw
        for what, t in (('pole', pole.get(y)), ('white', w)):
            if t and t not in order: print(f'note: {g} {y} {what} {t!r} is not in the race field', file=sys.stderr)
        f = lambda t: idx(t) if t in order else -1
        out[g][y] = [f(pole.get(y)), f(w), [idx(t) for t in order]]
        sh = collections.Counter(teams[i][1] for i in out[g][y][2])
        for k, n in sh.items():
            if n > 1: print(f'note: {g} {y} short {k} x{n}: {[teams[i][0] for i in out[g][y][2] if teams[i][1] == k]}', file=sys.stderr)

js = ['// <l500-fields>  Generated by tools/build_fields.py from the IU Student Foundation results sheets. Do not edit by hand.',
      'const L500 = {',
      '  // name|short|jersey|trim, one row per team name across both races',
      '  teams: ' + json.dumps(['|'.join(t) for t in teams], ensure_ascii=False, separators=(',', ':')) + ',']
for g, label in (('M', "the men's race, 1951 on"), ('F', "the women's race, 1988 on")):
    js.append(f'  // {label}. year: [pole winner, white jersey, [the field in finishing order]] as rows of teams; -1: none')
    js.append(f'  {g}: {{')
    for y, v in out[g].items(): js.append(f'    {y}:' + json.dumps(v, separators=(',', ':')) + ',')
    js.append('  },')
js += ['};', '// </l500-fields>']
src = open(HTML, encoding='utf-8').read()
a, b = src.index('// <l500-fields>'), src.index('// </l500-fields>') + len('// </l500-fields>')
open(HTML, 'w', encoding='utf-8').write(src[:a] + '\n'.join(js) + src[b:])
print(f'{len(teams)} team names · men {len(out["M"])} races · women {len(out["F"])} races · {len(chr(10).join(js)) // 1024} KB', file=sys.stderr)
json.dump({'teams': teams, 'out': out}, open(os.path.join(SRC, 'fields.json'), 'w'))
