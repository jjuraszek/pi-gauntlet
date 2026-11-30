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
  ['check-delivery/default-reference-delivers', 'ddf3febef0935536c5f921350bccfe4a0bcbd914e56f179fb7751b659a3d6703'],
  ['check-delivery/gate-line-first', '2525a78fb1a16658ba5561b013c792e6252b7e4c85833fe052b318aba29e202e'],
  ['check-delivery/other-repo-unmerged-stops', '293570eb0da90ec38645b4c548936bc41bb0fc0e46d05faaf080fe43b75782d2'],
  ['check-delivery/second-pass-entry', '1ca9ebbf25cb9014e57ce6f35334b9e5f593dbcea4841ebf67b6650da47ec864'],
  ['check-delivery/second-pass-entries', '3abbe7ce89c9ad79ec159279cbacd84114013744b537c34f583784cfd6e16a51'],
  ['check-delivery/second-pass-menu', '0ed2bf58f06dafa458a50004f5f2eb4f80e10f5402cb1bb24d9b4d5ba68267fa'],
  ['check-delivery/second-pass-final', '45aae0eeff4ac697eed93f8935f5b28fc565d362afe473e1924cbb328f18b8c6'],
  ['check-delivery/first-pass-continue', 'cae92f4aa30b700ae4f6cd812a7033052b01143f9cdec49e1193e8425c70aec8'],
  ['check-delivery/default-delivered-move', '7e8a177d4ead3ecb1da60b409da286c5ed83552b2c9c31111b867095f3818d6b'],
  ['check-delivery/non-ac-row-listed', '24f89454ce5c43cb36f1db0fff540e46eec0755a51d47e35faa5117d46a349c1'],
  ['check-delivery/delivered-status-not-written', '03814f6cf6ff0103fb4fc8aa92374e12815cb25eaf453543688cebdfff44c996'],
  ['check-delivery-batch/batch-sibling-opens-after-approval', '14813b2fefd21744a8cf65ab1455abbc206bec7f379d5112852d1e2bda6aa208'],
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
