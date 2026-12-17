import React,{memo} from 'react'

export const Scene=memo(function Scene({theme,animate}){
  const snow=theme==='winter'
  const autumn=theme==='autumn'
  return <div className="scene" aria-hidden="true">
    {theme!=='paper' && theme!=='black'&&<picture>
      {autumn&&<source media="(max-aspect-ratio:1/1)" srcSet="/art/portrait.webp"/>}
      <img alt="" fetchPriority="high" src={'/art/'+theme+'.webp'}/>
    </picture>}
    {animate&&<div className="effects">
      {autumn&&[14,71,85,25,7,90,63,78,30,98,21,80].map((x,i)=>
        <div key={x} className="leaf" style={{left:x+'%',animationDuration:(15+i%6*3)+'s',animationDelay:(-7*i)+'s',width:(16+i%5*6)+'px'}}>
          <svg viewBox="0 0 52 50" fill={i%2?'#E3861B':'#F7B327'}>
            <path d="M27 32Q18 25 1 24L2 16 9 9 16 21 12 7 20 3 25 2 27 21 30 1 41 5 39 12 44 7 51 18Q37 20 28 32L32 48 30 48Z"/>
            <path fill="none" stroke="#fff3b5" strokeWidth=".7" d="m5 17 20 12-7-20m15-2-5 22 16-16"/>
          </svg>
        </div>)}
      {Array.from({length:snow?68:44},(_,i)=><i key={i} className={snow?'snow':'spark'}
        style={{left:(i*37.7%100)+'%',top:snow?'-2%':(i*13.7%100)+'%',animationDuration:((snow?14:3)+i%7)+'s',animationDelay:(-3.25*i)+'s'}}/>)}
      {(autumn||theme==='coast')&&<svg className="flock" viewBox="0 0 150 50">{[[20,21],[75,8],[114,32]].map(([x,y])=>
        <g key={x} transform={'translate('+x+' '+y+')'}><path d="M0 5Q-5-4-16 1Q-7 0 0 11Q6 1 16 0Q7-2 0 5" /></g>)}</svg>}
    </div>}
  </div>
})

export function Ornament(){
  return <svg className="ornament" viewBox="0 0 100 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.45">
    <path d="M0 15h52c9 0 10-10 3-10-5 0-5 6-1 6h22c8 0 9 9 2 9h-40M24 10h19M56 16h10m-4-9h7c2-6 10-6 12 0"/>
    <path fill="currentColor" stroke="none" d="M85 12q6-1 8-7 1 6 7 7-6 1-7 7-2-6-8-7"/>
  </svg>
}
