const assert=require('node:assert/strict')
const {sweep,stats,failures}=require('./lab')
assert.deepEqual(failures.flatMap((f,i)=>f.length?[]:[i]),[14])
for(const limit of [3,6,12]){
  const all=sweep(limit)
  assert.equal(all.length,720)
  for(const policy of [0,1,2]){
    const rows=all.filter(r=>r.policy===policy)
    const summary=stats(rows)
    console.log({limit,policy,summary})
    for(const r of rows){
      const distances=r.path.map(k=>((parseInt(k,2)^14)&parseInt(r.suite,2)).toString(2).replaceAll('0','').length)
      if(policy) assert.ok(distances.slice(1).every((n,i)=>n<distances[i]))
      assert.equal(r.verdict,distances.at(-1)?'cap':r.path.at(-1)==='1110'?'pass':'falsePass')
    }
    if(limit===6){
      assert.deepEqual(summary,[[15,118,107,734,169],[44,196,0,256,133],[80,160,0,256,56]][policy])
      assert.equal(rows.filter(r=>new Set(r.path).size<r.path.length).length,policy?0:107)
      assert.equal(rows.filter(r=>r.verdict==='falsePass'&&r.path.length===1).length,50)
    }
  }
}
if(process.argv.includes('--json')) require('node:fs').writeFileSync('runs.json',JSON.stringify(sweep(),null,2))
