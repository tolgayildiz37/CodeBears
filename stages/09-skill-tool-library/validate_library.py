from pathlib import Path
import json,hashlib,re,sys,copy
p=Path(sys.argv[1]);rolesfile=Path(sys.argv[2]);agentfile=Path(sys.argv[3]);skills=json.loads((p/'SKILL-REGISTRY.yaml').read_text(encoding='utf-8-sig'));tools=json.loads((p/'TOOL-REGISTRY.yaml').read_text(encoding='utf-8-sig'));roles=json.loads(rolesfile.read_text(encoding='utf-8-sig'));agents=json.loads(agentfile.read_text(encoding='utf-8-sig'));role_ids={x['id'] for x in roles['roles']};agent_map={x['id']:x for x in agents['agents']};tool_map={x['id']:x for x in tools['tools']}
def check(v,msg):
 if not v:raise AssertionError(msg)
 print('PASS | '+msg)
def valid(schema,value):
 typ=schema.get('type')
 if typ=='object' and not isinstance(value,dict):return False
 if typ=='array' and not isinstance(value,list):return False
 if typ=='string' and not isinstance(value,str):return False
 if typ=='integer' and (not isinstance(value,int) or isinstance(value,bool)):return False
 if typ=='boolean' and not isinstance(value,bool):return False
 if 'enum' in schema and value not in schema['enum']:return False
 if 'const' in schema and value!=schema['const']:return False
 if typ=='string' and (len(value)<schema.get('minLength',0) or len(value)>schema.get('maxLength',10**9)):return False
 if typ=='integer' and (value<schema.get('minimum',-10**9) or value>schema.get('maximum',10**9)):return False
 if typ=='array' and (len(value)>schema.get('maxItems',10**9) or any(not valid(schema.get('items',{}),x) for x in value)):return False
 if isinstance(value,dict):
  if any(k not in value for k in schema.get('required',[])):return False
  props=schema.get('properties',{})
  if schema.get('additionalProperties') is False and any(k not in props for k in value):return False
  if any(not valid(props[k],v) for k,v in value.items() if k in props):return False
 if 'not' in schema and valid(schema['not'],value):return False
 for branch in schema.get('allOf',[]):
  if valid(branch.get('if',{}),value) and not valid(branch.get('then',{}),value):return False
 return True
def sample(s):
 if 'const' in s:return s['const']
 if 'enum' in s:return s['enum'][0]
 t=s.get('type')
 if t=='object':return {k:sample(s['properties'][k]) for k in s.get('required',[])}
 if t=='array':return []
 if t=='string':return 'test-reference'
 if t=='integer':return s.get('minimum',1)
 if t=='boolean':return False
 raise ValueError(s)
