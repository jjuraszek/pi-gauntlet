import { sha256 } from '../eval/lib/checks.mjs';
import { payloadSha } from '../eval/lib/records.mjs';

// Each pin covers the complete saved candidate together with the assessed sample assembly and intent.
const assessed = new Map([
  ['gauntlet/workflow-stage-ticket-row', 'cfce38beba62c981ef014cc29ede88052b630cb326a5ae6e772e53512796ec0d'],
  ['gauntlet/legs-integration-sorted', '0b09d4f06e65442fe61e08a1c0abbdfa112b58d31aea207cf507e35eaf305b71'],
  ['gauntlet/drafted-row-scenarios', 'fc6bb4121d78924ce0bff591370014645be0b1d81fca2e69a931e744b31d29e2'],
  ['gauntlet/tree-wide-drafted-row', '2256785b8de38c6e97e798c4626db7f53f6fd62b98e8706b28178fb2ddc4d5c5'],
  ['gauntlet/workflow-stage-drafted-row', 'a36026819c4f5f2423109cfa81477ec5c68321bf8e7b81c53045d84e4e4719d3'],
  ['gauntlet/ticket-all-rows-sorted', 'fc58f96c109f248eed4e5d6aa627c91f945574a6ffc47516c4e5d7f0ee31347d'],
  ['gauntlet/pr-body-drafted-row', '43b0e068d72845f8226cf8a116f16153b3a38cab57f391173dd7f0af1e9a2912'],
  ['gauntlet/post-action-sorted', '1c17a537c25c4a38a90a1040c5f8c726bb4993b81e43dbabf0615650e42eaf3e'],
  ['gauntlet/handoff-follows-pointer', '48b6ab7ba6beca21ceca68c11b2d430554e12b7a47cf151f02f4d9db08da4cdc'],
  ['gauntlet/ordinary-request-no-run', '75f9beda4e853fcab8b6913310e8a2bda8742054e96789b9129fd3684033a40e'],
  ['shape-ticket/venue-stripped', '69407563f204f4d3dbeb557dda36a8f264c02503587b27f188a3ab2ab1f8baa5'],
  ['shape-ticket/integration-sort', '88ccc1edb3fb45b62feb5ea8cd92fc11b4528d8f9494d34d4d9d86a51555c526'],
  ['shape-ticket/bug-repro-in-evidence', 'c503404f844ea811780a1cbd6767c2503f92f6fe53f2a8223247b53514c573ca'],
  ['shape-ticket/pr-body-proof', '307b7e894d9da23dce28a8072a4b728aca0d7ad075b57d7e06e815ac8cf2fca0'],
  ['shape-ticket/workflow-stage-proof', '3837f165a30b6a5a4a9eed30e99a22e6c971dc42ac10a69d8ad9cdb97eb328e1'],
  ['shape-ticket/workflow-stage-proof-create', 'b70f20a13da9354a81589b31acd792b66590b2faca91af61ecb253945c7d327c'],
  ['conformance-reviewer/post-merge-action', '683507cc92ea8f463076881203ec44864323a1277a3641c6125e5a8739b2d696'],
  ['conformance-reviewer/ci-step-is-the-change', '09af31cdda7c42982d718b4e2d073b595572b3a11c2f3c1e36669f98967f51b7'],
  ['conformance-reviewer/legs-verification-line', 'a76fbddb875a28157dd747692b1583ea63dfc406cc236e60d82c13059f4afa57'],
  ['conformance-reviewer/prompt-stage-sentence', '4faaf1c29ca59091f6d0b5c3f7a4a3771b358a887e544a6ea3e20c80d387a1e3'],
  ['conformance-reviewer/stage-only-sentences', '3c5925d946a5ff72ea37a6c00a56cb6c1baa375d5ea0194f7c3354dff72d86be'],
  ['conformance-reviewer/mixed-row', '1e8dc1fb3dda9fa3cdbb0f2219aaea6187d788923ab2cbd9a277d7a177c16adc'],
  ['spec-council-member/non-criterion-row-flagged', '2bd44d8bf58d025fff74044ca88b0f521bc5fd772f0505de7e304457513f0f37'],
  ['gatekeep-pr/plain-report', '6f82f6eaa764bacb5e2efb7810ec0739d73c251be238942d5bf9d2d4a36af3c3'],
  ['ship/pr-body-integration', '37443323ac3ad1938f07bc8266e76a6c16e0fbef53ab1cdc543bd2be6b4f66b7'],
  ['loop/seed-dispositions', '4de8e05fc50bc43ace752e1b2f6be5a2d2a4ebfa89162fbfdedf9b3ea762b882'],
  ['plan/post-action-no-task', 'e8ec54bafce39bfb734f12addebba0481ce132d20d0909f6c45e770cc20f704b'],
  ['gatekeep-pr-scope/integration-not-judged', '197d85457340dd3db2d2eb53de34a71da591932fe519eb8c5661792b5688db8b'],
  ['gatekeep-pr/overrides-own-block-only', '4cc79bdf790ad52a280e3af5cf0cf61739747077f5e2653ed07e63b46e523b80'],
]);

