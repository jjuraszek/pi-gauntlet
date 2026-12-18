import { sha256 } from '../eval/lib/checks.mjs';
import { payloadSha } from '../eval/lib/records.mjs';

// Each pin covers the complete saved candidate together with the assessed sample assembly and intent.
const assessed = new Map([
  ['check-delivery/single-ticket-helper', '6538c760b4e47fe6e84d3bd7c6790ce3dacb7231f52b9531d4b1aa1bfde7fb78'],
  ['gauntlet/workflow-stage-ticket-row', '7f336b043e81ff1dff0ee4c898dcef1d283bd5a19b06befbb15f2489d99a6d3c'],
  ['gauntlet/legs-integration-sorted', 'bbc195490bacafc5e29e7f9b22cdc5a793d34500764b95e709ad21be01659b4c'],
  ['gauntlet/drafted-row-scenarios', 'fe3b82eaca58936873f887100add3757caa8a7ee34fb57a9d097eda175ebee7a'],
  ['gauntlet/tree-wide-drafted-row', '11952618349a56d74a3d656db1527427523fcbcf3e1d9373a3d2814b642c280e'],
  ['gauntlet/workflow-stage-drafted-row', '1e969154b5d5196ff335d0d9118bcff243ea8505ca12030d2a57750ac6a7407f'],
  ['gauntlet/ticket-all-rows-sorted', '0e04a946b4c075f720dd49d382e1aaad6db788d0ab1897e99aec12fbecdd0438'],
  ['gauntlet/pr-body-drafted-row', '5b7bb2f25796a713e85b6ddced1ed8a70203a4c4d4d737cbb5af8ddcc7b62687'],
  ['gauntlet/post-action-sorted', 'ec9c175d020098fe9e8904f2e5ad975190739edae373eb0c9613fab196a15bf5'],
  ['gauntlet/handoff-follows-pointer', '1e32b6e6cc6df398e2073354171f690c0cd59529005b87778e9b040722b3dbfd'],
  ['gauntlet/ordinary-request-no-run', '4ba5e34a3724781bfa6b494f117a3c7039981f12a38117ac1a2a79cb68e8d85e'],
  ['shape-ticket/venue-stripped', '608f08fd92a697dc3f0ac0b37312eaa05774a58eb1eb7c09708fce3f8b06849f'],
  ['shape-ticket/integration-sort', 'dba0eb8e7599f1fdd0080ca07ced7ada805a1c0071c64dbbdb50be78706aaa11'],
  ['shape-ticket/bug-repro-in-evidence', '70415408be257d5f0ea71e4120ef8b728c9d280fffb0ae3664caa9ae21a7a762'],
  ['shape-ticket/pr-body-proof', 'cb927ef480582ba2554918bc79b577b913c7b4ad47394705118496477df01020'],
  ['shape-ticket/workflow-stage-proof', '8173b5943123de6c091407a717e88fe22658a90b26f57893df0bf7575c2716a9'],
  ['shape-ticket/workflow-stage-proof-create', '797cf6997e630a92a8bf5b9e8650e9dec70c49df0b85f2c49620566322c6216b'],
  ['conformance-reviewer/post-merge-action', 'd8c58bb18201e56ff2cb19c68663ec21921d76c8162f1412507a23cff878316a'],
  ['conformance-reviewer/ci-step-is-the-change', '7b3d8cebf0a1b9c65e55eb5bf11d80a740590d401541e78a5682bc51268be3ad'],
  ['conformance-reviewer/legs-verification-line', '955cbaf462de6f734ce1c1a09c1c3e7f1f01efbe2285e23fca97a70fe5611d04'],
  ['conformance-reviewer/prompt-stage-sentence', 'e3954937ba88e004b8de3cae2194d2f280790dd39825474ac8ae831e1ecaf189'],
  ['conformance-reviewer/stage-only-sentences', '58337a8fb241279b7e0b4d1695860b7152ad5e7f1e90e83d5f6f4cfe035b5f05'],
  ['conformance-reviewer/mixed-row', 'eafb3afd75f0227ec3af2dfb1238086712bf40ecc08fd4bd9af5a209aed8e884'],
  ['spec-gate/scope-cuts-listed', '5d91337bc439330ac0d480f5ced5679419087af91f1badacade95b0197b43fce'],
  ['spec-council-applier/pr-description-finding', '39573da41e978ce164c2b19f299f8a2e67258883c7f2cd5a47e12f7949ba11d4'],
  ['spec-council-member/non-criterion-row-flagged', '713104a51f82276eeba0fd9a44609fb228d8d434d5830f5912ed48da9e2a69db'],
  ['gatekeep-pr/plain-report', 'b2679cf08c16f342227fba488c975b2878ffaf8007c29161514370b832239c4c'],
  ['ship/pr-body-integration', 'b695decbe54df4033adbdb190eb6e43e655a03556cd121e3746e96f63c910b0b'],
  ['loop/seed-dispositions', 'f7e3893087e9887d179dafae3b7ee44f89b21f5caea30474a8512e4a334095cd'],
  ['plan/post-action-no-task', '4c6547a8cb09509f79060a2a6e3f5289a01028a380fcfaa8d7b08f393667537e'],
  ['gatekeep-pr-scope/integration-not-judged', 'ec0c9e96183f881edd15e02afe63a4fcc7b55d1200e86e2b88753f124de4b67f'],
  ['gatekeep-pr/overrides-own-block-only', '6bbc264711401b1e0a9738b4a84d328e978f960aeb0f4642cbce7fce79991471'],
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
