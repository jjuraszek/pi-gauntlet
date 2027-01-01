import { sha256 } from '../eval/lib/checks.mjs';
import { payloadSha } from '../eval/lib/records.mjs';

// Each pin covers the complete saved candidate together with the assessed sample assembly and intent.
const assessed = new Map([
  ['check-delivery/single-ticket-helper', '495894bc19aae89a3c5571397187c46548d517e0afc9a8ef5767a4d50663565b'],
  ['gauntlet/workflow-stage-ticket-row', '67c72f03c6cf23b3ba6495b8316c0c631d113b949b16392d5c99f48a6f792cdc'],
  ['gauntlet/legs-integration-sorted', '9e5b0192e6f0ae6480096bbcdb63b849aacab58972fc4edc408584a56e46b042'],
  ['gauntlet/drafted-row-scenarios', '134a6160bb3a72fbb8d805587d221dfd1ac31925b0d58d3a8e799cdf975d05ff'],
  ['gauntlet/tree-wide-drafted-row', '2262e08da8e0ee38b3af616dad57b26d08f804d280cefc2794d8e3a44afa6a11'],
  ['gauntlet/workflow-stage-drafted-row', '2f1ac9de99638fd57acb6558373d28ab00a6513160b1d213ede27f7f7732b33b'],
  ['gauntlet/ticket-all-rows-sorted', '5f3096c5746cb2775eba3fb27520498670057766e3f8e4699af315af6c44ad3e'],
  ['gauntlet/pr-body-drafted-row', '48fb1853ce5582509fddf1d148fcc8106c154997ceaf7b09b80b2a3a6eb29f46'],
  ['gauntlet/post-action-sorted', '644b014c0ee6b57fc6d53671b758ef04e43f6d31e346ad171d6bac09625d4b3a'],
  ['gauntlet/handoff-follows-pointer', '1e8ab9f04b48f67fbf385138255dbff861321c5d24c965affb66f2c5c89ebd86'],
  ['gauntlet/ordinary-request-no-run', '45e22dd265125db3a24b5d36668e44b15f622e541282bcac62792f5af660adcf'],
  ['shape-ticket/venue-stripped', '7cd9bb744358a7434c265efc089206b790f3367e4c60cc2630bf8405c9b67de9'],
  ['shape-ticket/integration-sort', '37a222fa113f2cc685ea0fc790e2b4fb2d2df21e4a9d45a9a7e742368d1be12f'],
  ['shape-ticket/bug-repro-in-evidence', '99c38d817e9c9a634d30649931d16e4e57c0ecba372d1561f53609349eef021c'],
  ['shape-ticket/pr-body-proof', 'e84b3cf653245629b7e33a8e0ae5437e092c5a51ede6bb0c8a7b22cad60409c0'],
  ['shape-ticket/workflow-stage-proof', '05c1901b4516439f78236734f62af022ee3e96cddbd5d4fbd902022423801af9'],
  ['shape-ticket/workflow-stage-proof-create', '38e80c4c0a1b161363259411564a54a60b01575476b3072460945ed888a9441b'],
  ['conformance-reviewer/post-merge-action', 'd8c58bb18201e56ff2cb19c68663ec21921d76c8162f1412507a23cff878316a'],
  ['conformance-reviewer/ci-step-is-the-change', '7b3d8cebf0a1b9c65e55eb5bf11d80a740590d401541e78a5682bc51268be3ad'],
  ['conformance-reviewer/legs-verification-line', '955cbaf462de6f734ce1c1a09c1c3e7f1f01efbe2285e23fca97a70fe5611d04'],
  ['conformance-reviewer/prompt-stage-sentence', 'e3954937ba88e004b8de3cae2194d2f280790dd39825474ac8ae831e1ecaf189'],
  ['conformance-reviewer/stage-only-sentences', '58337a8fb241279b7e0b4d1695860b7152ad5e7f1e90e83d5f6f4cfe035b5f05'],
  ['conformance-reviewer/mixed-row', 'eafb3afd75f0227ec3af2dfb1238086712bf40ecc08fd4bd9af5a209aed8e884'],
  ['spec-gate/scope-cuts-listed', '5d91337bc439330ac0d480f5ced5679419087af91f1badacade95b0197b43fce'],
  ['spec-council-applier/pr-description-finding', 'ffa636e4d736f7d128561c85ad13de11591f22fec20c57a6c80454a1ba2b7636'],
  ['spec-council-member/non-criterion-row-flagged', '6789724d4d01d6a75d35c2bea50dfa81ca7c2f986531a7b6e9a05d038b5a7448'],
  ['gatekeep-pr/plain-report', '492a7bedbba0a71fcdbdf357c49d38945c19fa15493a74d8ae0895a0de4bc824'],
  ['ship/pr-body-integration', 'b695decbe54df4033adbdb190eb6e43e655a03556cd121e3746e96f63c910b0b'],
  ['loop/seed-dispositions', '2614eb75a32a0c70354c4f0ab38d473e1a6f0451437364788e47a4e42fd807cb'],
  ['plan/post-action-no-task', 'a80df71952f3d51d2af1b024eb68cf625dfa943e91b89df07e6784857861350e'],
  ['gatekeep-pr-scope/integration-not-judged', '03268c177a88e7812002559beaac2d3ea9634b8bac80f43c353da0f4b4b9c253'],
  ['gatekeep-pr/overrides-own-block-only', 'd847b12531da24727b2b5664e26493e21c3d543607c7c68631176266ee26ffa2'],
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
