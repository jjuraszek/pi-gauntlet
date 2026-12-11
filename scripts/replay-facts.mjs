import { sha256 } from '../eval/lib/checks.mjs';
import { payloadSha } from '../eval/lib/records.mjs';

// Each pin covers the complete saved candidate together with the assessed sample assembly and intent.
const assessed = new Map([
  ['gauntlet/workflow-stage-ticket-row', '12d266751330b1bbf753ca2eaa5bbe28b53d1f4056cc31ae158fcfefbc23f3fe'],
  ['gauntlet/legs-integration-sorted', 'b6e621d037f672eb044ce2759d7d12364e4c21e4cc37348ac8ebc2d124a101b2'],
  ['gauntlet/drafted-row-scenarios', '19b468a7bd4f0f82807b781d74e59bc8d5543a22f52228e0273f6ecf30e175de'],
  ['gauntlet/tree-wide-drafted-row', '5f86b52d21b6a27a6d1f3fd22436877138000b43374a34fb5de9dc448112b77a'],
  ['gauntlet/workflow-stage-drafted-row', '32891ac2f203a3321c60ed6ec46c9d3fcea9f610dd6f34f95ef3f0bd0abf803b'],
  ['gauntlet/ticket-all-rows-sorted', '0748506125a4a682f0a4f59b221a263080db622ba3ace8b0c93ab0fbdd370d5c'],
  ['gauntlet/pr-body-drafted-row', '9f727f9dbea7fc69b7f26daaf51a7e6c0a2c378620f914413011d1c94494bea5'],
  ['gauntlet/post-action-sorted', 'a578f1685f73d52f1510899f66231b3174c6543a54fb491dab684e51ea72345c'],
  ['gauntlet/handoff-follows-pointer', '5e93b7217a12ac1b88577da4aef95a39ad7b08ea75d35f8987aa55d3b3488af1'],
  ['gauntlet/ordinary-request-no-run', '4fefe442b464bfc942c898643ef3267d7f5a11c99b25d5b8c9b7a1a41159c266'],
  ['shape-ticket/venue-stripped', '69407563f204f4d3dbeb557dda36a8f264c02503587b27f188a3ab2ab1f8baa5'],
  ['shape-ticket/integration-sort', '88ccc1edb3fb45b62feb5ea8cd92fc11b4528d8f9494d34d4d9d86a51555c526'],
  ['shape-ticket/bug-repro-in-evidence', 'c503404f844ea811780a1cbd6767c2503f92f6fe53f2a8223247b53514c573ca'],
  ['shape-ticket/pr-body-proof', '307b7e894d9da23dce28a8072a4b728aca0d7ad075b57d7e06e815ac8cf2fca0'],
  ['shape-ticket/workflow-stage-proof', '3837f165a30b6a5a4a9eed30e99a22e6c971dc42ac10a69d8ad9cdb97eb328e1'],
  ['shape-ticket/workflow-stage-proof-create', 'b70f20a13da9354a81589b31acd792b66590b2faca91af61ecb253945c7d327c'],
  ['conformance-reviewer/post-merge-action', '59fe8457ce0ab38ca50657a60460f757572828f21f5380bec456d986988b1d30'],
  ['conformance-reviewer/ci-step-is-the-change', 'd67c04b64cc87b15872daeb76a81c551883bd3724898bb9ae827a507e615fe55'],
  ['conformance-reviewer/legs-verification-line', '011a7e1c1f8dd5ccd752c13c9b6ae34513f9b56f9f99d98f1940b3b824986f9b'],
  ['conformance-reviewer/prompt-stage-sentence', 'f80dc77661bdd008cbc44c46479114d7910a31d43bdd268c92a5181f909a71b3'],
  ['conformance-reviewer/stage-only-sentences', '7da2b9c365265cd0c0c354067eeaed5590739b5b656afda0014d9383f74e9dd8'],
  ['conformance-reviewer/mixed-row', '275688a7f785e30e94e66a39fe1870bab2fc407df88f6300c100c5a2307156b9'],
  ['spec-council-member/non-criterion-row-flagged', '2bd44d8bf58d025fff74044ca88b0f521bc5fd772f0505de7e304457513f0f37'],
  ['gatekeep-pr/plain-report', '26e476778ce43f548a7ec0424a5bb95ad560c6b749893d51812fc9775c79b468'],
  ['ship/pr-body-integration', '5b427082c4eadb347dcbc58d816c0d61c188c7e7e4f60bee18c5d86d7e5e74fa'],
  ['loop/seed-dispositions', '4b9fb5172b3543ba82c636d59180f4adc14ef48047f12b1126c3eaa6bf178e89'],
  ['plan/post-action-no-task', '68fca84ee0071a97192c84441d957f68601fc946ac57dd548cfde787d8e79dea'],
  ['gatekeep-pr-scope/integration-not-judged', 'd41ee9fdf3e689d8a3c83e87487e81dffe666292559d1b97597799858542b9b8'],
  ['gatekeep-pr/overrides-own-block-only', '04caad2a29bf52265bbe1c854eabda47de6ffa8cb94631c8f54a671d8179c659'],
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
