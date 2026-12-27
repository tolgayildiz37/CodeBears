from pathlib import Path
import json,re,sys,hashlib,collections
structure=Path(sys.argv[1]);root=Path(sys.argv[2]);data=json.loads(structure.read_text(encoding='utf-8-sig'))
units=data['units'];u={x['id']:x for x in units};m=data['discipline_mapping'];ids=[x['discipline_id'] for x in m]
def check(ok,msg):
 if not ok:raise AssertionError(msg)
 print('PASS | '+msg)
check(len(u)==len(units)==6,'6 unique conceptual units')
check(data['human_authority']=='U-HUMAN' and u['U-HUMAN']['reports_to'] is None,'human authority is root')
for k,v in u.items():
 seen=set();cur=k
 while cur is not None:
  check(cur in u and cur not in seen,'valid reporting chain '+k+' / '+str(cur)) if cur in seen or cur not in u else None
  seen.add(cur);cur=u[cur]['reports_to']
check(True,'reporting graph has no missing nodes or cycles')
expected={}
for rel,sha in data['source_sha256'].items():
 f=root/rel;check(hashlib.sha256(f.read_bytes()).hexdigest()==sha,'source hash matches '+rel)
 t=f.read_text(encoding='utf-8-sig').split('\ndisciplines:\n',1)[1].split('\ncompetencies:',1)[0]
 for i,c,n in re.findall(r'^- id: (CB-DISC-[^\n]+)\n  code: ([^\n]+)\n  name: ([^\n]+)',t,re.M):expected[i]=(c,n)
check(len(expected)==41 and len(m)==len(set(ids))==41 and set(ids)==set(expected),'41 approved disciplines represented exactly once')
check(all((x['discipline_code'],x['name'])==expected[x['discipline_id']] and x['primary_coordination_unit'] in u for x in m),'discipline names, codes and unit references resolve')
bycode={x['discipline_code']:x['primary_coordination_unit'] for x in m}
check(bycode['EE']=='U-ASSURANCE' and bycode['AAS']=='U-ASSURANCE' and u['U-ASSURANCE']['reports_to']=='U-HUMAN','EE and AAS have independent reporting to human')
check(bycode['QAT']=='U-SW' and bycode['GOV']=='U-GOV' and bycode['GE']=='U-AI','product test, governance and technical guardrails have distinct coordination')
check(all(x in data['out_of_scope'] for x in ['07 roles and individual permissions','08 named personnel','12 implementation','13 actual assessment and certification']),'07/08/12/13 are explicitly out of scope')
check(any('sole independent reviewer' in x for x in data['constraints']) and any('stop and escalate' in x for x in data['constraints']),'independence and fail-closed constraints present')
print('LIMIT | design structure only: no human assignments, agent permissions, runtime independence or security implementation verified')