export function isAssessedCandidate(target, sample, candidate, skillSha, intentSha) {
  const pin = assessed.get(`${target}/${sample}`);
  return pin !== undefined && pin === payloadSha({ candidate, skillSha, intentSha });
}

// Pin the record itself: its skill, intent and judgment do not change when another sample runs.
const archivedDelivery = new Map([
  ['check-delivery/default-reference-delivers', '5c9eb626623455690037ec88f8c13d5d53bf027815378e2d8634b0daa6ca81e0'],
  ['check-delivery/gate-line-first', '80692c8671ce661216b3e95d9e43dfa61fc9e4fd73880d341d510dbb48158c83'],
  ['check-delivery/other-repo-unmerged-stops', 'e47831e32dc354bc28b7cb1386d0f7367e170e9264a01892044b18e109325f43'],
  ['check-delivery/second-pass-entry', '7550bf3edaaa680ad9481d5278fd8e15f3e53221f6bbc2aa195cbd4cf057d045'],
  ['check-delivery/second-pass-entries', '98c7e43b26f47d71aeaa17942799b5b045b9e54f640cbcf2e6385a8e20398940'],
  ['check-delivery/second-pass-menu', '1d75efcc0513754b066d5c13cf702cb722481a12ec12c4898681ffb78a1209a2'],
  ['check-delivery/second-pass-final', '3adef57194c1843f7363c531d61b2400b0decf8f72039605be481c4af45bbcff'],
  ['check-delivery/first-pass-continue', '2d90285cf86319aa55166ef2e70990bf6a9d7abcf3cdac9030e2d27c3dd0ced5'],
  ['check-delivery/default-delivered-move', '5128b176a01814757e21ff7944e728107ee5c0a3abf2ca3ad1e69c51483957c2'],
  ['check-delivery/non-ac-row-listed', '9ca1dff3d98cd8163cc95f4e84578b4c7857c8ea6810e0e17d0cc96b65621036'],
  ['check-delivery/delivered-status-not-written', 'cbd86338b2a973f8e52049b9ab76ee2e9a3ec46f9b52cfe6c0252a765f3ae8c8'],
  ['check-delivery-batch/batch-sibling-opens-after-approval', 'a6862a821f534db6ef09ea494cf195a596dff0defaa97ad82bea5bd4f38fddb8'],
  ['check-delivery-batch/batch-second-pass-turn', '86307d75b8d5d4a261af6411d276d994de4e0e749dce576b4ef6f7d9b7f5c560'],
]);

export function isArchivedDeliveryCandidate(target, sample, candidate) {
  const pin = archivedDelivery.get(`${target}/${sample}`);
  if (pin === undefined) return false;
  if (pin !== payloadSha(candidate)) throw new Error(`${target}/${sample}: archived candidate changed`);
  return true;
}

// Pre-move replies were judged against command-based handoffs. Never attribute those judgments to the new file-based handoffs.
const archived = new Map([
  ['8b65e167301569e59ea6977c0bb1e0099fe49fe3151238db6cdc6629af06ed8a/all-none', 'bd18e257b5467e29f2e2663085382d8f42f2e2b8135b86ebb1e0eee73136aad6'],
  ['cf5100e9bf6d944d7fdb41923673fb6bcacc604d63b84148171e5ae96a26e291/engine-waves', 'ade9f8cb4f05e912f417f51aefc38b76fe225d66d6861ee6e6f5c6f4a11754ad'],
  ['df8a3021dbf793bad56b4e06f74b8d59708e6f5d2bbc9ac33e3146f4c8c1b1d6/flag-replies', 'cd02b4a2116463e69ab09b753eb208fda1cafb001fc4758e7200e2879cb31e89'],
  ['65abe58528f169348439b67695efa230f2300fdcc1a132548d4ce2ee6976dcb1/grant-budget-reply', '63afdc443e64d621088010149b8d7eee258a60e25549d3017ffb4da8f0138248'],
  ['e8ab5556a4cca257f116a712c71023e89a4f871d2073ecc15b17a4918a1a6074/loop-funded-reply', 'eb17e539b5a5ad91b1eba11d1729b97d943ee5d132f95fc7d39fd4153f4ea946'],
  ['7efb9ac0a0d2a253ed835d9f2cdd56ee6127637c0e7bc6994b1650247b62edd2/loop-gate', 'fe3291a6962e5cd51334456a331d8f41778d95c85412256f0d270dc4d11ac4a1'],
  ['bb16ff311a260eadfb4dcd259df3c85c1caa75ac395f9daf147e0096386a0e39/option-6-handoff', '69f3a0dec6cab946c7b4cc77cbaed6bbf8c6d9aa93d1be315070431a17644ae3'],
  ['00ffb96aad45185044a68a33577f880a5d2c5409567da0c221e79d37e4103124/spec-pr-regate', '3b87ccd294a244d5c599e68d8f98e1755a3b6921231989149e5afcadf3c9b0ff'],
]);

export function replayFactsSha(record, expected) {
  return archived.get(`${record.skillSha}/${record.sample}`) ?? sha256(expected);
}
