from pathlib import Path
import re,collections,csv
p=Path(__file__).resolve().parent

def records(path,key='competencies',nextkey=None,indent=''):
 s=path.read_text(encoding='utf-8-sig').replace('\r\n','\n').split('\n'+key+':\n',1)[1]
 if nextkey:s=s.split('\n'+nextkey+':',1)[0]
 return re.findall(r'^'+indent+r'- id: ([^\n]+)\n(.*?)(?=^'+indent+r'- id: |\Z)',s,re.M|re.S)
def f(block,key):
 m=re.search(r'^  '+re.escape(key)+r':([^\n]*)\n(.*?)(?=^  [A-Za-z_][\w]*:|\Z)',block,re.M|re.S)
 if not m:raise ValueError(key)
 return ' '.join((m.group(1)+'\n'+m.group(2)).split())
rows=records(p/'COMPETENCY-MATRIX.yaml'); src=records(p/'APPROVED-02-AI-ENGINEERING-COMPETENCY-CATALOG-v1.0.yaml','competencies','source_mapping');m=dict(rows);a=dict(src)
assert len(rows)==len(m)==647 and len(src)==len(a)==345
assert all(i in m for i in a)
for i,s in a.items():
 for k in ('name','responsibility','primary_owner','source_ids','priority'):
  assert f(m[i],k)==f(s,k),(i,k)
for k,c in {'P0':174,'P1':129,'P2':32,'P3':10}.items():assert sum(f(m[i],'priority')==k for i in a)==c
assert all(f(m[i],'priority_status')=='approved_02_v1_imported' for i in a)
assert all(f(b,'required_level')=='null' and f(b,'validated_level')=='null' and f(b,'certified_level')=='null' for _,b in rows)
assert all(f(b,'priority') in ('P0','P1','P2','P3') for _,b in rows)
cat=(p/'APPROVED-02-AI-ENGINEERING-COMPETENCY-CATALOG-v1.0.yaml').read_text(encoding='utf-8-sig')
gates=cat.split('\nactivation_gates:\n',1)[1].split('\napproval_reference:',1)[0]
refs=re.findall(r'^  - ([A-Z]+-\d+)\s*$',gates,re.M)
assert refs and set(refs)<=set(a),sorted(set(refs)-set(a))
print(f'PASS: {len(rows)} unique matrix rows; {len(a)} approved AI records matched across five fields')
print('PASS: approved AI priority counts P0=174 P1=129 P2=32 P3=10; no missing values')
print(f'PASS: {len(refs)} gate references resolve to approved AI IDs')
print('PASS: required/validated/certified levels remain unassigned')
print('LIMITATION: text-level checks only; not a YAML parser, semantic review, graph closure, runtime test or certification')
