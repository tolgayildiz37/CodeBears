from pathlib import Path
import json,hashlib,sys,copy
p=Path(sys.argv[1]); stage09=Path(sys.argv[2]);root=Path(sys.argv[3]);cat=json.loads((p/'WORKFLOW-CATALOG.yaml').read_text(encoding='utf-8-sig'));machine=json.loads((p/'TASK-STATE-MACHINE.yaml').read_text(encoding='utf-8-sig'));sk=json.loads((stage09/'SKILL-REGISTRY.yaml').read_text(encoding='utf-8-sig'));tr=json.loads((stage09/'TOOL-REGISTRY.yaml').read_text(encoding='utf-8-sig'));ar=json.loads((root/'stages/08-virtual-employee/AGENT-REGISTRY.yaml').read_text(encoding='utf-8-sig'));rr=json.loads((root/'stages/07-role-responsibility/ROLE-CATALOG.yaml').read_text(encoding='utf-8-sig'))
def check(v,msg):
 if not v:raise AssertionError(msg)
 print('PASS | '+msg)
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
source=cat['source_sha256'];check(sk['status']=='APPROVED_DESIGN_WITH_OPEN_RISKS' and tr['status']=='APPROVED_DESIGN_WITH_OPEN_RISKS','09 registries approved as design');check(source['skill_registry']==sha(stage09/'SKILL-REGISTRY.yaml') and source['tool_registry']==sha(stage09/'TOOL-REGISTRY.yaml') and source['agent_registry']==sha(root/'stages/08-virtual-employee/AGENT-REGISTRY.yaml') and source['role_catalog']==sha(root/'stages/07-role-responsibility/ROLE-CATALOG.yaml'),'source hashes match accepted 07-09 inputs')
check(len(cat['source_09_artifact_sha256'])==17 and all(sha(stage09/k)==v for k,v in cat['source_09_artifact_sha256'].items()),'seven skill and ten tool artifact hashes match')
import re
base02=root/'catalogs/approved/02-ai-engineering/AI-ENGINEERING-COMPETENCY-CATALOG-v1.0.yaml';check(source['approved_02_competency_catalog']==sha(base02),'approved 02 gate source hash');gate_text=base02.read_text(encoding='utf-8-sig').split('\nactivation_gates:\n',1)[1];approved_gates=set(re.findall(r'^- id: (GATE-[A-Z]+)',gate_text,re.M));check(len(approved_gates)==9,'nine approved 02 gates available')
skills={x['id']:x for x in sk['skills']};tools={x['id']:x for x in tr['tools']};agents={x['id']:x for x in ar['agents']};roles={x['id']:x for x in rr['roles']};ws=cat['workflows'];wi={x['id']:x for x in ws};check(len(ws)==len(wi)==3 and cat['runtime_implemented'] is False,'three design workflows with no runtime claim')
for w in ws:
 check(w['state_machine_ref']=='TASK-STATE-MACHINE.yaml' and set(w['subworkflow_refs'])<=set(wi) and w['id'] not in w['subworkflow_refs'],'workflow references '+w['id'])
 check(bool(w['required_gate_refs']) and set(w['required_gate_refs']+w['conditional_gate_refs'])<=approved_gates and not (set(w['required_gate_refs']) & set(w['conditional_gate_refs'])),'approved gate references '+w['id'])
 for step in w['steps']:
  role=step['role_ref'];agent=step['agent_ref'];skill=step['skill_ref'];check(role in roles and set(step['tool_refs'])<=set(tools),'role/tool references '+step['id'])
  if agent is None:check(role=='R-HUMAN' and step.get('human_only') is True and skill is None and not step['tool_refs'],'human-only decision '+step['id'])
  else:
   check(agent in agents and role in agents[agent]['role_refs'],'agent role '+step['id'])
   if skill is not None:check(skill in skills and agent in skills[skill]['agent_candidates'] and role in skills[skill]['role_candidates'] and set(step['tool_refs'])<=set(skills[skill]['tool_capability_refs']),'skill bindings '+step['id'])
   for tid in step['tool_refs']:
    c=json.loads((stage09/tools[tid]['contract']).read_text(encoding='utf-8-sig'));check(role in c['allowed_role_candidates'],'role is eligible candidate for '+step['id']+'/'+tid)
