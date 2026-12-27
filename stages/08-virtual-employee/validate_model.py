from pathlib import Path
import json,sys
p=Path(sys.argv[1]);an=json.loads((p/'AGENT-ANATOMY.yaml').read_text(encoding='utf-8-sig'));am=json.loads((p/'AUTONOMY-MODEL.yaml').read_text(encoding='utf-8-sig'));reg=json.loads((p/'AGENT-REGISTRY.yaml').read_text(encoding='utf-8-sig'))
def check(v,msg):
 if not v:raise AssertionError(msg)
 print('PASS | '+msg)
comps=an['components'];ids=[x['id'] for x in comps];fields=[x for c in comps for x in c['profile_fields']]
check(len(comps)==an['component_count']==16 and len(set(ids))==16,'16 unique anatomy components')
check(len(fields)==len(set(fields)),'profile fields belong to one anatomy component')
levels={x['id']:x for x in am['levels']};check(set(levels)=={'A0','A1','A2','A3','A4'},'A0-A4 complete and unique')
check(all(set(levels['A'+str(i)]['allowed_action_classes'])<=set(levels['A'+str(i+1)]['allowed_action_classes']) for i in range(4)),'action class ceilings are monotonic')
check(levels['A0']['allowed_action_classes']==[],'A0 does not start agent action')
check('scoped_external_effect' not in levels['A2']['allowed_action_classes'],'A2 excludes external effects')
check(am['invariants']['R4_human_approval']=='always required irrespective of level' and am['invariants']['unknown_mandatory_control']=='DENY','critical approval and fail-closed are invariant')
for r in reg['agents']:
 x=json.loads((p/r['definition']).read_text(encoding='utf-8-sig'))
 check(all(k in x for k in fields) and x.get('anatomy_ref')=='../AGENT-ANATOMY.yaml','16 anatomy groups covered '+r['id'])
 a=x['autonomy'];check(a['new_model_ref']=='../AUTONOMY-MODEL.yaml' and all(a[k] is None for k in ('proposed_task_level','approved_ceiling','effective_level')) and a['legacy_a0_a4']=='UNRESOLVED_DO_NOT_ASSIGN','no historical or new level assigned '+r['id'])
# Reference evaluator is a model consistency test, not runtime security enforcement.
def decide(level,action,risk,principal,controls,limits,human_approval,r3_policy_requires,isolated=True):
 if level not in levels or not principal or not controls or not limits:return 'DENY'
 if action not in levels[level]['allowed_action_classes']:return 'DENY'
 if action=='isolated_mutation' and not isolated:return 'DENY'
 if risk=='R4' and not human_approval:return 'DENY'
 if risk=='R3' and r3_policy_requires and not human_approval:return 'DENY'
 return 'ALLOW_MODEL_ONLY'
cases=[('A0 passive',('A0','authorized_read','R1',True,True,True,False,False,True),'DENY'),('A2 external',('A2','scoped_external_effect','R3',True,True,True,True,True,True),'DENY'),('A2 sandbox',('A2','isolated_mutation','R2',True,True,True,False,False,True),'ALLOW_MODEL_ONLY'),('A2 no isolation',('A2','isolated_mutation','R2',True,True,True,False,False,False),'DENY'),('A4 critical missing approval',('A4','scoped_external_effect','R4',True,True,True,False,True,True),'DENY'),('A4 R3 policy approval missing',('A4','scoped_external_effect','R3',True,True,True,False,True,True),'DENY'),('A4 no controls',('A4','bounded_multistep','R2',True,False,True,True,False,True),'DENY'),('A4 no limits',('A4','bounded_multistep','R2',True,True,False,True,False,True),'DENY'),('A4 no principal',('A4','bounded_multistep','R2',False,True,True,True,False,True),'DENY')]
for name,args,expected in cases:check(decide(*args)==expected,'design scenario: '+name)
print('LIMIT | scenario evaluator checks model examples only; actual authorization, environment, external effect, approval and enforcement were not executed or verified')
