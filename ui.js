const $=id=>document.getElementById(id)
const model=()=>({name:'',qty:1,grams:120,kg:22,hours:4,prep:5,minutes:15,extra:0,print:1,post:1})
let data={models:[{...model(),source:'estimate'}],rates:{wage:18,machine:1.5,watts:140,energy:.22,waste:5,setup:30,delivery:0,margin:25,vat:0,
 print0:0,print1:10,print2:25,print3:50,post0:0,post1:20,post2:50,post3:100}}
try{data=JSON.parse(localStorage.b3d_v1)||data}catch{}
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
 const v=obj[k]
 let control='<input name="'+k+'" type="number" inputmode="decimal" min="'+(k==='qty'?1:0)+'" max="'+(k==='margin'?99.99:1000000)+'" step="'+(k==='qty'?1:'any')+'" required value="'+v+'">'
 if(k==='name')control='<input name="name" maxlength="80" placeholder="PLA · 01">'
 if(['print','post'].includes(k))control='<select name="'+k+'">'+levels.map((l,i)=>'<option value="'+i+'" '+(v===i?'selected':'')+'>'+t(l)+' (+'+data.rates[k+i]+'%)</option>').join('')+'</select>'
 return '<label>'+t(labels[k]||levels[k.slice(-1)]+'')+control+'</label>'
 }).join('')+'</div>'
}
const form=$('editor')
form.onsubmit=e=>e.preventDefault()
function render(){
 document.documentElement.lang=english?'en':'sk'
 $('heading').textContent=t('Kalkulácia 3D tlače|3D print estimate')
 $('pdf').textContent=t('Tlačiť / PDF|Print / PDF')
 const r=data.rates
 form.innerHTML='<div class="pricing"><h3>'+t('Marža a rezerva|Margin and reserve')+'</h3>'+
 fields(r,['margin','reserve'])+'<p>'+t('Rezerva navýši náklady celej zákazky. Marža určuje podiel zisku na cene bez DPH.|Reserve increases total order costs. Margin is the share of profit in the price before VAT.')+'</p><div id="preview" aria-live="polite"></div></div>'+
 data.models.map((m,i)=>'<section data-index="'+i+'"><div class="row"><h3>Model '+String(i+1).padStart(2,'0')+'</h3>'+(data.models.length>1?'<button type="button" data-remove="'+i+'">'+t('Odstrániť|Remove')+'</button>':'')+'</div><p>'+t('Hodnoty na jeden kus • 1,5 h = 90 min|Values per unit • 1.5 h = 90 min')+'</p>'+fields(m,Object.keys(model()))+'</section>').join('')+
 '<button type="button" class="primary" id="add">＋ '+t('Pridať model|Add model')+'</button><details open><summary>'+t('Sadzby a zákazka|Rates and order')+'</summary>'+fields(r,Object.keys(r).slice(0,9).filter(k=>k!=='margin'))+'</details><details><summary>'+t('Príplatky za náročnosť (%)|Difficulty premiums (%)')+'</summary><p>'+t('Tlač • rezerva z materiálu, energie, stroja a obsluhy|Print • reserve on material, electricity, machine and handling')+'</p>'+fields(r,Object.keys(r).slice(9,13))+'<p>'+t('Dokončovanie • iba práca|Finishing • labor only')+'</p>'+fields(r,Object.keys(r).slice(13,17))+'</details>'
 form.querySelectorAll('[name=name]').forEach((el,i)=>el.value=data.models[i].name)
 mountFilaments()
 update()
}
function update(){
 const out=$('result')
 $('preview').textContent=''
 $('pdf').disabled=true
 if(!form.checkValidity()){
 out.textContent=t('Skontroluj označené polia. Marža musí byť nižšia ako 100 %.|Check highlighted fields. Margin must be below 100%.')
 return false
 }
 let a
 try{a=calculate(data)}catch{out.textContent=t('Hodnoty mimo rozsahu|Values out of range');return false}
 const fmt=new Intl.NumberFormat(english?'en-IE':'sk-SK',{style:'currency',currency:'EUR'})
 const euro=n=>fmt.format(n)
 $('preview').textContent=t('Zisk |Profit ')+euro(a.profit)+' · '+t('Cena s DPH |Total incl. VAT ')+euro(a.total)
 const row=(s,n)=>'<div class="row"><span>'+s+'</span><b>'+euro(n)+'</b></div>'
 out.innerHTML='<div class="hero"><svg width="185" height="210" viewBox="0 0 185 210">'+Array.from({length:34},(_,i)=>'<ellipse cx="93" cy="'+(39+i*4)+'" rx="'+(58+19*Math.sin(i/5))+'" ry="26" fill="none" stroke="#baf897"/>').join('')+'</svg><small>'+t('Cena s DPH|Total incl. VAT')+'</small><big>'+euro(a.total)+'</big>'+a.count+t(' ks| units')+' · '+a.hours.toLocaleString(document.documentElement.lang)+' h · Ø '+euro(a.total/a.count)+t(' / ks| / unit')+'</div><article><h3>'+t('Štruktúra nákladov|Cost breakdown')+'</h3><div class="bar">'+a.sums.map((n,i)=>'<div style="flex:'+n+';background:'+colors[i]+'"></div>').join('')+'</div>'+a.sums.map((n,i)=>row('<i style="background:'+colors[i]+'"></i>'+t(groups[i]),n)).join('')+'<hr>'+row(t('Náklady|Cost'),a.cost)+row(t('Zisk|Profit')+' ('+data.rates.margin.toLocaleString(document.documentElement.lang)+' %)',a.profit)+row(t('Cena bez DPH|Net price'),a.net)+row(t('DPH|VAT'),a.tax)+'<hr><h3>'+t('Modely • priame náklady|Models • direct costs')+'</h3><div id="items"></div></article>'
 data.models.forEach((m,i)=>{
 const line=document.createElement('p')
 line.textContent=titleOf(stock.get(m.fid))+' · '+m.qty+' × '+(m.name||'Model '+(i+1))+' · '+euro(calculate({models:[m],rates:{...data.rates,setup:0,delivery:0,reserve:0}}).cost)
 $('items').append(line)
 })
 $('pdf').disabled=false
 try{localStorage.b3d_v1=JSON.stringify(data);$('status').textContent=t('Uložené v tomto prehliadači • Predvolené sadzby sú ilustračné.|Saved in this browser • Default rates are illustrative.')}catch{$('status').textContent=t('Ukladanie nedostupné|Storage unavailable')}
 return true
}
form.oninput=({target:e})=>{
 const section=e.closest('section')
 const obj=section?data.models[section.dataset.index]:data.rates
 obj[e.name]=e.name==='name'?e.value:Number(e.value)
 if(e.name==='kg'&&e.validity.valid){obj.source='manual';obj.pack=null;delete data.packs[obj.fid];data.prices[obj.fid]=obj.kg;showMaterial(section,obj)}
 if(update()&&!section&&/^(print|post)/.test(e.name)){
 const k=e.name.slice(0,-1),i=Number(e.name.slice(-1))
 form.querySelectorAll('select[name='+k+']').forEach(s=>s.options[i].text=t(levels[i])+' (+'+e.value+'%)')
 }
}
form.onclick=({target:e})=>{
 if(e.id!=='add'&&e.dataset.remove===undefined)return
 if(e.id==='add'){if(!form.reportValidity())return;data.models.push({...model(),fid:'PLA',kg:data.prices.PLA??22,source:data.prices.PLA==null?'estimate':'saved'})}
 else if(confirm(t('Odstrániť model?|Remove model?')))data.models.splice(+e.dataset.remove,1)
 else return
 render()
 if(e.id==='add')form.querySelector('section:last-of-type input').focus()
}
$('pdf').onclick=()=>window.print()
render()