states=machine['states'];ts=machine['transitions'];tm={x['id']:x for x in ts};check(len(states)==len(set(states))==11 and len(ts)==len(tm)==14 and machine['initial_state']=='DRAFT','state and transition IDs unique')
check(all(t['from'] in states and t['to'] in states and 'revision_current' in t['all_guards'] for t in ts),'all transitions resolve states and require current revision')
import re
guard_doc=(p/'GUARD-CATALOG.md').read_text(encoding='utf-8-sig');documented=set(re.findall(r'^\| `([^`]+)` \|',guard_doc,re.M));used={g for t in ts for g in t['all_guards']};check(used==documented and len(used)==35,'all guard conditions documented');check(not any(t['from'] in machine['terminal_states'] for t in ts),'terminal states have no outgoing transition')
check(len([t for t in ts if t['to']=='ACCEPTED'])==1 and tm['TR-09']['from']=='AWAITING_HUMAN' and {'authorized_human_decider','human_approval_bound_and_valid','independent_principal_verified','independent_review_passed','mandatory_gates_verified','effect_state_reconciled','evidence_bound_current'}<=set(tm['TR-09']['all_guards']),'acceptance requires bound human and independent evidence')
check({'effect_confirmed_absent','prior_operation_terminal','retry_authorized','scope_policy_revalidated','approval_valid_or_not_required','budget_available'}<=set(tm['TR-13']['all_guards']) and tm['TR-13']['from']=='OUTCOME_UNKNOWN','unknown retry requires terminal confirmed absence and reauthorization')
check('effect_confirmed_completed' in tm['TR-12']['all_guards'] and tm['TR-14']['to']=='BLOCKED','unknown result reconciles or blocks')
check(machine['cancel_policy']['from_any_nonterminal'] is True and 'does not assert rollback' in machine['cancel_policy']['rule'],'cancellation preserves uncertain external effects')
# Reference transition evaluator: missing and unknown guards deny; no action is executed.
def advance(tid,flags):
 t=tm[tid];return t['to'] if all(flags.get(g) is True for g in t['all_guards']) else 'DENY'
for tid in ('TR-02','TR-06','TR-09','TR-13'):
 guards=tm[tid]['all_guards'];flags={g:True for g in guards};check(advance(tid,flags)==tm[tid]['to'],'model example allowed '+tid)
 for g in guards:
  x=dict(flags);x[g]=None
  if advance(tid,x)!='DENY':raise AssertionError(tid+' unknown '+g)
 check(True,'unknown guard blocks '+tid)
check(advance('TR-09',{g:True for g in tm['TR-09']['all_guards'] if g!='authorized_human_decider'})=='DENY','missing human cannot accept')
check(advance('TR-06',{**{g:True for g in tm['TR-06']['all_guards']},'independent_principal_verified':False})=='DENY','same producer/reviewer blocks review')
# JSON Schema subset checks, explicit design-level scope and not a full standards validator.
def valid(s,v):
 typ=s.get('type')
 if typ=='object' and not isinstance(v,dict):return False
 if typ=='array' and not isinstance(v,list):return False
 if typ=='string' and not isinstance(v,str):return False
 if typ=='integer' and (not isinstance(v,int) or isinstance(v,bool)):return False
 if typ=='number' and (not isinstance(v,(int,float)) or isinstance(v,bool)):return False
 if 'enum' in s and v not in s['enum']:return False
 if typ=='string' and (len(v)<s.get('minLength',0) or len(v)>s.get('maxLength',10**9)):return False
 if typ=='integer' and v<s.get('minimum',-10**9):return False
 if typ=='number' and v<=s.get('exclusiveMinimum',-10**9):return False
 if typ=='array' and (len(v)>s.get('maxItems',10**9) or any(not valid(s.get('items',{}),i) for i in v)):return False
 if isinstance(v,dict):
  if any(k not in v for k in s.get('required',[])):return False
  props=s.get('properties',{})
  if s.get('additionalProperties') is False and any(k not in props for k in v):return False
  if any(not valid(props[k],a) for k,a in v.items() if k in props):return False
 return True
def sample(s):
 if 'enum' in s:return s['enum'][0]
 t=s.get('type')
 if t=='object':return {k:sample(s['properties'][k]) for k in s.get('required',[])}
 if t=='array':return []
 if t=='string':return 'test-ref'
 if t=='integer':return max(1,s.get('minimum',0))
 if t=='number':return 1
 raise ValueError(s)
for name in ('TASK-CONTRACT.schema.json','HANDOFF-CONTRACT.schema.json','STATE-CONTRACT.schema.json'):
 s=json.loads((p/name).read_text(encoding='utf-8-sig'));v=sample(s);check(valid(s,v),'valid schema example '+name);x=copy.deepcopy(v);x.pop(s['required'][0]);check(not valid(s,x),'required field rejection '+name);x=copy.deepcopy(v);x['unexpected']=True;check(not valid(s,x),'extra field rejection '+name)
# Delegation is bounded by explicit comparisons, not by a handoff schema alone.
def delegation_ok(parent,child,parent_budget,child_budget):return set(child)<=set(parent) and child_budget<=parent_budget
a=delegation_ok({'repo-a','doc-a'},{'repo-a'},4,2);b=delegation_ok({'repo-a'},{'repo-a','prod'},4,2);c=delegation_ok({'repo-a'},{'repo-a'},4,5)
check(a and not b and not c,'delegation scope and budget attenuation examples')
print('LIMIT | design-level graph, selected JSON Schema subset and illustrative model cases only; actual runtime guards, identity, sandbox, independence, approvals, CAS or external effects not executed')
