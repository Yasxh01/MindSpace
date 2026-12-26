// Deterministic, bounded simulations. No learner-supplied code is evaluated.
const LabModels = (() => {
  function flight({speed,angle,g},fraction) {
    const theta=angle*Math.PI/180
    const vx=speed*Math.cos(theta), uy=speed*Math.sin(theta)
    const duration=2*uy/g, time=duration*fraction
    return {duration,time,x:vx*time,y:Math.max(0,uy*time-g*time*time/2),
      vx,vy:uy-g*time,ay:-g,range:vx*duration,height:uy*uy/(2*g)}
  }

  function factorial(n){
    const frames=[], stack=[]
    const emit=(line,result)=>frames.push({line,result,stack:stack.slice()})
    for(let i=n;i>=0;i--){
      stack.push(i)
      emit(0)
      emit(1)
      if(i)emit(3)
    }
    let result=1
    emit(2,result)
    while(stack.length>1){
      stack.pop()
      result*=stack.at(-1)
      emit(4,result)
    }
    stack.pop()
    emit(5,result)
    return frames
  }

  function sortTrace(values,method){
    const a=values.slice(), frames=[]
    let comparisons=0,swaps=0
    const emit=(line,i,j)=>frames.push({line,i,j,a:a.slice(),comparisons,swaps})
    emit(0)
    for(let k=1;k<a.length;k++){
      let changed=false
      const insertion=method===1
      for(let p=0;p<(insertion?k:a.length-k);p++){
        const i=insertion?k-p-1:p
        comparisons++
        emit(1,i,i+1)
        if(a[i]<=a[i+1]){
          if(insertion)break
          continue
        }
        ;[a[i],a[i+1]]=[a[i+1],a[i]]
        swaps++
        changed=true
        emit(2,i,i+1)
      }
      if(!changed&&!insertion)break
    }
    emit(3)
    return frames
  }

  function binary(n,target){
    let low=1,high=n
    const frames=[]
    while(low<=high){
      const mid=Math.floor((low+high)/2)
      frames.push({low,high,mid})
      if(mid===target)break
      if(mid<target)low=mid+1
      else high=mid-1
    }
    return frames
  }

  const functions=[
    [x=>x*x,x=>2*x,'x²'],
    [x=>Math.sin(x),x=>Math.cos(x),'sin(x)'],
    [x=>x*x*x/3-x,x=>x*x-1,'x³/3 − x']
  ]
  function slope({curve,x,h}){
    const [f,df]=functions[curve]
    return {f,y:f(x),tangent:df(x),secant:(f(x+h)-f(x))/h}
  }
  function transform({x,y,angle,scale}){
    const a=angle*Math.PI/180
    const c=scale*Math.cos(a),s=scale*Math.sin(a)
    return {u:c*x-s*y,v:s*x+c*y,c,s}
  }
  function random(seed){
    let state=seed>>>0
    return ()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
  }
  // Sample uniformly from a population of 100. Twelve members are in both A and B.
  function probability({group,seed},n){
    const rng=random(seed)
    let both=0,eligible=0
    const points=[]
    for(let i=1;i<=n;i++){
      const draw=Math.floor(100*rng())
      if(draw<group)eligible++
      if(draw<12)both++
      if(eligible)points.push([i,both/eligible])
    }
    return {both,eligible,points,expected:12/group}
  }
  function descent({rate,start},steps){
    const trace=[start]
    for(let i=0;i<steps;i++){
      const x=trace.at(-1)
      trace.push(x-rate*2*x)
      if(Math.abs(trace.at(-1))>1000)break
    }
    return trace
  }
  function classifier({slope,offset,noise}){
    const rng=random(42)
    return Array.from({length:72},()=>{
      const x=rng()*2-1,y=rng()*2-1
      const label=y>0.5*x+(rng()-.5)*noise
      return {x,y,label,correct:label===(y>slope*x+offset)}
    })
  }
  // Fit equal-width local means to fixed, noisy samples. Test labels use independent noise.
  function fit({bins,noise,seed}){
    const rng=random(seed)
    const sample=n=>Array.from({length:n},(_,i)=>{
      const x=(i+.5)/n
      return [x,Math.sin(2*Math.PI*x)+(rng()-.5)*noise*2]
    })
    const train=sample(24),test=sample(120)
    const bucket=x=>Math.min(bins-1,Math.floor(x*bins))
    const means=Array.from({length:bins},(_,j)=>{
      const members=train.filter(([x])=>bucket(x)===j)
      return members.reduce((s,[,y])=>s+y,0)/members.length
    })
    const error=data=>data.reduce((s,[x,y])=>s+(means[bucket(x)]-y)**2,0)/data.length
    return {train,test,means,trainError:error(train),testError:error(test)}
  }
  return {flight,factorial,sortTrace,binary,functions,slope,transform,probability,descent,classifier,fit}
})()
if(typeof module!=='undefined')module.exports=LabModels
