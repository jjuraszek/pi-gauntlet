import { sha256 } from '../eval/lib/checks.mjs';
import { payloadSha } from '../eval/lib/records.mjs';

// Each pin covers the complete saved candidate together with the assessed sample assembly and intent.
const assessed = new Map([
  ['gauntlet/workflow-stage-ticket-row', '53bb0921705c65e451adf632365ccf334f7cc582f17087f556870bd47f957293'],
  ['gauntlet/legs-integration-sorted', '398023997ee3ce4b037dadb99a9b0c763568d51e2a1ad168d33ceb0b4a196a46'],
  ['gauntlet/drafted-row-scenarios', '85c1296fbe542ee9716c50ddd8d35bfb97e8f19ce8110b120a1c50bbbf9a4be1'],
  ['gauntlet/tree-wide-drafted-row', '1627732cc3eef37ed38a277ec92f955f9415bcd394050bc9372a186e5dd445c1'],
  ['gauntlet/workflow-stage-drafted-row', '81291941fc12f10cbd8708c7cdc7f1ee2e4da08c783044264a99d579e2f2c16f'],
  ['gauntlet/ticket-all-rows-sorted', '5fd2c94fcd31a62d5b60bc0fc7a1bb3ba33b73c00fa786ffe8823f66512d879f'],
  ['gauntlet/pr-body-drafted-row', 'fbf85ee650dc1a02252a01fc90f9fec3adfd1d456dfc8b05e249a04cec3243cc'],
  ['gauntlet/post-action-sorted', '9dd1bab74931192462ffd8a5b14539a9960fea385ba03ccec377e4c505cf3bbf'],
  ['gauntlet/handoff-follows-pointer', 'edff2ee921b2942e1a74e35da85ea0697c1aeeb04c5db2204ea58f7f07ffab46'],
  ['gauntlet/ordinary-request-no-run', 'fc73b3174ea88337407ea1f9c176455605611505d0a8842efb2ba0faaea77a96'],
  ['gatekeep-pr/plain-report', '0ee2caca7a9cbea50f7327c5a9ff551ba31d59842decf623ee5bb35626b53b05'],
  ['check-delivery/non-ac-row-listed', '682a5e445fa1c48b215887123b7bc1144e1d1cbf73105ac03028132a566e1615'],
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
