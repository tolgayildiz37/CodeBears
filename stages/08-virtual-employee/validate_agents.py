from pathlib import Path
import json,hashlib,sys,copy
stage=Path(sys.argv[1]);rolefile=Path(sys.argv[2]);rolesdata=json.loads(rolefile.read_text(encoding='utf-8-sig'));roles={r['id']:r for r in rolesdata['roles']};registry=json.loads((stage/'AGENT-REGISTRY.yaml').read_text(encoding='utf-8-sig'));rolehash=hashlib.sha256(rolefile.read_bytes()).hexdigest()
def check(test,msg):
 if not test:raise AssertionError(msg)
 print('PASS | '+msg)
def profile_ok(p,ref):
 try:
  if p['status']!='APPROVED_DESIGN_NOT_ACTIVATED' or p['deployment']['state']!='NOT_DEPLOYED' or p['deployment']['runtime_activation']!='BLOCKED_PENDING_REQUIRED_CONTROLS_AND_APPROVALS':return False
  if p['authority']['grant_status']!='NO_RUNTIME_GRANT' or p['authority']['on_unknown']!='DENY_AND_ESCALATE':return False
  if p['validated_competencies'] or p['certifications'] or p['evaluation']['results'] or p['evaluation']['certification_status']!='NOT_CERTIFIED':return False
  if p['autonomy']['legacy_a0_a4']!='UNRESOLVED_DO_NOT_ASSIGN' or p['autonomy']['resource_limits']!='UNSET_BLOCK_ACTIVATION':return False
  if p['memory']['persistent_memory_enabled'] is not False or p['skills_tools']['registry_refs'] or p['deployment']['model_ref'] is not None:return False
  if p['source_role_catalog_sha256']!=rolehash or p['id']!=ref['id'] or p['role_refs']!=ref['role_refs']:return False
  if 'R-HUMAN' in p['role_refs'] or any(x not in roles for x in p['role_refs']):return False
  req={}
  for r in p['role_refs']:
   for c in roles[r]['required_competencies']:
    if c['id'] not in req or c['required_level']>req[c['id']]:req[c['id']]=c['required_level']
  actual={c['id']:c['required_level'] for c in p['competency_requirements']}
  if len(actual)!=len(p['competency_requirements']) or actual!=req or any(c['status']!='required_not_validated' for c in p['competency_requirements']):return False
  if p['evaluation']['reviewer_must_be_independent'] is not True or p['collaboration']['human_escalation']!='R-HUMAN':return False
  for k in ('purpose','behavioral_expectations','task_contract','context','instruction_profile','harness','loop','collaboration','evaluation'):
   if not p.get(k):return False
  policy_ref=p['instruction_profile']['system_policy_ref']
  if policy_ref!='../../../docs/governance/SECURITY-MANIFESTO.md' or not (Path(sys.argv[3])/'docs/governance/SECURITY-MANIFESTO.md').is_file():return False
  return True
 except (KeyError,TypeError):return False
check(rolesdata['status']=='APPROVED_DESIGN_WITH_OPEN_RISKS','07 role design is approved with risks')
check(registry['role_catalog_sha256']==rolehash and registry['agent_definition_count']==5 and len(registry['agents'])==5,'source hash and five registry entries')
check(not registry['instances'],'no runtime instances created')
seen=set();allroles=[];profiles=[]
for ref in registry['agents']:
 pth=(stage/ref['definition']).resolve();check(pth.is_relative_to(stage.resolve()) and pth.is_file(),'definition path '+ref['id']);p=json.loads(pth.read_text(encoding='utf-8-sig'));check(profile_ok(p,ref),'contract, authorization and role requirements '+ref['id']);check(ref['id'] not in seen and not ref['deployed'] and not ref['certified'],'unique and undeployed '+ref['id']);seen.add(ref['id']);allroles+=ref['role_refs'];profiles.append((p,ref))
check(set(allroles)==set(roles)-{'R-HUMAN'} and len(allroles)==10,'ten agent-suitable roles covered once; human role excluded')
p,ref=profiles[0]
for key,mut in [('human role',lambda x:x['role_refs'].append('R-HUMAN')),('unverified autonomy',lambda x:x['autonomy'].__setitem__('legacy_a0_a4','A2')),('fabricated certificate',lambda x:x['certifications'].append('fake')),('runtime grant',lambda x:x['authority'].__setitem__('grant_status','GRANTED'))]:
 q=copy.deepcopy(p);mut(q);check(not profile_ok(q,ref),'negative case blocks '+key)
print('LIMIT | checks JSON/YAML design structure only; no runtime principals, independent reviewer, platform, tools, safety tests, competencies or certifications validated')
