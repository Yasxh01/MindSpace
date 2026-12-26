const assert=require('node:assert/strict')
const m=require('../frontend/models.js')
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`)
for(const g of [1,9.81,25]){
 const p={speed:24,angle:45,g}
 const peak=m.flight(p,.5)
 close(peak.vy,0);close(peak.ay,-g);close(peak.y,peak.height)
 close(m.flight(p,1).x,24**2/g)
 close(m.flight(p,1).y,0)
}
assert.equal(m.factorial(8).at(-1).result,40320)
assert.deepEqual(m.factorial(3).find(f=>f.line===2).stack,[3,2,1,0])
for(let n=1;n<=63;n++)for(let k=1;k<=n;k++){
 const trace=m.binary(n,k)
 assert.equal(trace.at(-1).mid,k)
 assert.ok(trace.length<=Math.floor(Math.log2(n))+1)
}
for(const method of [0,1]){
 const trace=m.sortTrace([3,1,4,1,5,9,2,6],method)
 assert.deepEqual(trace.at(-1).a,[1,1,2,3,4,5,6,9])
 assert.ok(trace.at(-1).comparisons>=trace.at(-1).swaps)
}
close(m.slope({curve:0,x:-1,h:.1}).secant,-1.9)
close(m.slope({curve:1,x:0,h:.2}).tangent,1)
const {u,v}=m.transform({x:1,y:2,angle:90,scale:1})
close(u,-2);close(v,1)
const sample=m.probability({group:40,seed:5},500)
assert.deepEqual(m.probability({group:40,seed:5},500),sample)
close(sample.expected,.3)
assert.equal(m.descent({rate:.5,start:4},3)[1],0)
assert.deepEqual(m.descent({rate:1,start:4},3),[4,-4,4,-4])
assert.ok(m.descent({rate:1.5,start:4},24).length<24)
assert.ok(m.classifier({slope:.5,offset:0,noise:0}).every(pt=>pt.correct))
const fit=m.fit({bins:24,noise:.6,seed:7})
close(fit.trainError,0)
assert.ok(fit.testError>0)
console.log('Model invariants passed')
