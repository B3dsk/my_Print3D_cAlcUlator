const $=id=>document.getElementById(id)
const model=()=>({name:'',qty:1,grams:120,kg:22,hours:4,prep:5,minutes:15,extra:0,print:1,post:1})
let data={models:[{...model(),source:'estimate'}],rates:{wage:18,machine:1.5,watts:140,energy:.22,waste:5,setup:30,delivery:0,margin:25,vat:0,
 print0:0,print1:10,print2:25,print3:50,post0:0,post1:20,post2:50,post3:100}}
try{data=JSON.parse(localStorage.b3d_v2||localStorage.b3d_v1)||data}catch{}
delete data.en
data.rates.reserve??=0
const useEnglish=()=>!/^sk(-|$)/i.test(window.b3dLanguage || navigator.language)
let english=useEnglish()
window.addEventListener('languagechange',()=>{
 if(english!==useEnglish() && form.checkValidity()){english=useEnglish();render()}
})
const t=s=>s.split('|')[+english]||s.split('|')[0]
const labels={
 name:'Názov modelu|Model name',qty:'Počet kusov|Quantity',grams:'Materiál s podporami (g)|Material incl. supports (g)',kg:'Cena materiálu (€/kg)|Material (€/kg)',hours:'Čas tlače (h)|Print time (h)',prep:'Obsluha (min)|Handling (min)',minutes:'Dokončovanie (min)|Finishing (min)',extra:'Doplnky a obal (€)|Parts and packaging (€)',print:'Náročnosť tlače|Print difficulty',post:'Náročnosť dokončovania|Finishing difficulty',
 wage:'Práca (€/h)|Labor (€/h)',machine:'Stroj bez energie (€/h)|Machine excl. power (€/h)',watts:'Priemerný príkon (W)|Average power (W)',energy:'Elektrina (€/kWh)|Electricity (€/kWh)',waste:'Odpad navyše (%)|Extra waste (%)',setup:'Príprava zákazky (min)|Order setup (min)',delivery:'Doprava spolu (€)|Total shipping (€)',reserve:'Rezerva zákazky (%)|Order reserve (%)',margin:'Cieľová marža (%)|Target margin (%)',vat:'DPH (%)|VAT (%)'}
