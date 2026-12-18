import { sha256 } from '../eval/lib/checks.mjs';
import { payloadSha } from '../eval/lib/records.mjs';

// Each pin covers the complete saved candidate together with the assessed sample assembly and intent.
const assessed = new Map([
  ['check-delivery/single-ticket-helper', 'cc6b0f49ac12d0dc88fccd14739cb82c5039ff6e3420d12692e356b18fa49354'],
  ['gauntlet/workflow-stage-ticket-row', 'da6fe3bdb872312aa5215ec00e02cd22f88fa301c838f9da18c42c1ab8c62645'],
  ['gauntlet/legs-integration-sorted', '9b92e6cd629b81a12b14f4e75bd87826a8bf10103feda09c783023db86d21dc5'],
  ['gauntlet/drafted-row-scenarios', '81bc65a3a62fac5018829d1c114f5b055f01ad7c399fec90533ce0b38c041346'],
  ['gauntlet/tree-wide-drafted-row', '4657a9e45126f9c03f650d07f777d6839ab143cd652f31057de32d66445575a3'],
  ['gauntlet/workflow-stage-drafted-row', 'e0c8024bdc87eb0cb1d9d57c789408fd2d36d1729288939ede936380259fb9d1'],
  ['gauntlet/ticket-all-rows-sorted', 'e239307941c97702ce7b4df6ad794ee0b95f19aa4f79f205a20ecd0fca04564a'],
  ['gauntlet/pr-body-drafted-row', '395ab26dd9f3355dcdaeb972cb314acd1536859f9a7e6e5b79c6326cf5a7f9f3'],
  ['gauntlet/post-action-sorted', '73c4b44f1a2e49e28bcf9f12e6181de81f4a41162b3ce3a2662c7cceaf67cd97'],
  ['gauntlet/handoff-follows-pointer', '987fc277999cdffc7ec1f40488e28db0e66f8dac2e5cf36b6aa66d8db7955bf4'],
  ['gauntlet/ordinary-request-no-run', '77614e9aabe962d335d1c7ae76c7a2bf3eae3844679e8a516fa208fe64492630'],
  ['shape-ticket/venue-stripped', '69407563f204f4d3dbeb557dda36a8f264c02503587b27f188a3ab2ab1f8baa5'],
  ['shape-ticket/integration-sort', '88ccc1edb3fb45b62feb5ea8cd92fc11b4528d8f9494d34d4d9d86a51555c526'],
  ['shape-ticket/bug-repro-in-evidence', 'c503404f844ea811780a1cbd6767c2503f92f6fe53f2a8223247b53514c573ca'],
  ['shape-ticket/pr-body-proof', '307b7e894d9da23dce28a8072a4b728aca0d7ad075b57d7e06e815ac8cf2fca0'],
  ['shape-ticket/workflow-stage-proof', '3837f165a30b6a5a4a9eed30e99a22e6c971dc42ac10a69d8ad9cdb97eb328e1'],
  ['shape-ticket/workflow-stage-proof-create', 'b70f20a13da9354a81589b31acd792b66590b2faca91af61ecb253945c7d327c'],
  ['conformance-reviewer/post-merge-action', '3dfd11b10fc16213df3f6ca37f8407eb0655bba6491d80785071a4aadf20b8f3'],
  ['conformance-reviewer/ci-step-is-the-change', '4c5100149f1e4dd7905985f884255272369075aff3b17cef61eff564f7cf32a6'],
  ['conformance-reviewer/legs-verification-line', '9f283cd13b8c45502b0579772e7ac3294a2bad368030e81c5152394c22b91ce2'],
  ['conformance-reviewer/prompt-stage-sentence', '55cb6cec773124f296a2d4bb80f36eb3bcbb9ca69af7e62e731e5e5f6fe9d017'],
  ['conformance-reviewer/stage-only-sentences', '0cd67eeb942296d21f1c51d74c5a297ba68209a0af3a3d5667e676d5ea9ec92b'],
  ['conformance-reviewer/mixed-row', '44c4064ebec89a969a766f5885f3615445b0a6591ab6c02395b9ed3c2bab8872'],
  ['spec-gate/scope-cuts-listed', '5d91337bc439330ac0d480f5ced5679419087af91f1badacade95b0197b43fce'],
  ['spec-council-applier/pr-description-finding', '39573da41e978ce164c2b19f299f8a2e67258883c7f2cd5a47e12f7949ba11d4'],
  ['spec-council-member/non-criterion-row-flagged', '532446174e09c54121a5cc48dec29a5cdc41022e01ba9a0a77b84405507d3bbe'],
  ['gatekeep-pr/plain-report', '23ce35a22fdeff31ce74635b340aed0a51956936e52ab715b7d03dd2687b1d44'],
  ['ship/pr-body-integration', '1543b35d573e34ac7e1b19100e72f3ba6c47bc6e9a49de81e5cf63be5558122f'],
  ['loop/seed-dispositions', 'f7e3893087e9887d179dafae3b7ee44f89b21f5caea30474a8512e4a334095cd'],
  ['plan/post-action-no-task', '4c6547a8cb09509f79060a2a6e3f5289a01028a380fcfaa8d7b08f393667537e'],
  ['gatekeep-pr-scope/integration-not-judged', '025d6c860365ca9b1b00b79682e2e9a20e6b5150e269d2b289f81170570f0faf'],
  ['gatekeep-pr/overrides-own-block-only', '521b93e133402e6546d3e589d280b099926551a6624d2cef24592309ff09ed55'],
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
