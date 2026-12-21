import { sha256 } from '../eval/lib/checks.mjs';
import { payloadSha } from '../eval/lib/records.mjs';

// Each pin covers the complete saved candidate together with the assessed sample assembly and intent.
const assessed = new Map([
  ['check-delivery/single-ticket-helper', '6538c760b4e47fe6e84d3bd7c6790ce3dacb7231f52b9531d4b1aa1bfde7fb78'],
  ['gauntlet/workflow-stage-ticket-row', '092822b5aefb9ee2b8457b1fc81c8f2a1f3362e1c72455443dd019ce9fa367d3'],
  ['gauntlet/legs-integration-sorted', '46131432aa746396d96502693b17b6c58712b87e0cbd96dc0a653fe4cb9eff72'],
  ['gauntlet/drafted-row-scenarios', '3715e724dda459fc78e339e24ad13a5147dae86467a77b00d78af70656e7a8b8'],
  ['gauntlet/tree-wide-drafted-row', 'dffba4c7200c3efc62da1a7abb1365fe16dc70abc5612c2df973188b873a3fa3'],
  ['gauntlet/workflow-stage-drafted-row', '374fb550d796ba948cebe8cb2d7b15cd51f220c7317f8e8da3de65d1aaa6c783'],
  ['gauntlet/ticket-all-rows-sorted', '1d3d1bdcf298b676c7aa5ab40afc3e3516e5c7de06412182927945e9a032f5fd'],
  ['gauntlet/pr-body-drafted-row', '430d4ff589c2134910a8e1cae0bb60045a5dd79c646161876d954592921d4f49'],
  ['gauntlet/post-action-sorted', 'd903932f209a1672e2b8338b50543d3b020e5ca5a48f282a17d8f18c11826eb3'],
  ['gauntlet/handoff-follows-pointer', '058570c828b9b14f9418dd5f7c3cebaa0f51d3d270d223906aee1073642ea2fd'],
  ['gauntlet/ordinary-request-no-run', '03f377078eb38f86de9045db39fbdeb0f1bff155396ecac34f239a1a6626ec41'],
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
  ['spec-council-applier/pr-description-finding', 'ffa636e4d736f7d128561c85ad13de11591f22fec20c57a6c80454a1ba2b7636'],
  ['spec-council-member/non-criterion-row-flagged', '6789724d4d01d6a75d35c2bea50dfa81ca7c2f986531a7b6e9a05d038b5a7448'],
  ['gatekeep-pr/plain-report', '586da9e75da45622f2c149eed76a5ef337c57b9074325fcfeaafc922dfeddf50'],
  ['ship/pr-body-integration', 'b695decbe54df4033adbdb190eb6e43e655a03556cd121e3746e96f63c910b0b'],
  ['loop/seed-dispositions', 'f563e91274f24ac3cabc37cae73f5553dae0dbeee24d9018ec0feebc9a6642d2'],
  ['plan/post-action-no-task', '4c6547a8cb09509f79060a2a6e3f5289a01028a380fcfaa8d7b08f393667537e'],
  ['gatekeep-pr-scope/integration-not-judged', 'b88a257cdad6ad91259b04f601018a9a6e8dedee5b85abb072129b0007741a6d'],
  ['gatekeep-pr/overrides-own-block-only', 'ce1dac939eca9b51693a3a886f9866538bc43690bf5074861848045ebf3ffb75'],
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
