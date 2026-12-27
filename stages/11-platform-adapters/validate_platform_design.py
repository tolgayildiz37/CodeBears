from pathlib import Path
import json, sys
r=Path(sys.argv[1]); p=r/'stages/11-platform-adapters'
m=json.loads((p/'PLATFORM-CAPABILITY-MATRIX.yaml').read_text(encoding='utf-8-sig'))
assert m['status']=='APPROVED_DESIGN_WITH_OPEN_RISKS' and m['runtime_conformance']=='NOT_RUN'
assert {x['id'] for x in m['platforms']}=={'codex','claude_code','opencode','copilot'}
expected={'instruction','skill','agent_delegation','tool_mcp','permission_isolation','network_egress','identity_independent_review','state_cas','unknown_outcome','audit_telemetry'}
for x in m['platforms']:
 assert x['conformance']=='NOT_RUN' and x['actual_configuration']=='NOT_TESTED'
 assert {z['id'] for z in x['features']}==expected
 assert all(z['documentary_status'] in {'DOCUMENTED','CONDITIONAL','NOT_ESTABLISHED'} and z['source'].startswith('https://') for z in x['features'])
s=json.loads((p/'ADAPTER-CONTRACT.schema.json').read_text(encoding='utf-8-sig'))
assert {'platform','task_ref','principal_ref','control_evidence','decision','runtime_conformance'} <= set(s['required'])
for n in ['PLATFORM-ADAPTER-SPECIFICATION.md','PLATFORM-RESEARCH.md','CONFORMANCE-TEST-PLAN.md','DECISIONS-AND-RISKS.md','CODEX-IMPLEMENTATION-HANDOFF.md','AGENTS-STARTER.md']:
 assert (p/n).is_file()
print('PASS: 4 platforms, 40 documentary records, untested runtime, schema and handoff')
