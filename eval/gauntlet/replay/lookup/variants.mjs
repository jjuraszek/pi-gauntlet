const names = 'Keep broad names; pass no ordinary word.';
const entries = 'Write one entry per spec read that the change builds on, replaces or amends, and none for any other spec read.';
export const N = {
  N1: names,
  N2: `${names} Also pass a short feature phrase exactly as the request writes it only when you find that phrase verbatim as a name in the touched code.`,
  N3: `${names} Run the first lookup of each corpus with --pass 1. Read both outputs completely. Find additional code names in their passages. Run each corpus again with its original selectors, --pass 2 and one --added-phrase '<name>' per additional name. Judge the union of both passes and report only headings still unread.`,
};
export const E = {E1: entries, E2: `${entries} Also enter, as builds on, a spec whose read passage states a decision the change must respect.`};
export const grid = Object.keys(N).flatMap(name=>['passage','block'].flatMap(unit=>['rank','rarity'].map(order=>({name,unit,order}))));
export function variant(template,name,entry){
  for(const [a,b] of [[names,N[name]],[entries,E[entry]]]) {
    if(!template.includes(a)||!b)throw Error('Missing starting instruction or variant: '+a);
    template=template.replace(a,b);
  }
  return template;
}
export const judge = `Does this request actually build on, replace or amend the decision the item states? The shipped spec gives context, not an exhaustive list of relevant decisions. Relevant: the request adds a retry to an exporter, and the item says "amends - the exporter gives up after the first timeout". Not relevant: the same request, and an item that says "builds on - export file names carry the tenant id", a decision the change neither uses nor alters. Answer yes or no only.`;
