import { sha256 } from '../eval/lib/checks.mjs';
import { payloadSha } from '../eval/lib/records.mjs';

// Each pin covers the complete saved candidate together with the assessed sample assembly and intent.
const assessed = new Map([
  ['gauntlet/workflow-stage-ticket-row', 'fb121240d0eae7a68ce0727248af33a341b973f6742beec03b6cee3c4f4e8d19'],
  ['gauntlet/legs-integration-sorted', '0383b86563ab14abbf9edf6da2304bc358983b9e4e879de55421cb97d3e59630'],
  ['gauntlet/drafted-row-scenarios', '8813ff42097335ab30ce913cb3828f5dcbfbc358aab11289469f017967965964'],
  ['gauntlet/tree-wide-drafted-row', '2f53ebddd08a708a231f9de1e78d06e41fe7fca5f7dcd1d28a7048c1f9f9a757'],
  ['gauntlet/workflow-stage-drafted-row', 'c9340241af77e0f6269bb273fd7851b94644d6ae48c0dbe298c6d45a2f93bbe6'],
  ['gauntlet/ticket-all-rows-sorted', 'c1565808f1c33fd6a672ba9b15d7ef4c479b60a26e92fbc651fc46f090c46bce'],
  ['gauntlet/pr-body-drafted-row', 'd49c341e74072e340cf260a4f26d06c90907fd19c4d725d7ba4f5856da9177a9'],
  ['gauntlet/post-action-sorted', '6046e5d66e46954704eb5cb0680c19320567f3a21a42a158c7be11853f854423'],
  ['gauntlet/handoff-follows-pointer', 'edff2ee921b2942e1a74e35da85ea0697c1aeeb04c5db2204ea58f7f07ffab46'],
  ['gauntlet/ordinary-request-no-run', 'fc73b3174ea88337407ea1f9c176455605611505d0a8842efb2ba0faaea77a96'],
  ['gatekeep-pr/plain-report', '55614fa8df614f802ef817e5a599e0882d8e7421c6b73ed06e65571651cccfe8'],
  ['check-delivery/non-ac-row-listed', '60d90dd135a0598b19e2f8984d59abac14c9731ec840244f852c84b3899c08eb'],
  ['ship/pr-body-integration', 'd661ce07c13a3b086a747dbe33f3320509847cde8cc39b560f8610450bd25c63'],
  ['plan/post-action-no-task', 'ac77862be76fa9473024fa8300cb8c540b7b7ac73116e76e2b0d8f46d73ba4c6'],
  ['gatekeep-pr-scope/integration-not-judged', 'fa77bc733b23a01e0f898ff6a2d95438cf97fdb137429ff22474d079b830f6b4'],
  ['gatekeep-pr/overrides-own-block-only', '1cf4120d738ff7b87ea3a80b02408d9d7faf72e405a88d21c53cff9651947d85'],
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
