"""Rebuild the portable game and its scenarios after editing modules."""
import argparse, json
from pathlib import Path

here = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check',action='store_true',help='compare without writing')
check = parser.parse_args().check
names = ('voices','visits','filaments','curtains','shoots','silverpath','breath','shards','parcel','relief','ouroboros')
def code(name,file):
    return (here/'modules'/name/file).read_text(encoding='utf-8')
def section(filename, begin, end, body):
    path = here / filename
    original = path.read_text(encoding='utf-8')
    if original.count(begin)!=1 or original.count(end)!=1:
        raise ValueError('Unexpected module boundaries in '+filename)
    left = original.index(begin)+len(begin)
    right = original.index(end,left)
    return path, original, original[:left]+body+original[right:]
def scenario(name):
    return name+':function(m,pointer,k,e,click,trace,move,assert){\n'+code(name,'test.js')+'\n}'
def update(files):
    for path,old,new in files:
        if old==new:
            continue
        if check:
            raise SystemExit('Run python3 repack.py to update '+path.name)
        path.write_text(new,encoding='utf-8')
        print(path.name,'updated')
parts=[]
for ch in range(20,25):
    episode=(here/'episodes'/f'{ch}.json').read_text(encoding='utf-8')
    json.loads(episode)
    parts.append(episode.strip())
data='const episodes12=[\n'+',\n'.join(parts)+'\n];\nepisodes12.forEach((e,i)=>{Object.assign(lines,e.lines);sequences[i+28]=e.steps});\n'
update([section('game.html','// BEGIN EPISODES\n','// END EPISODES',data)])
files=[
    section('game.html',"insights[id+'11']=[u,v,title,answer,hint]\n}\n\n\n",'\n \nrender();\naudioOn();',
            '\n;\n'.join(code(n,'game.js') for n in names)),
    section('test.cjs','const play={','\n };\n play[m.id](m,pointer,k,e,click,trace,move,assert);',
            ',\n'.join(scenario(n) for n in names))
]
update(files)
