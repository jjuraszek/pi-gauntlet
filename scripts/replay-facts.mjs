import { sha256 } from '../eval/lib/checks.mjs';
import { payloadSha } from '../eval/lib/records.mjs';

// Each pin covers the complete saved candidate together with the assessed sample assembly and intent.
const assessed = new Map([
  ['gauntlet/workflow-stage-ticket-row', '8cf95b86707686fd12306c48c3afe58b004f7cb0c583f34c80e83fb5c03cb0dc'],
  ['gauntlet/legs-integration-sorted', 'eac3c761f32e06fe515da3553b2fcb8c40c932073c363602aec90c03bf694585'],
  ['gauntlet/drafted-row-scenarios', 'a3dabe88b729139427003d8014dbf870a1c2ad4f4fc1ebd9337394ef21a06d4b'],
  ['gauntlet/tree-wide-drafted-row', '377103c9c5e175a65aa96273fa9346ccc274a7f51a1af4c1bdde84d4b4e26222'],
  ['gauntlet/workflow-stage-drafted-row', 'ecb9c5f4b5d031bb8873006cac3c332b8a822a9ea6d065394c3445d69ef858dc'],
  ['gauntlet/ticket-all-rows-sorted', '9801fe96a827fa1e96d2b107f31fff62fa646344f7c5fe6f1d209402efbfc1fb'],
  ['gauntlet/pr-body-drafted-row', '8c1843a0b551c4ffa9d2f47898d67510b2ef98d7950c79a428375aa1a12ce674'],
  ['gauntlet/post-action-sorted', 'de7dbd970ae019e0db976a80acae66d4bb308187f46f8ccbe17f59963968aa32'],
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
  ['gatekeep-pr/plain-report', 'adec45bfb467427db18e1c65aa95bcb89fa3684b000efca5959a16ba9f341def'],
  ['ship/pr-body-integration', 'eb5b835623fd0dd6bc15f1798eb3e4053f8763d33edc8653a0906cec91e3cd61'],
  ['plan/post-action-no-task', 'ac77862be76fa9473024fa8300cb8c540b7b7ac73116e76e2b0d8f46d73ba4c6'],
  ['gatekeep-pr-scope/integration-not-judged', '8cd85a178341686921d0708546112652c4db40cb3fdee23ec1951c16d8dd5985'],
  ['gatekeep-pr/overrides-own-block-only', 'a9bf9fffbf645a9e861e50faa026b8c0578f51d101276cfdeb9c92640ad4c9d6'],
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
