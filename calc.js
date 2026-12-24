function calculate({models, rates:r}) {
  const sums = [0,0,0,0,0,0,r.setup*r.wage/60+r.delivery]
  let count=0, hours=0
  for(const m of models){
    if(!Number.isSafeInteger(m.qty)||m.qty<1) throw Error('qty')
    count+=m.qty
    hours+=m.qty*m.hours
    const printer=m.printer||r
    const material=[m,...(m.parts||[])].reduce((sum,f)=>sum+(f.grams+(f.purge||0))*f.kg,0)
    const base=[
      material/1000*(1+r.waste/100),
      m.hours*printer.watts*r.energy/1000,
      m.hours*printer.machine,
      m.prep*r.wage/60
    ]
    const risk=base.reduce((a,b)=>a+b,0)*r['print'+m.print]/100
    const finish=m.minutes*r.wage/60*(1+r['post'+m.post]/100)+m.extra
    ;[...base,risk,finish].forEach((v,i)=>sums[i]+=v*m.qty)
  }
  if(!Number.isFinite(r.margin)||r.margin<0||r.margin>=100) throw Error('margin')
  const cents=n=>Math.round((n+Number.EPSILON)*100)
  const baseCost=cents(sums.reduce((a,b)=>a+b,0))
  const reserve=Math.round(baseCost*(r.reserve??0)/100)
  sums.push(reserve/100)
  const cost=baseCost+reserve
  const grossNet=Math.round(cost/(1-r.margin/100))
  const discount=count>=(r.threshold??1)?Math.round(grossNet*(r.discount||0)/100):0
  const net=grossNet-discount
  const tax=Math.round(net*r.vat/100)
  if(!Number.isSafeInteger(net+tax))throw Error('total')
  return {discount:discount/100,sums,count,hours,cost:cost/100,profit:(net-cost)/100,net:net/100,tax:tax/100,total:(net+tax)/100}
}
