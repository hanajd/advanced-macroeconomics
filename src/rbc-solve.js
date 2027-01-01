// Romer ch. 5, baseline of section 5.7. Log deviations in, log deviations out.
// Coefficients are evaluated at full precision. Rounding is for display only.
const rbcMath=(()=>{
 function solve(rhoA=.95,rhoG=.95){
  const alpha=1/3,delta=.025,r=.015,g=.005,n=.0025,ell=1/3,sG=.2
  const gamma=Math.exp(n+g),yk=(r+delta)/alpha,sI=(gamma-1+delta)/yk,sC=1-sG-sI
  const d=alpha+ell/(1-ell),theta=(1-alpha)*(r+delta)/(1+r),h=d+theta
  const l1=(1+r)/gamma,l2=(1-alpha)*yk/gamma,l3=-sG*yk/gamma,lC=-sC*yk/gamma
  const pK=l1+alpha*lC,pA=l2+(1-alpha)*lC,pG=l3,q=l2-d*lC
  const F=h*q,H=h*pK-d-(alpha+theta)*q,J=alpha-(alpha+theta)*pK
  const disc=H*H-4*F*J
  if(!(disc>0))throw Error('No distinct real roots')
  const roots=[-1,1].map(sign=>{
   const x=(-H+sign*Math.sqrt(disc))/(2*F)
   return {x,c:alpha-d*x,k:pK+q*x}
  })
  const stable=roots.filter(o=>Math.abs(o.k)<1)
  if(stable.length!==1)throw Error('Stable branch is not unique')
  const {x:xK,k:bKK,c:aCK}=stable[0],mK=alpha+theta-h*xK
  const numA=1-alpha-mK*pA-rhoA*(1-alpha-theta),denA=d+mK*q-rhoA*h
  const numG=-mK*pG,denG=d+mK*q-rhoG*h
  const xA=numA/denA,xG=numG/denG
  const aCA=1-alpha-d*xA,aCG=-d*xG,bKA=pA+q*xA,bKG=pG+q*xG
  const mA=1-alpha-theta-h*xA,mG=-h*xG
  const C=[aCK,aCA,aCG],L=[xK,xA,xG],B=[bKK,bKA,bKG]
  const Y=[alpha+(1-alpha)*xK,(1-alpha)*(1+xA),(1-alpha)*xG]
  const residuals=C.map((v,i)=>v+d*L[i]-[alpha,1-alpha,0][i])
   .concat(C.map((v,i)=>v-mK*B[i]-[0,rhoA*mA,rhoG*mG][i]))
   .concat(B.map((v,i)=>v-[l1,l2,l3][i]-l2*L[i]-lC*C[i]))
  return {alpha,delta,r,g,n,ell,sG,gamma,yk,sI,sC,d,theta,h,l1,l2,l3,lC,pK,pA,pG,q,F,H,J,disc,roots,mK,mA,mG,numA,denA,numG,denG,rhoA,rhoG,C,L,B,Y,residuals}
 }
 function path(u,A,G,N=40){
  const out=[]
  let K=0
  for(let t=0;t<=N;t++){
   const row=v=>v[0]*K+v[1]*A+v[2]*G
   const C=row(u.C),L=row(u.L),Y=u.alpha*K+(1-u.alpha)*(A+L),W=Y-L
   const I=(Y-u.sC*C-u.sG*G)/u.sI,R=(u.r+u.delta)*(Y-K),next=row(u.B)
   out.push({t,K,A,G,C,L,Y,W,I,R,next})
   K=next;A*=u.rhoA;G*=u.rhoG
  }
  return out
 }
 // Partial derivative in 5.15(a). All inputs except K stay on their paths.
 function partial(u,k){
  const delta=(1-u.delta)*Math.expm1(k)+u.yk*Math.expm1(u.alpha*k)
  const exact=Math.log1p(delta/u.gamma),approx=u.l1*k
  return {exact,approx,gap:exact-approx}
 }
 return Object.freeze({solve,path,partial})
})()