check(roles['status']=='APPROVED_DESIGN_WITH_OPEN_RISKS' and agents['status']=='APPROVED_DESIGN_WITH_OPEN_RISKS','approved 07 roles and 08 agent registry')
check(skills['role_catalog_sha256']==hashlib.sha256(rolesfile.read_bytes()).hexdigest() and tools['source_agent_registry_sha256']==hashlib.sha256(agentfile.read_bytes()).hexdigest() and tools['source_role_catalog_sha256']==skills['role_catalog_sha256'],'source digests match approved design inputs')
check(len(skills['skills'])==skills['skill_count']==7 and len({x['id'] for x in skills['skills']})==7,'seven unique skills')
check(len(tools['tools'])==tools['tool_count']==len(tool_map)==10,'ten unique tool contracts')
contracts={}
for t in tools['tools']:
 f=(p/t['contract']).resolve();check(f.is_relative_to(p.resolve()) and f.is_file(),'contract path '+t['id']);c=json.loads(f.read_text(encoding='utf-8-sig'));contracts[c['contract_id']]=c
 check(c['contract_id']==t['id'] and c['name']==t['name'] and c['status']=='APPROVED_DESIGN_NOT_DEPLOYED' and c['implementation'] is None and c['actual_permissions']==[],'approved-design undeployed contract metadata '+t['id'])
 check(set(c['allowed_role_candidates'])<=role_ids and c['baseline_risk'] in ('R0','R1','R2','R3','R4') and c['idempotency_and_retry'] and c['unknown_outcome'],'roles, risk and retry '+t['id'])
 i=c['input_schema'];o=c['output_schema'];goodin=sample(i);goodout={'request_id':'req','outcome':'success','evidence_ref':'ev','result':sample(o['properties']['result'])};check(valid(i,goodin) and valid(o,goodout),'valid input/output examples '+t['id'])
 missing=copy.deepcopy(goodin);missing.pop('scope_id');extra=copy.deepcopy(goodin);extra['unexpected']=True
 badout=copy.deepcopy(goodout);badout['error']={'code':'UNKNOWN_OUTCOME','message':'unknown'}
 unknown={'request_id':'req','outcome':'unknown','evidence_ref':'ev','error':{'code':'UNKNOWN_OUTCOME','message':'unknown'}}
 badunknown=copy.deepcopy(unknown);badunknown['error']['code']='PERMISSION_DENIED'
 check(not valid(i,missing) and not valid(i,extra) and not valid(o,badout) and valid(o,unknown) and not valid(o,badunknown),'negative schema examples '+t['id'])
check(contracts['CB-TOOL-010']['baseline_risk']=='R4' and contracts['CB-TOOL-010']['selection_strategy']=='deferred','critical release deferred and R4')
approval_schema=contracts['CB-TOOL-008']['output_schema'];approved={'request_id':'req','outcome':'success','evidence_ref':'ev','result':{'request_ref':'reqref','decision_status':'approved'}};check(not valid(approval_schema,approved),'approved response without binding is rejected');approved['result'].update({'decision_ref':'dec','binding_digest':'digest','valid_until':'expiry'});check(valid(approval_schema,approved),'approved response with decision binding is structurally accepted')
for s in skills['skills']:
 f=(p/s['path']).resolve();check(f.is_relative_to(p.resolve()) and f.is_file(),'skill path '+s['id']);text=f.read_text(encoding='utf-8-sig');m=re.match(r'^---\nname: ([^\n]+)\ndescription: ([^\n]+)\n---\n',text)
 check(bool(m) and m.group(1)==s['name']==f.parent.name and re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',s['name']) is not None and 1<=len(s['name'])<=64 and 1<=len(m.group(2))<=1024,'Agent Skills frontmatter subset '+s['id'])
 check(s['status']=='APPROVED_DESIGN_NOT_ACTIVATED' and not s['scripts'] and s['runtime_validated'] is False and set(s['role_candidates'])<=role_ids and set(s['agent_candidates'])<=set(agent_map),'skill roles, agents and approved-design status '+s['id'])
 role_rows=[r for r in roles['roles'] if r['id'] in s['role_candidates']]; expected_comp={c['id'] for r in role_rows for c in r['required_competencies']};check(s['version'] and s['design_steward_unit_candidate'] in {r['organization_unit'] for r in role_rows} and set(s['required_competency_refs'])==expected_comp and s['evaluation_state']=='NOT_RUN' and s['activation']=='BLOCKED_PENDING_APPROVED_VERSION_PERMISSIONS_AND_CONTROLS','skill governance metadata '+s['id'])
 agent_roles={r for a in s['agent_candidates'] for r in agent_map[a]['role_refs']};check(set(s['role_candidates'])<=agent_roles and set(s['tool_capability_refs'])<=set(tool_map),'skill agent/role and capability references '+s['id'])
 check(all(set(s['role_candidates']) & set(contracts[t]['allowed_role_candidates']) for t in s['tool_capability_refs']),'role/tool candidate intersection '+s['id'])
print('LIMIT | selected frontmatter checks and supported JSON Schema subset examples only; no formal external conformance, installed skill, runtime tool, auth, platform or security validation')
