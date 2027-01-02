import test from 'node:test';

// These tests create synthetic repositories below private mkdtemp roots. On Linux,
// Docker's fixed non-root UID needs access to the fixture worktree and Git metadata.
// Keep this fixture umask local to the test process; do not change production permissions.
if(process.platform==='linux'){
 const previousUmask=process.umask(0);
 test.after(()=>process.umask(previousUmask));
}

export const checkoutImage=process.env.CODEBEARS_CHECKOUT_IMAGE;
export const fixtureImage=process.env.CODEBEARS_FIXTURE_IMAGE;
export const platformImage=process.env.CODEBEARS_PLATFORM_IMAGE;
export const isolationFixtureImage=process.env.CODEBEARS_ISOLATION_FIXTURE_IMAGE;