const levels=['Nízka|Low','Stredná|Medium','Náročná|Hard','Extra hard']
const groups=['Materiál|Material','Elektrina|Electricity','Stroj|Machine','Obsluha|Handling','Rezerva na tlač|Print reserve','Dokončovanie a doplnky|Finishing and parts','Príprava a doprava|Setup and shipping','Rezerva zákazky|Order reserve']
const colors=['#168878','#e9bc45','#6576d5','#e98761','#ab73bd','#94bc42','#7197a0','#cd8952']
function fields(obj,keys){
 return '<div class="grid">'+keys.map(k=>{
 const v=obj[k]??0
 let control='<input name="'+k+'" type="number" inputmode="decimal" min="'+(k==='qty'?1:0)+'" max="'+(k==='margin'?99.99:1000000)+'" step="'+(k==='qty'?1:'any')+'" required value="'+Number(v)+'">'
 if(k==='name')control='<input name="name" maxlength="80" placeholder="PLA · 01">'
 if(['print','post'].includes(k))control='<select name="'+k+'">'+levels.map((l,i)=>'<option value="'+i+'" '+(v===i?'selected':'')+'>'+t(l)+' (+'+data.rates[k+i]+'%)</option>').join('')+'</select>'
 return '<label>'+t(labels[k]||levels[k.slice(-1)]+'')+control+'</label>'
 }).join('')+'</div>'
}
const form=$('editor')
form.onsubmit=e=>e.preventDefault()
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const clone=x=>JSON.parse(JSON.stringify(x))
const money=n=>new Intl.NumberFormat(english?'en-IE':'sk-SK',{style:'currency',currency:'EUR'}).format(n)
const pages=['Kalkulácia|Estimate','Materiály|Materials','Tlačiarne|Printers','Zákazky|Orders','Nastavenia|Settings']
const paths=['M5 2h14v20H5z M8 6h8 M9 11h1m4 0h1m-6 4h1m4 0h1m-6 4h1m4 0h1','M3 7l9-5 9 5-9 5z M3 12l9 5 9-5 M3 17l9 5 9-5','M6 9V3h12v6 M6 18H2V9h20v9h-4 M6 14h12v8H6z','M2 5h8l2 3h10v12H2z','M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z']
let page=0, timer, persisted=false
const button=(id,label)=>`<button type="button" id="${id}">${t(label)}</button>`
const fold=(label,content)=>`<details><summary>${t(label)}</summary>${content}</details>`
function notice(msg){
 clearTimeout(timer)
 $('notice').textContent=t(msg)
 timer=setTimeout(()=>$('notice').textContent='',3500)
}
function init(){
 for(const key of ['printers','jobs','stars','custom'])data[key]??=[]
 data.prices??={}
 data.packs??={}
 for(const row of data.custom)stock.set(row[0],row)
 for(const m of data.models){
  m.parts??=[]
  m.purge??=0
  m.fid??='PLA'
 }
 data.rates.discount??=0
 data.rates.threshold??=2
}
Object.assign(labels,{discount:'Zľava (%)|Discount (%)',threshold:'Od počtu kusov|Minimum units',purge:'Preplach (g)|Purge (g)',hours:'Hodiny|Hours',mins:'Minúty|Minutes',print:'Náročnosť tlače|Print difficulty',post:'Postproces|Finishing',grams:'Spotreba (g)|Weight (g)',purchase:'Obstarávacia cena (€)|Purchase price (€)',life:'Životnosť (h)|Lifetime (h)',service:'Údržba (€/h)|Maintenance (€/h)'})
function makeModel(){
 return {...model(),parts:[],purge:0,fid:'PLA',kg:data.prices.PLA??22,source:data.prices.PLA==null?'estimate':'saved',printer:clone(data.printers[0]||null)}
}
function modelCard(m,i){
 const names=data.printers.map((p,j)=>JSON.stringify(p)===JSON.stringify(m.printer)?'':`<option value="${j}">${esc(p.name)}</option>`).join('')
 const selected=m.printer?`<option selected value="current">${esc(m.printer.name)} · ${money(m.printer.machine)}/h</option>`:''
 const extra=m.parts.map((f,j)=>`<div data-part="${j}"><div class="row"><button type="button" data-edit="${j}">${esc(titleOf(stock.get(f.fid)))} · ${money(f.kg)}/kg</button><button type="button" data-drop="${j}">×</button></div>${fields(f,['grams','purge'])}</div>`).join('')
 const h=Math.floor(m.hours)
 return `<section data-index="${i}"><div class="row"><h3>Model ${String(i+1).padStart(2,'0')}</h3><small>${t('Na jeden kus|Per unit')}</small>${data.models.length>1?`<button type="button" data-remove="${i}">×</button>`:''}</div>
 ${fields(m,['name','qty'])}
 <label class="machine">${t('Tlačiareň|Printer')}<select name="printer">${selected}<option value="">${t('Základná sadzba|Default rate')} · ${money(data.rates.machine)}/h</option>${names}</select></label>
 <div class="materials">${fields(m,['grams','kg'])}
 ${m.parts.length?fields(m,['purge']):''}${extra}
 <button type="button" data-color="${i}">＋ ${t('Ďalšia farba|Another color')}</button></div>
 <h4>${t('Čas tlače|Print time')}</h4>
 ${fields({hours:h,mins:+((m.hours-h)*60).toFixed(6)},['hours','mins'])}
 ${fields(m,['print','post'])}
 ${fold('Práca a dokončovanie|Labor and finishing',fields(m,['prep','minutes','extra',...(m.parts.length?[]:['purge'])]))}</section>`
}
const native=window.webkit?.messageHandlers
let snapshotTimer
function render(){
 native?.tab?.postMessage(page)
 init()
 document.documentElement.lang=english?'en':'sk'
 document.querySelector('nav').innerHTML=pages.map((l,i)=>`<button data-tab="${i}" aria-pressed="${page===i}"><svg viewBox="0 0 24 24"><path d="${paths[i]}"/></svg>${t(l)}</button>`).join('')
 $('heading').textContent=t(pages[page])
 $('pdf').textContent=t('Ponuka / PDF|Quote / PDF')
 $('pdf').hidden=$('dock').hidden=document.querySelector('.layout').hidden=page!==0
 $('panel').hidden=!page
 const r=data.rates
 form.innerHTML=`<div class="pricing"><div class="row"><h3>${t('Marža a rezerva|Margin and reserve')}</h3>${button('save','Uložiť|Save')}</div>
 ${fields(r,['margin','reserve'])}<div id="preview"></div></div>
 ${data.models.map(modelCard).join('')}
 <button type="button" class="primary" id="add">＋ ${t('Pridať model|Add model')}</button>
 ${fold('Príprava, doprava a množstevná zľava|Setup, shipping and volume discount',fields(r,['setup','delivery','threshold','discount'])+'<p>'+t('Zľava sa počíta z celej ceny bez DPH po marži.|Discount applies to the whole net price after margin.')+'</p>')}`
 form.querySelectorAll('[name=name]').forEach((el,i)=>el.value=data.models[i].name)
 for(const el of form.querySelectorAll('[name=hours],[name=mins],[name=threshold]')){
  if(el.name==='mins')el.max='59.999999'
  else el.step='1'
  if(el.name==='threshold')el.min='1'
 }
 form.elements.discount.max=100
 mountFilaments()
 renderPanel()
 update()
}
function update(){
 const out=$('result')
 $('dock').textContent=t('Skontroluj údaje|Check inputs')
 $('preview').textContent=''
 $('pdf').disabled=true
 if(!form.checkValidity()||!panel.checkValidity()){
 out.textContent=t('Skontroluj označené polia. Marža musí byť nižšia ako 100 %.|Check highlighted fields. Margin must be below 100%.')
 return false
 }
 let a
 try{a=calculate(data)}catch{out.textContent=t('Hodnoty mimo rozsahu|Values out of range');return false}
 const fmt=new Intl.NumberFormat(english?'en-IE':'sk-SK',{style:'currency',currency:'EUR'})
 const euro=n=>fmt.format(n)
 $('preview').textContent=t('Zisk |Profit ')+euro(a.profit)+' · '+t('Cena s DPH |Total incl. VAT ')+euro(a.total)
 $('dock').innerHTML='<span>'+t('Cena s DPH|Total incl. VAT')+'<b>'+euro(a.total)+'</b></span><span>'+t('Zisk|Profit')+' '+euro(a.profit)+'<br>'+money(a.total/a.count)+t('/ks · |/unit · ')+t('Rozpis ›|Details ›')+'</span>'
 $('preview').classList.toggle('loss',a.profit<0)
 const row=(s,n)=>'<div class="row"><span>'+s+'</span><b>'+euro(n)+'</b></div>'
 out.innerHTML='<div class="hero"><svg width="185" height="210" viewBox="0 0 185 210">'+Array.from({length:34},(_,i)=>'<ellipse cx="93" cy="'+(39+i*4)+'" rx="'+(58+19*Math.sin(i/5))+'" ry="26" fill="none" stroke="#baf897"/>').join('')+'</svg><small>'+t('Cena s DPH|Total incl. VAT')+'</small><big>'+euro(a.total)+'</big>'+a.count+t(' ks| units')+' · '+a.hours.toLocaleString(document.documentElement.lang)+' h · Ø '+euro(a.total/a.count)+t(' / ks| / unit')+'</div><article><h3>'+t('Štruktúra nákladov|Cost breakdown')+'</h3><div class="bar">'+a.sums.map((n,i)=>'<div style="flex:'+n+';background:'+colors[i]+'"></div>').join('')+'</div>'+a.sums.map((n,i)=>row('<i style="background:'+colors[i]+'"></i>'+t(groups[i]),n)).join('')+'<hr>'+row(t('Náklady|Cost'),a.cost)+row(t('Zľava|Discount'),a.discount)+row(t('Zisk|Profit')+' ('+(a.net?(100*a.profit/a.net).toFixed(1):'–')+' %)',a.profit)+row(t('Cena bez DPH|Net price'),a.net)+row(t('DPH|VAT'),a.tax)+'<hr><h3>'+t('Modely • priame náklady|Models • direct costs')+'</h3><div id="items"></div></article>'
 data.models.forEach((m,i)=>{
 const line=document.createElement('p')
 line.textContent=[m,...m.parts].map(f=>titleOf(stock.get(f.fid))).join(' + ')+' · '+m.qty+' × '+(m.name||'Model '+(i+1))+' · '+euro(calculate({models:[m],rates:{...data.rates,setup:0,delivery:0,reserve:0}}).cost)
 $('items').append(line)
 })
 $('pdf').disabled=false
 persisted=false
 try{localStorage.b3d_v2=JSON.stringify(data);persisted=true;
 if(native?.snapshot){
  clearTimeout(snapshotTimer)
  snapshotTimer=setTimeout(()=>native.snapshot.postMessage(localStorage.b3d_v2),350)
 }
 $('status').textContent=t('Uložené v tomto prehliadači • Predvolené sadzby sú ilustračné.|Saved in this browser • Default rates are illustrative.')}catch{$('status').textContent=t('Ukladanie nedostupné|Storage unavailable')}
 return true
}
const panel=$('panel')
panel.onsubmit=e=>e.preventDefault()
const snapshot=()=>clone({models:data.models,rates:data.rates})
function save(){
 if(!update())return false
 data.jobs.unshift({...snapshot(),date:new Date().toISOString()})
 update()
 if(!persisted){
  data.jobs.shift()
  notice('Ukladanie zlyhalo. Exportuj zálohu.|Save failed. Export a backup.')
  return false
 }
 notice('Zákazka uložená|Order saved')
 return true
}
function go(i){
 page=i
 render()
 window.scrollTo(0,0)
}
function openTab(index){
 if(index===page)return
 if(picker.hasAttribute('open')){
  notice('Najprv dokonči alebo zatvor výber filamentu.|Finish or close the filament picker first.')
  return
 }
 const active=page===0?form:panel
 const invalid=active.querySelector('input:invalid, select:invalid')
 if(invalid){
  const fold=invalid.closest('details')
  if(fold)fold.open=true
  invalid.scrollIntoView({block:'center'})
  invalid.reportValidity()
  return
 }
 go(index)
}
document.querySelector('nav').onclick=e=>{
 const b=e.target.closest('button')
 if(b)openTab(+b.dataset.tab)
}
$('dock').onclick=()=>$('result').scrollIntoView({block:'start'})
form.oninput=({target:e})=>{
 const section=e.closest('section')
 const m=section?data.models[section.dataset.index]:data.rates
 const part=e.closest('[data-part]')
 const obj=part?m.parts[part.dataset.part]:m
 if(e.name==='printer') {
  if(e.value!=='current')m.printer=e.value===''?null:clone(data.printers[+e.value])
 }else if(['hours','mins'].includes(e.name)){
  m.hours=+section.querySelector('[name=hours]').value+section.querySelector('[name=mins]').value/60
 }else obj[e.name]=e.name==='name'?e.value:Number(e.value)
 if(e.name==='kg'&&e.validity.valid){obj.source='manual';obj.pack=null;delete data.packs[obj.fid];data.prices[obj.fid]=obj.kg;showMaterial(section,obj)}
 update()
}
form.onclick=({target:e})=>{
 if(e.tagName!=='BUTTON'||!form.reportValidity())return
 if(e.id==='save')return save()
 const section=e.closest('section'),d=e.dataset
 const m=section&&data.models[section.dataset.index]
 if(e.id==='add')data.models.push(makeModel())
 else if(d.remove!==undefined&&confirm(t('Odstrániť model?|Remove model?')))data.models.splice(+d.remove,1)
 else if(d.drop!==undefined)m.parts.splice(+d.drop,1)
 else if(d.edit!==undefined)return choose(null,m.parts[d.edit],false,render)
 else if(d.color!==undefined)return choose(null,{fid:'PLA',kg:22,source:'estimate',grams:0,purge:0},false,f=>{m.parts.push(f);render()})
 else return
 render()
 if(e.id==='add')form.querySelector('section:last-of-type input').focus()
}
function renderPanel(){
 const r=data.rates
 panel.innerHTML=''
 if(page===1){
  panel.innerHTML=`<section><h3>${t('Môj cenník|My price list')}</h3><p>${t('Katalóg a obľúbené materiály|Catalogue and favorites')}</p>${button('browseStock','Vybrať z katalógu|Browse catalogue')}${button('newStock','＋ Vlastný filament|＋ Custom filament')}<div id="inventory"></div></section>`
  const edit=(id,adding)=>choose(null,{fid:id,kg:data.prices[id]??estimates[id]??22,source:data.prices[id]==null?'estimate':'saved',pack:data.packs[id]},adding,f=>{
   if(!data.stars.includes(f.fid))data.stars.push(f.fid)
   render()
  })
  $('browseStock').onclick=()=>edit('PLA',false)
  $('newStock').onclick=()=>edit('PLA',true)
  for(const id of new Set([...data.stars,...Object.keys(data.prices),...Object.keys(estimates)])){
   const row=document.createElement('div')
   row.className='row'
   const star=document.createElement('button'),item=document.createElement('button')
   const active=data.stars.includes(id)
   star.textContent=active?'★':'☆'
   star.onclick=()=>{data.stars=active?data.stars.filter(x=>x!==id):[id,...data.stars];render()}
   item.textContent=titleOf(stock.get(id))+' · '+(data.prices[id]==null?'≈ ':'')+money(data.prices[id]??estimates[id]??0)+'/kg'
   item.onclick=()=>edit(id,false)
   row.append(star,item)
   $('inventory').append(row)
  }
 }
 if(page===2){
  panel.innerHTML=`<section><h3>${t('Nová tlačiareň|New printer')}</h3><p>${t('Prvý profil sa použije pre nové modely. Sadzba zahŕňa amortizáciu a údržbu.|New models use the first profile. Rate includes depreciation and maintenance.')}</p>
  <input id="printerName" placeholder="Bambu Lab P1S" maxlength="70">
  ${fields({purchase:600,life:3000,service:.2,watts:r.watts},['purchase','life','service','watts'])}<p id="hourly"></p>${button('newPrinter','＋ Uložiť profil|＋ Save profile')}</section>
  ${data.printers.map((p,i)=>`<section><h3>${esc(p.name)}</h3><p>${money(p.machine)}/h · ${p.watts} W · ${money(p.purchase)} / ${p.life} h</p>${button('default'+i,'Predvolená|Make default')}${button('delete'+i,'Odstrániť|Remove')}</section>`).join('')}`
  panel.elements.life.min=1
  const profile=()=>{
   const p={name:$('printerName').value.trim()}
   for(const key of ['purchase','life','service','watts'])p[key]=+panel.elements[key].value
   p.machine=p.purchase/p.life+p.service
   $('hourly').textContent=money(p.machine)+'/h'
   return p
  }
  profile()
  panel.oninput=profile
  $('newPrinter').onclick=()=>{
   const p=profile()
   if(!p.name){$('printerName').focus();return}
   if(panel.reportValidity()){data.printers.push(p);render()}
  }
  data.printers.forEach((p,i)=>{
   $('default'+i).onclick=()=>{data.printers.splice(i,1);data.printers.unshift(p);render()}
   $('delete'+i).onclick=()=>{if(confirm(t('Odstrániť profil?|Remove profile?'))){data.printers.splice(i,1);render()}}
  })
 }else panel.oninput=null
 if(page===3){
  panel.innerHTML=`<section>${button('newOrder','＋ Nová zákazka|＋ New order')}${button('saveOrder','Uložiť aktuálnu|Save current')}<p>${t('Otvorenie vytvorí pracovnú kópiu. Rozpracovaná zákazka sa uloží do histórie.|Opening creates a working copy. Your current draft goes into history.')}</p></section>`+
  data.jobs.map((j,i)=>`<section><div class="row"><h3>${esc(j.models[0].name||'Model 01')}</h3><b>${money(calculate(j).total)}</b></div><p>${new Date(j.date).toLocaleString(document.documentElement.lang)} · ${calculate(j).count} ${t('ks|units')}</p>${button('copy'+i,'Otvoriť kópiu|Open copy')}${button('del'+i,'Odstrániť|Delete')}</section>`).join('')
  $('saveOrder').onclick=()=>{if(save())render()}
  $('newOrder').onclick=()=>{if(save()){data.models=[makeModel()];Object.assign(r,{discount:0,delivery:0});go(0)}}
  data.jobs.forEach((j,i)=>{
   $('copy'+i).onclick=()=>{if(save()){data.models=clone(j.models);data.rates=clone(j.rates);go(0)}}
   $('del'+i).onclick=()=>{if(confirm(t('Vymazať zákazku?|Delete order?'))){data.jobs.splice(i,1);render()}}
  })
 }
 if(page===4){
  panel.innerHTML=`<section><h3>${t('Sadzby a dane|Rates and taxes')}</h3>${fields(r,['wage','energy','waste','vat','machine','watts'])}</section>
  ${fold('Náročnosť tlače (%)|Print difficulty (%)',fields(r,levels.map((_,i)=>'print'+i)))}
  ${fold('Postproces (%)|Finishing (%)',fields(r,levels.map((_,i)=>'post'+i)))}
  <section><h3>${t('Záloha a prenos|Backup and transfer')}</h3><p>${t('Záloha obsahuje interné ceny aj zákazky. Obnova nahradí údaje zariadenia.|Backup includes internal prices and jobs. Restore replaces device data.')}</p>${button('export','Export JSON|Export JSON')}<label class="restore">${t('Obnoviť zo zálohy|Restore backup')}<input type="file" id="import" accept=".json,application/json"></label></section>`
  if(native?.privacy){
   panel.insertAdjacentHTML('beforeend','<section>'+button('privacy','Ochrana súkromia|Privacy')+button('intro','Sprievodca|Quick guide')+'</section>')
   $('privacy').onclick=()=>native.privacy.postMessage(true)
   $('intro').onclick=()=>native.welcome.postMessage(true)
  }
  panel.oninput=({target:e})=>{if(e.name){r[e.name]=+e.value;update()}}
  $('export').onclick=exportData
  $('import').onchange=importData
 }
}
function exportData(){
 const json=JSON.stringify(data)
 if(window.webkit?.messageHandlers?.backup)return window.webkit.messageHandlers.backup.postMessage(json)
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([json],{type:'application/json'}))
 link.download='B3D-backup.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
