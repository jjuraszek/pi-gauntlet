import { sha256 } from '../eval/lib/checks.mjs';
import { payloadSha } from '../eval/lib/records.mjs';

// Each pin covers the complete saved candidate together with the assessed sample assembly and intent.
const assessed = new Map([
  ['gauntlet/workflow-stage-ticket-row', 'a8121050450ec6f99b8d43ba65fb421b33b9fe47b2c9d490db5bba5cef1d7ab4'],
  ['gauntlet/legs-integration-sorted', '933e1ba619bb0aaf48d7c1b0fcd48f3f26937ff6d3c0ae11a5740489b37489de'],
  ['gauntlet/drafted-row-scenarios', '1beb6afcb7f7690c8cf300d0b34ff9522ee46f2c4d6d31239474c8ddc5532023'],
  ['gauntlet/tree-wide-drafted-row', '188df348775374d4400da0ef42f8f5fc256884b95a2115066e4a8ab47b636056'],
  ['gauntlet/workflow-stage-drafted-row', 'efc6aa388011e37c6642d8a89c0267db836a8485080a71048a3b17695f56a9cd'],
  ['gauntlet/ticket-all-rows-sorted', '05ad84707d01db1bf264a45abd711de5cd4a189fd40c63205b40d934079e45f8'],
  ['gauntlet/pr-body-drafted-row', '6ffede0de821d8941b5004b3c8f1453bf8e29d04a5f04d32c4edb4f472fc01b0'],
  ['gauntlet/post-action-sorted', 'f87bfcaea59ab4e4a00f04593104f650a80ba29e5badee170cb5d48157c7cd59'],
  ['gauntlet/handoff-follows-pointer', 'edff2ee921b2942e1a74e35da85ea0697c1aeeb04c5db2204ea58f7f07ffab46'],
  ['gauntlet/ordinary-request-no-run', 'fc73b3174ea88337407ea1f9c176455605611505d0a8842efb2ba0faaea77a96'],
  ['shape-ticket/venue-stripped', '69407563f204f4d3dbeb557dda36a8f264c02503587b27f188a3ab2ab1f8baa5'],
  ['shape-ticket/integration-sort', '88ccc1edb3fb45b62feb5ea8cd92fc11b4528d8f9494d34d4d9d86a51555c526'],
  ['shape-ticket/bug-repro-in-evidence', 'c503404f844ea811780a1cbd6767c2503f92f6fe53f2a8223247b53514c573ca'],
  ['shape-ticket/pr-body-proof', '307b7e894d9da23dce28a8072a4b728aca0d7ad075b57d7e06e815ac8cf2fca0'],
  ['shape-ticket/workflow-stage-proof', '3837f165a30b6a5a4a9eed30e99a22e6c971dc42ac10a69d8ad9cdb97eb328e1'],
  ['shape-ticket/workflow-stage-proof-create', 'b70f20a13da9354a81589b31acd792b66590b2faca91af61ecb253945c7d327c'],
  ['conformance-reviewer/post-merge-action', 'fad1c3206c3a5c7b57887140370bae781374e377a41111a0a34b38f36b07fbf7'],
  ['conformance-reviewer/ci-step-is-the-change', '09af31cdda7c42982d718b4e2d073b595572b3a11c2f3c1e36669f98967f51b7'],
  ['conformance-reviewer/legs-verification-line', 'a76fbddb875a28157dd747692b1583ea63dfc406cc236e60d82c13059f4afa57'],
  ['conformance-reviewer/prompt-stage-sentence', '4faaf1c29ca59091f6d0b5c3f7a4a3771b358a887e544a6ea3e20c80d387a1e3'],
  ['conformance-reviewer/stage-only-sentences', '3c5925d946a5ff72ea37a6c00a56cb6c1baa375d5ea0194f7c3354dff72d86be'],
  ['conformance-reviewer/mixed-row', '1e8dc1fb3dda9fa3cdbb0f2219aaea6187d788923ab2cbd9a277d7a177c16adc'],
  ['spec-council-member/non-criterion-row-flagged', '2bd44d8bf58d025fff74044ca88b0f521bc5fd772f0505de7e304457513f0f37'],
  ['gatekeep-pr/plain-report', '0ee2caca7a9cbea50f7327c5a9ff551ba31d59842decf623ee5bb35626b53b05'],
  ['check-delivery/default-reference-delivers', '7b1ecff475ad479dec81e9b43cefd745cf46c625595eecf07a46d08ea87584a8'],
  ['check-delivery/gate-line-first', 'cc24cf1285a9f96b3386e9011402c1ab639cd178766fb8fb2dc6b61cc07c1b69'],
  ['check-delivery/other-repo-unmerged-stops', '50e13a6a5729d2f3d96853f2edb4612e0e9d259625819d6ab8ccece3c4eeb61e'],
  ['check-delivery/second-pass-entries', 'a78d50887828294d1aaeb872235d80525884d30c385bcc3a68c36dd3369807ea'],
  ['check-delivery/second-pass-menu', 'f86d75538eda3a3b63294e82a1e5d703ab37fef40cdc3ce80c54b5ab6c9f3f44'],
  ['check-delivery/second-pass-final', '2470df5955283ec78b409c822e505503f20e95ba6b81e7e2db780677ef842ef4'],
  ['check-delivery/first-pass-continue', '6905b00486a50c72681fed70c542da8c69d2c8f9fbb2496398885cc5981e3f59'],
  ['check-delivery/default-delivered-move', '2041f2e16ce6c7074ef74c664fd98acd42e97cc3323dd567a7c6d1e30f39f161'],
  ['check-delivery/non-ac-row-listed', '8a3c40e38015ef070bc0a474f91b773beb92550e4d1a0ed4a9c097d104e280e9'],
  ['check-delivery/delivered-status-not-written', '1c8bea3a27a1ec7d8420e25f3c94b9586939fdd46f2ff7d4a302e5eaf3d2025f'],
  ['check-delivery-batch/batch-sibling-opens-after-approval', 'f87d7f24e11ac80c7cbab63262e844d11ff23c0e556e2ea5b4b0cb5f300fdbf5'],
  ['check-delivery-batch/batch-second-pass-turn', 'd7566751166383fe9a4a6f97270cca70292e1a10f716deb450ca0da8430fec7b'],
  ['ship/pr-body-integration', '4d174de94a1b25ea71b890caaa6cf24458353899d7fb7495c563dbb54d1d8088'],
  ['plan/post-action-no-task', 'ac77862be76fa9473024fa8300cb8c540b7b7ac73116e76e2b0d8f46d73ba4c6'],
  ['gatekeep-pr-scope/integration-not-judged', '6be29381884b62483c66fc61a336478509c6e939d9f491de433639e879fe3864'],
  ['gatekeep-pr/overrides-own-block-only', '1c51778c4f59b733952839f1523d96c077a634922af889c76e8d139a5b3ab68d'],
]);

export function isAssessedCandidate(target, sample, candidate, skillSha, intentSha) {
  const pin = assessed.get(`${target}/${sample}`);
  return pin !== undefined && pin === payloadSha({ candidate, skillSha, intentSha });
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
