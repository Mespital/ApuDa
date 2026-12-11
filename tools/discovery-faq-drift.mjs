// Classify exact HTML differences without inferring clinical equivalence or approval.
const blockPattern=/<li><details id="q(\d+)">[\s\S]*?<\/details><\/li>/g;
const parse=html=>{
  const blocks=new Map();
  let duplicate=false;
  for(const m of html.matchAll(blockPattern)){
    if(blocks.has(m[1]))duplicate=true;
    blocks.set(m[1],m[0]);
  }
  return {blocks,duplicate,shell:html.replace(blockPattern,(_,id)=>'<!-- FAQ q'+id+' -->')};
};
const fields=block=>{
  const q=block.match(/<summary><h3>([\s\S]*?)<\/h3><\/summary>/)?.[0];
  const a=block.match(/<div class="answer">(?:<p class="rv[^"]*">[\s\S]*?<\/p>)?<p>([\s\S]*?)<\/p>/)?.[1];
  const review=block.match(/<p class="rv[^"]*">[\s\S]*?<\/p>/)?.[0]??'';
  const sources=block.match(/<div class="sources">[\s\S]*?<\/div>/)?.[0]??'';
  const notice=block.match(/<small>[\s\S]*?<\/small>/)?.[0]??'';
  if(q===undefined||a===undefined)return null;
  // Exact markup comparisons: a difference is a review candidate, not necessarily a medical error.
  return {question:q,answer:a,review,sources,notice};
};
export function classifyFaqDrift(generated,existing){
  const g=parse(generated),e=parse(existing),changes=[],categories=new Set();
  if(g.duplicate||e.duplicate||!g.blocks.size||!e.blocks.size)categories.add('UNPARSED_STRUCTURE');
  for(const id of new Set([...g.blocks.keys(),...e.blocks.keys()])){
    const before=e.blocks.get(id),after=g.blocks.get(id);
    if(before===after)continue;
    const changed=[];
    if(before===undefined||after===undefined)changed.push('QUESTION_SET');
    else {
      const a=fields(before),b=fields(after);
      if(!a||!b)changed.push('UNPARSED_BLOCK');
      else{
        for(const k of Object.keys(a))if(a[k]!==b[k])changed.push(k.toUpperCase());
        if(!changed.length)changed.push('OTHER_QUESTION_MARKUP');
      }
    }
    changed.forEach(k=>categories.add(k));
    changes.push({id:Number(id),categories:changed});
  }
  if(g.shell!==e.shell)categories.add('PAGE_SHELL');
  if(generated!==existing&&!categories.size)categories.add('UNCLASSIFIED');
  return {categories:[...categories].sort(),changedQuestionCount:changes.length,changes};
}
export function summarizeFaqDrift(rows){
  const pageCategories={},uniqueQuestions=new Map(),byCancer={};
  let mainPages=0,topicPages=0;
  for(const row of rows){
    const parts=row.file.split('/'),slug=parts[2];
    if(parts.length===4)mainPages++;else topicPages++;
    byCancer[slug]=(byCancer[slug]||0)+1;
    for(const k of row.categories)pageCategories[k]=(pageCategories[k]||0)+1;
    for(const q of row.changes){
      const key=slug+':'+q.id;
      if(!uniqueQuestions.has(key))uniqueQuestions.set(key,new Set());
      q.categories.forEach(k=>uniqueQuestions.get(key).add(k));
    }
  }
  const questionCategories={};
  for(const cats of uniqueQuestions.values())for(const c of cats)questionCategories[c]=(questionCategories[c]||0)+1;
  return {pages:rows.length,mainPages,topicPages,byCancer,pageCategories,uniqueChangedQuestions:uniqueQuestions.size,questionCategories,
    scope:'Exact generated-vs-checked-in markup differences; categories overlap; not clinical review or proof of deployment. Full regeneration remains on hold.'};
}
