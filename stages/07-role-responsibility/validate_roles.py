from pathlib import Path
import json,re,hashlib,sys
stage=Path(sys.argv[1]);root=Path(sys.argv[2]);orgfile=Path(sys.argv[3]);cat=json.loads((stage/'ROLE-CATALOG.yaml').read_text(encoding='utf-8-sig'));raci=json.loads((stage/'RESPONSIBILITY-MATRIX.yaml').read_text(encoding='utf-8-sig'));org=json.loads(orgfile.read_text(encoding='utf-8-sig'));matrix=(root/'stages/05-competency-framework/COMPETENCY-MATRIX.yaml').read_text(encoding='utf-8-sig')
def check(test,msg):
 if not test:raise AssertionError(msg)
 print('PASS | '+msg)
roles=cat['roles'];idx={r['id']:r for r in roles};units={u['id'] for u in org['units']};ids=set(re.findall(r'^- id: ([^\n]+)',matrix.split('\ncompetencies:\n',1)[1],re.M));tasks=raci['tasks']
check(hashlib.sha256((root/'stages/05-competency-framework/COMPETENCY-MATRIX.yaml').read_bytes()).hexdigest()==cat['source_hashes']['matrix_sha256'],'approved 05 matrix hash')
check(hashlib.sha256(orgfile.read_bytes()).hexdigest()==cat['source_hashes']['organization_sha256'],'approved 06 organization hash')
check(org['status']=='APPROVED_DESIGN_WITH_OPEN_RISKS','06 status approved with risks')
check(len(roles)==len(idx)==11 and all(r['organization_unit'] in units for r in roles),'11 unique roles map to approved units')
check(idx['R-HUMAN']['subject_constraint']=='authorized_human_only','human decision maker restricted to authorized human')
check(all(r['purpose'] and r['scope'] and r['permitted_action_candidates'] and r['prohibited_actions'] and r['escalation'] and r['outputs'] for r in roles),'all role contracts include scope, actions, limits, escalation and outputs')
req=[x for r in roles for x in r['required_competencies']]
check(len(req)==33 and all(x['id'] in ids and x['required_level'] in ('L1','L2','L3','L4','L5') and x['status']=='approved_requirement_not_validated' for x in req),'33 approved-design competency requirements resolve and are not validated claims')
check(all(r['actual_person_or_agent'] is None and r['validated_level'] is None and r['certification'] is None for r in roles),'no person/agent, validated level or certificate fabricated')
check(len(tasks)==8 and len({t['id'] for t in tasks})==8,'8 unique responsibility rows')
for t in tasks:
 check(t['A']=='R-HUMAN' and t['R'] and set(t['R']+[t['A']]+t['C']+t['I'])<=set(idx) and not (set(t['R'])&set(t['C']+t['I']+[t['A']])),'RACI accountable and reference integrity '+t['id'])
check(all('independent' in r['independence_rule'].lower() for r in roles),'all roles specify independent review constraint')
check(idx['R-ASSURE']['organization_unit']=='U-ASSURANCE' and idx['R-ASSURE']['id'] in next(t for t in tasks if t['id']=='T-06')['R'],'independent assurance function explicitly responsible for independent assessment')
print('LIMIT | design integrity only; subject-level separation, actual access, runtime controls and certification are not tested')

