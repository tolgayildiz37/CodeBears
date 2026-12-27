# 02 gate / 05 conditional dependency conservative closure

The closure below assumes every proposed 05 conditional edge could apply; it is an over-approximation, not an approved activation list. It does not translate the 02 discipline graph into competency edges. Runtime policy must evaluate each trigger and mandatory control.

- GATE-BASE: approved direct=44; with all conditional proposals=49; additional=[OM-AIG-07, OM-FIN-07, OM-GOV-04, OM-GOV-07, SW-QAT-13]
- GATE-TOOL: approved direct=22; with all conditional proposals=23; additional=[OM-GOV-07]
- GATE-REVIEW: approved direct=19; with all conditional proposals=20; additional=[OM-QMG-03]
- GATE-MULTI: approved direct=19; with all conditional proposals=19; additional=[]
- GATE-MEM: approved direct=18; with all conditional proposals=18; additional=[]
- GATE-KNOW: approved direct=16; with all conditional proposals=16; additional=[]
- GATE-SKILL: approved direct=14; with all conditional proposals=14; additional=[]
- GATE-PORT: approved direct=13; with all conditional proposals=13; additional=[]
- GATE-RECOVERY: approved direct=12; with all conditional proposals=13; additional=[OM-AIG-07]

PASS: 9 gate lists match their row backlinks; all direct references resolve.
LIMIT: No actual feature selection, platform capabilities, evidence or implementation graph supplied; conditional or runtime conformance cannot be proven.
