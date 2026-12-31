import json, re, sys, difflib, pathlib

script_path = sys.argv[1]
trans_path = sys.argv[2]

# ---- parse script: paragraphs split by blank lines? keep line-level ----
raw = pathlib.Path(script_path).read_text(encoding='utf-8-sig')
# remove bracket stage directions / cites entirely
clean = re.sub(r'\[[^\]]*\]', ' ', raw)
# [cite: 1] already removed. normalize whitespace
paras = [p.strip() for p in re.split(r'\n\s*\n', clean) if p.strip()]
# script has several paragraphs per line block; use each blank-separated paragraph
all_text = ' '.join(paras)

def norm(w):
    w = w.lower().replace('’', "'").replace('–','-').replace('—','-')
    w = re.sub(r"[^\w']", '', w)
    w = w.replace("'", '')
    return w

def tokens(text):
    # keep hyphenated as separate tokens, split apostrophes
    out = []
    for t in re.findall(r"[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*", text):
        t = t.replace('’', "'")
        parts = re.split(r"[-']", t)
        for p in parts:
            n = norm(p)
            if n:
                out.append(n)
    return out

script_toks = tokens(all_text)
trans = json.loads(pathlib.Path(trans_path).read_text(encoding='utf-8'))
trans_toks = [norm(w['w']) for w in trans['words']]
print('script tokens', len(script_toks), 'transcript tokens', len(trans_toks))

# Number words vs digits: map both to a common canonical where possible
nummap = {
 'zero':'0','one':'1','two':'2','three':'3','four':'4','five':'5','six':'6','seven':'7','eight':'8','nine':'9','ten':'10',
 'eleven':'11','twelve':'12','thirteen':'13','fourteen':'14','fifteen':'15','sixteen':'16','seventeen':'17','eighteen':'18','nineteen':'19','twenty':'20','thirty':'30','forty':'40','fifty':'50','sixty':'60','seventy':'70','eighty':'80','ninety':'90','hundred':'100','thousand':'1000'
}
def canon(w):
    return nummap.get(w, w)

s_can = [canon(w) for w in script_toks]
t_can = [canon(w) for w in trans_toks]
sm = difflib.SequenceMatcher(None, s_can, t_can, autojunk=False)
ops = sm.get_opcodes()
print('ratio', sm.ratio())
for tag,i1,i2,j1,j2 in ops:
    if tag!='equal':
        print(tag, s_can[i1:i2], t_can[j1:j2])

# map each script token index to transcript time (s,e) by alignment, interpolate replacements/deletes
mapping = [None]*len(script_toks)
for tag,i1,i2,j1,j2 in ops:
    if tag=='equal':
        for k in range(i2-i1):
            w = trans['words'][j1+k]
            mapping[i1+k] = (w['s'], w['e'])
    elif tag=='replace':
        # align by ratio if same-ish else nearest
        n1,n2 = i2-i1,j2-j1
        for k in range(n1):
            j = j1 + min(n2-1, int(k*n2/max(1,n1)))
            w = trans['words'][j]
            mapping[i1+k] = (w['s'], w['e'])
    elif tag=='delete':
        # interpolate between neighbors
        prev = mapping[i1-1] if i1>0 else (0,0)
        nxt = mapping[i2] if i2<len(mapping) and mapping[i2] else None
        for k in range(i1,i2):
            if nxt:
                mapping[k] = (prev[0], nxt[0])
            else:
                mapping[k] = prev

# compute paragraph timings using token index offsets
idx=0
out=[]
for pi,p in enumerate(paras):
    ts = tokens(p)
    if not ts:
        continue
    first = mapping[idx] if idx < len(mapping) else None
    last = mapping[idx+len(ts)-1] if idx+len(ts)-1 < len(mapping) else None
    if first is None:
        first = (0,0)
    if last is None:
        last = first
    out.append({'i':pi,'start':round(first[0],3),'end':round(last[1],3),'words':len(ts),'text':p})
    print(f"[{first[0]:7.2f} - {last[1]:7.2f}] ({len(ts):3d}w) {p[:130]}")
    idx += len(ts)

pathlib.Path(sys.argv[3]).write_text(json.dumps({'paras':out,'script_tokens':script_toks,'mapping':mapping}, indent=1, ensure_ascii=False), encoding='utf-8')
print('wrote', sys.argv[3])
