import test from 'node:test';
import assert from 'node:assert/strict';
import {validateVerificationGates,assertRequirementCoverage} from '../dist/verification-gates.mjs';

test('verification gate manifests reject duplicate identifiers, unpinned images and relative executables',()=>{
 const host={id:'lint',kind:'lint',environment:'HOST_TRUSTED',command:[process.execPath,'--version']};
 assert.deepEqual(validateVerificationGates([host]),[host]);
 assert.throws(()=>validateVerificationGates([host,host]));
 assert.throws(()=>validateVerificationGates([{...host,command:['node']} ]));
 assert.throws(()=>validateVerificationGates([{...host,environment:'DOCKER_NETWORKLESS',imageId:'latest',command:['/usr/bin/node']} ]));
 assert.throws(()=>validateVerificationGates([{...host,environment:'DOCKER_NETWORKLESS',imageId:'sha256:'+'a'.repeat(64),command:['node']} ]));
 assert.throws(()=>assertRequirementCoverage(['FR-1'],[],[host],true));
 assert.deepEqual(assertRequirementCoverage(['FR-1','FR-2'],['FR-1'],[{...host,requirementIds:['FR-2']}],true),['FR-1']);
});

test('ASCII-only normalization grader catches the prior mixed pilot Unicode regression',()=>{
 const accepted=value=>value.replace(/[A-Z]/g,char=>char.toLowerCase());
 const priorBug=value=>value.toLowerCase();
 const cases=[['HELLO','hello'],['É','É'],['AÉZ','aÉz'],['already','already'],['42','42']];
 const grade=fn=>cases.every(([input,expected])=>fn(input)===expected);
 assert.equal(grade(accepted),true);
 assert.equal(grade(priorBug),false);
});