async function importData(e){
 const file=e.target.files[0]
 if(!file)return
 try{
  const d=JSON.parse(await file.text(),(k,v)=>{
   if(['__proto__','prototype','constructor'].includes(k))throw Error()
   return v
  })
  const ids=new Set([...types,...catalog.map(r=>r[0])])
  for(const row of d.custom){
   if(!Array.isArray(row)||!row[0].startsWith('custom:')||typeof row[2]!=='string')throw Error()
   ids.add(row[0])
  }
  const num=n=>Number.isFinite(n)&&n>=0
  if(!Array.isArray(d.custom)||!Array.isArray(d.stars)||!d.packs||!d.prices||!Array.isArray(d.jobs)||!Array.isArray(d.printers))throw Error()
  for(const id of [...d.stars,...Object.keys(d.prices)])if(!ids.has(id))throw Error()
  if(!Object.values(d.prices).every(num))throw Error()
  for(const p of d.printers)if(!num(p.machine)||!num(p.watts)||!num(p.life)||!num(p.purchase))throw Error()
  for(const j of [d,...d.jobs]){
   if(!Object.keys(data.rates).every(k=>num(j.rates[k])))throw Error()
   if(!Array.isArray(j.models)||!j.models.length||!Object.values(j.rates).every(num))throw Error()
   for(const m of j.models){
    if(!Number.isInteger(m.print)||!Number.isInteger(m.post)||!num(m.hours)||!Array.isArray(m.parts))throw Error()
    for(const f of [m,...m.parts])if(!ids.has(f.fid)||!num(f.kg)||!num(f.grams)||(f.pack&&(!num(f.pack.price)||!num(f.pack.g))))throw Error()
   }
   calculate(j)
  }
  if(confirm(t('Nahradiť lokálne údaje zálohou?|Replace local data with backup?'))){
   localStorage.b3d_v2=JSON.stringify(d)
   location.reload()
  }
 }catch{notice('Zálohu sa nepodarilo načítať.|Could not load backup.')}
}
$('pdf').onclick=()=>{
 if(!update())return
 const a=calculate(data)
 if(a.profit<0&&!confirm(t('Cena je pod nákladmi. Pokračovať?|Price is below cost. Continue?')))return
 const lines=data.models.map((m,i)=>[m.name||'Model '+(i+1),m.qty+t(' ks| units')])
 lines.push([t('Cena bez DPH|Net price'),money(a.net)],['DPH / VAT',money(a.tax)],[t('Celkom s DPH|Total incl. VAT'),money(a.total)])
 $('quote').innerHTML='<h2>B3D · Print Studio</h2><h1>'+t('Cenová ponuka|Quotation')+'</h1><p>'+new Date().toLocaleDateString(document.documentElement.lang)+'</p>'+lines.map(([k,v])=>'<div class="row"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')
 if(window.webkit?.messageHandlers?.quote)return window.webkit.messageHandlers.quote.postMessage(lines)
 window.print()
}
render()
