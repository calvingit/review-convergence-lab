// Bit order from left to right: tenant, conversation, message, attempt.
const bits = [8,4,2,1]
const binary = n => n.toString(2).padStart(4,'0')
function deliver(key, second) {
  const seen = new Set()
  let count = 0
  for (const event of [[0,0,0,0],bits.map(b=>Number(Boolean(second&b)))]) {
    const id = JSON.stringify(event.filter((_,i)=>key&bits[i]))
    if (!seen.has(id)) count++
    seen.add(id)
  }
  return count
}
// Independent specification: only changes to the first three fields matter.
const cases = Array.from({length:16},(_,i)=>i)
const failures = cases.map(k=>cases.filter(i=>deliver(k,i)!==(i>=2?2:1)))
const visible = (k,s)=>failures[k].filter(i=>bits.includes(i)&&(i&s))
function trial(start,s,policy,limit=6) {
  let k=start, path=[k], regress=0
  while(path.length<=limit) {
    const bad=visible(k,s)
    if(!bad.length) break
    // Propose a complete key from a fixed menu, shortest first.
    const menu=cases.slice().sort((a,b)=>weight(a)-weight(b)||a-b)
    const next=policy===2?k^bad[0]:menu.find(n=>{
      const after=visible(n,s)
      return !after.includes(bad[0]) && (!policy||after.every(i=>bad.includes(i)))
    })
    if(failures[next].some(i=>!failures[k].includes(i))) regress++
    path.push(next)
    k=next
  }
  return {start:binary(start),suite:binary(s),policy,path:path.map(binary),regress,
    verdict:visible(k,s).length?'cap':failures[k].length?'falsePass':'pass',missed:failures[k]}
}
function weight(k){return binary(k).split('1').length-1}
function sweep(limit=6){
  return [0,1,2].flatMap(p=>cases.slice(1).flatMap(s=>cases.map(k=>trial(k,s,p,limit))))
}
function stats(rows){
  const n=v=>rows.filter(r=>r.verdict===v).length
  return [n('pass'),n('falsePass'),n('cap'),rows.reduce((a,r)=>a+r.path.length-1,0),rows.filter(r=>r.regress).length]
}
if(typeof module!=='undefined') module.exports={sweep,stats,trial,failures}
