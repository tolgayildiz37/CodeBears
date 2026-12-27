"""Artifact structural validation only; no claim of source or runtime conformance."""
from pathlib import Path
from collections import Counter
import yaml
P=Path(__file__).resolve().parent
m,a,d,r=[yaml.safe_load((P/f).read_text()) for f in ['COMPETENCY-MATRIX.yaml','COMPETENCY-MAPPING.yaml','COMPETENCY-DEPENDENCIES.yaml','COMPETENCY-RUBRIC.yaml']]
rows=m['competencies']; ids={x['id']:x for x in rows}; sources=a['source_mapping']; owner={x['id']:x for x in m['definition_owners']}; families={x['id'] for x in m['families']}; rubrics={x['family_id']:x for x in r['rubrics']}; pairs=a['cross_catalog_relations']; edges=d['edges']; specs=[x for x in rows if x['kind']=='technology_specialization']
checks={
'01 Canonical unique IDs and counts':len(ids)==len(rows)==647 and Counter(x['domain'] for x in rows)=={'AI':345,'SW':183,'OM':119},
'02 Source IDs unique, 649 mapped':len({x['source_id'] for x in sources})==len(sources)==649 and all(x['canonical_id'] in ids for x in sources),
'03 Complete source reverse coverage':all(set(x['source_ids'])=={s['source_id'] for s in sources if s['canonical_id']==x['id']} for x in rows),
'04 Exactly two previous aliases':{(x['source_id'],x['canonical_id']) for x in sources if x['source_id']!=x['canonical_id']}=={('AE-06','EE-12'),('SE-25','EE-17')},
'05 Single valid definition owner, all 41 disciplines':len(owner)==41 and all(x['primary_owner'] in owner and owner[x['primary_owner']]['domain']==x['domain'] for x in rows) and {x['primary_owner'] for x in rows}==set(owner),
'06 30 families and complete membership':len(families)==30 and all(x['family_refs'] and set(x['family_refs'])<=families and x['primary_family'] in x['family_refs'] for x in rows) and {f for x in rows for f in x['family_refs']}==families,
'07 All 30 rubrics have L1-L5 and hard gates':set(rubrics)==families and all(set(x['levels'])=={'L1','L2','L3','L4','L5'} and x['hard_fail'] for x in rubrics.values()),
'08 All rows have responsibility/evidence/rubric':all(x['responsibility'] and x['evidence_candidate'] and x['rubric_ref'] in rubrics for x in rows),
'09 12 conditional .NET parent references':len(specs)==12 and all(x['parent_competency_id'] in ids and ids[x['parent_competency_id']]['kind']=='technology_neutral' and x['inherit_certification'] is False and x['priority']=='P3' for x in specs),
'10 Priority partition and explicit missing AI row values':all(x['priority'] is None and x['priority_status']=='approved_02_row_value_unavailable_do_not_override' for x in rows if x['domain']=='AI') and all(x['priority'] in ('P0','P1','P2','P3') for x in rows if x['domain']!='AI') and m['approved_02_priority_aggregate']=={'P0':174,'P1':129,'P2':32,'P3':10},
'11 All 72 targeted pairs resolvable, no new merge':len(pairs)==72 and len({x['id'] for x in pairs})==72 and all(x['left'] in ids and x['right'] in ids and x['left']!=x['right'] and x['resolution']=='retain_both_no_new_merge' for x in pairs),
'12 All 35 typed dependency edges valid':len(edges)==35 and len({(x['consumer'],x['provider'],x['type']) for x in edges})==35 and all(x['consumer'] in ids and x['provider'] in ids and x['consumer']!=x['provider'] and x['required_if_active'] and x['when'] for x in edges),
'13 No unsupported individual level/certification':all(x[k] is None for x in rows for k in ('required_level','validated_level','certified_level')) and r['records']==[],
'14 No false final source status':m['status']=='BLOCKED_FOR_FINAL_FREEZE_SOURCE_MISMATCH' and d['status']=='PROPOSED_PARTIAL',
'15 Prior source discipline interfaces resolve (aliases allowed)':len(a['source_interfaces'])==28 and all(z in ids or z in {s['source_id'] for s in sources} for x in a['source_interfaces'] for k in ('ai_competency_refs','software_competency_refs') for z in x.get(k,[])),
}
for name,ok in checks.items():print(('PASS' if ok else 'FAIL')+' | '+name)
print(f'{sum(checks.values())}/{len(checks)} structural checks passed')
if not all(checks.values()):raise SystemExit(1)
