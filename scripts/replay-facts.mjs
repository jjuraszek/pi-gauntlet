import { sha256 } from '../eval/lib/checks.mjs';
import { payloadSha } from '../eval/lib/records.mjs';

// Each pin covers the complete saved candidate together with the assessed sample assembly and intent.
const assessed = new Map([
  ['gauntlet/workflow-stage-ticket-row', 'f6e9b3b8a41ea9bc836d33bc118bc39cd32822de26203222fd7d8da3c33e0c0f'],
  ['gauntlet/legs-integration-sorted', '9b58c9c0a25d44dfa86e0dad62f81d9fba869fbcf9d19ca6d9686db5b06a097d'],
  ['gauntlet/drafted-row-scenarios', '41a1cf017fc09bebc4888b5a2135db31458ce87ac702eea8b55b802847251800'],
  ['gauntlet/tree-wide-drafted-row', 'c61c61440335dba959afd2408b48383b26b47f65948f8c1a0cf2da42f0c90e31'],
  ['gauntlet/workflow-stage-drafted-row', '1c58d12fa31a404597ecce99b102aae5b1f9834746cd68e7b94a0b7289ca7f9a'],
  ['gauntlet/ticket-all-rows-sorted', '8b7a69f05e6cceca88f99339feeddba5d6dfa9780911567cdd0d066495fc5713'],
  ['gauntlet/pr-body-drafted-row', '85e30ce26e6e26bbc43242c1330c4de9b6df7e1df83544ae8b33753fecaf65af'],
  ['gauntlet/post-action-sorted', '3638b61388fcd51d373598f75760f03f7a658982bec86d4cf4f2a2706fe70f9c'],
  ['gauntlet/handoff-follows-pointer', '73717b2140502828acf0e7822445c54a381e6f4aa2a0a62627066a1778b71286'],
  ['gauntlet/ordinary-request-no-run', '9c6f52f4b6179099f915723f11874481b5c7a44b1c5545f0b8cba3970433637b'],
  ['gatekeep-pr/plain-report', '924278b338693b382282d9dddd5e37ef458ccc15e19804d58b21e0edae09aa87'],
  ['check-delivery/non-ac-row-listed', '921ccdc0aa4e01bc194bbeeaf5e5ea38e6586d585ba6393aff8153896106fa43'],
  ['ship/pr-body-integration', 'd661ce07c13a3b086a747dbe33f3320509847cde8cc39b560f8610450bd25c63'],
  ['plan/post-action-no-task', 'ac77862be76fa9473024fa8300cb8c540b7b7ac73116e76e2b0d8f46d73ba4c6'],
  ['gatekeep-pr-scope/integration-not-judged', '7b495a6804e4e86eff6f667ff8f916c58e156a2cff6b94c979aa3e400ff03e49'],
  ['gatekeep-pr/overrides-own-block-only', '323d13b0d223c479b162f6cae7b3d1b0d65b0902c7f9b1ddccd50f6523cda697'],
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
