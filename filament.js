// Indicative EUR/kg by material, independent of the product catalogue.
const estimates={PLA:22,'PLA+':25,'PLA Silk':28,'PLA Matte':25,'PLA High Speed':24,'PLA-CF':38,'PLA+WOOD':32,
 PETG:23,'PETG-CF':39,'PETG-GF':35,PCTG:32,ABS:21,'ABS+':24,'ABS-CF':40,ASA:29,'ASA-CF':48,
 TPU:35,'TPU-95A':32,'TPU-85A':50,TPE:40,PC:45,PA:50,'PA-CF':80,'PA6-CF':75,'PA12-CF':95,
 'PA6-GF':65,'PAHT-CF':95,PP:38,HIPS:26,PVA:70,BVOH:95,PVB:40,CPE:36,WOOD:32}
const types=[...new Set([...Object.keys(estimates),...catalog.map(x=>x[2])])]
const stock=new Map(types.map(type=>[type,[type,'',type,'',1000,null]]))
for(const row of catalog)stock.set(row[0],row)
const titleOf=([id,brand,type,name,g,d])=>[brand,type,name,d&&d+' mm',(brand||id.startsWith("custom:"))&&g&&g+' g'].filter(Boolean).join(' · ')
const picker=document.createElement('dialog')
document.body.append(picker)
function hidePicker(){if(picker.close)picker.close();else picker.removeAttribute("open")}
function mountFilaments(){
 data.prices??={}
 data.packs??={}
 data.custom??=[]
 for(const row of data.custom)stock.set(row[0],row)
 form.querySelectorAll('section').forEach((section,i)=>{
  const m=data.models[i]
  m.fid??='PLA'
  m.source??='manual'
  const box=document.createElement('div')
  box.className='material'
  box.innerHTML='<small>Filament</small><button type="button"></button><p></p>'
  section.querySelector('.grid').before(box)
  box.querySelector('button').onclick=()=>choose(section,m)
  const add=document.createElement('button')
  add.type='button'
  add.textContent=t('＋ Pridať vlastný filament|＋ Add custom filament')
  add.onclick=()=>choose(section,m,true)
  box.append(add)
  showMaterial(section,m)
 })
}
function showMaterial(section,m){
 const box=section.querySelector('.material')
 box.querySelector('button').textContent=titleOf(stock.get(m.fid))+'  ▾'
 box.querySelector('p').textContent=({estimate:t('Orientačný odhad podľa materiálu|Indicative material estimate'),manual:t('Vlastná cena|Custom price'),saved:t('Cena z môjho cenníka|My saved price')})[m.source]+' · '+m.kg.toLocaleString(document.documentElement.lang)+' €/kg'
 if(m.pack)box.querySelector('p').textContent+=' · '+m.pack.price.toLocaleString(document.documentElement.lang)+' € / '+m.pack.g+' g'
}
function choose(section,m,adding=false){
 const saved=id=>Object.prototype.hasOwnProperty.call(data.prices,id)
 picker.innerHTML=`<div class="row"><h3>${t('Výber filamentu|Choose filament')}</h3><button id="closePicker">×</button></div>
 <div id="browse"><input id="query" type="search" placeholder="${t('Značka, typ, farba…|Brand, type, color…')}">
 <select id="type"></select><div id="matches"></div><div id="choices"></div></div>
 <label>${t('Vlastný filament|Custom filament')}<input id="custom" maxlength="80" placeholder="PLA · B3D Black"></label>
 <div class="grid"><label>${t('Cena balenia (€)|Pack price (€)')}<input type="number" step="any" min="0" placeholder="18" id="spool"></label>
 <label>${t('Čistá hmotnosť (g)|Net weight (g)')}<input type="number" step="any" min="0.01" placeholder="750" id="weight"></label></div>
 <label>${t('Cena materiálu (€/kg)|Material price (€/kg)')}<input type="number" min="0" max="1000000" step="any" required id="price"></label>
 <p id="hint"></p><button class="primary" id="applyPrice">${t('Použiť a uložiť cenu|Apply and save price')}</button>`
 $('closePicker').onclick=()=>hidePicker()
 $('type').add(new Option(t('Všetky materiály|All materials'),''))
 $('type').add(new Option(t('Môj cenník|My price list'),'*'))
 for(const type of types.slice().sort())$('type').add(new Option(type,type))
 let selected,source
 function select(row,initial=false){
  selected=row
  const [id,,type,,weight]=row
  $('custom').value=''
  delete $('custom').dataset.started
  const pack=initial?m.pack:data.packs[id]
  $('weight').value=pack?.g??(weight||'')
  $('spool').value=pack?.price??''
  source=initial?m.source:saved(id)?'saved':'estimate'
  $('price').value=initial?m.kg:saved(id)?data.prices[id]:estimates[type]??''
  hint()
 }
 function hint(){
  const custom=$('custom').value.trim()
  const status=!$('price').value?t('Zadaj cenu|Enter price'):source==='estimate'?t('Odhad podľa materiálu|Material estimate'):t('Vlastná cena|Custom price')
  $('hint').textContent=(custom||(adding?t('Nový filament|New filament'):titleOf(selected)))+' · '+status
  $('applyPrice').textContent=source==='estimate'?t('Použiť odhad|Use estimate'):t('Použiť a uložiť cenu|Apply and save price')
 }
 function list(){
  const words=$('query').value.toLowerCase().trim().split(/\s+/)
  const filter=$('type').value
  const rows=[...stock.values()].filter(row=>(!filter||(filter==='*'?saved(row[0]):filter===row[2]))&&words.every(w=>titleOf(row).toLowerCase().includes(w)))
  $('matches').textContent=t('Výsledky|Results')+' '+Math.min(rows.length,60)+' / '+rows.length+' · SpoolmanDB + B3D'
  $('choices').replaceChildren()
  for(const row of rows.slice(0,60)){
   const btn=document.createElement('button')
   const n=saved(row[0])?data.prices[row[0]]:estimates[row[2]]
   btn.textContent=titleOf(row)+(n==null?'':(saved(row[0])?' · ':' · ≈ ')+Number(n.toFixed(4))+' €/kg')
   btn.onclick=()=>{select(row);$('choices').querySelector('.active')?.classList.remove('active');btn.classList.add('active')}
   $('choices').append(btn)
  }
  $('choices').scrollTop=0
 }
 $('query').oninput=$('type').onchange=list
 $('custom').oninput=()=>{
  if(!adding && !$('custom').dataset.started){
   $('custom').dataset.started='1'
   $('price').value=$('spool').value=$('weight').value=''
  }
  source='manual'
  hint()
 }
 $('price').oninput=()=>{source='manual';$('spool').value='';hint()}
 $('spool').oninput=$('weight').oninput=()=>{
  source='manual'
  $('price').value=$('spool').value!==''&&+$('weight').value>0?(1000*$('spool').value/$('weight').value).toFixed(4):''
  hint()
 }
 $('applyPrice').onclick=()=>{
  let custom=$('custom').value.trim()
  const byPack=$('spool').value!==''
  $('custom').required=adding||!!$('custom').dataset.started
  $('custom').setCustomValidity($('custom').required&&!custom?t('Zadaj názov filamentu|Enter a filament name'):'')
  $('weight').required=byPack||!!custom
  for(const key of ['custom','spool','weight','price'])if(!$(key).reportValidity())return
  const g=+$('weight').value
  if(!custom&&selected[0].startsWith('custom:')&&g!==selected[4])custom=selected[2]
  if(custom){
   selected=['custom:'+JSON.stringify([custom,g]),'',custom,'',g,null]
   if(!stock.has(selected[0]))data.custom.push(selected)
   stock.set(selected[0],selected)
  }
  m.fid=selected[0]
  m.pack=byPack?{price:+$('spool').value,g}:null
  m.kg=byPack?m.pack.price*1000/g:+$('price').value
  if(source!=='estimate')data.packs[m.fid]=m.pack
  m.source=source
  if(source!=='estimate')data.prices[m.fid]=m.kg
  section.querySelector('[name=kg]').value=+m.kg.toFixed(4)
  const add=document.createElement('button')
  add.type='button'
  add.textContent=t('＋ Pridať vlastný filament|＋ Add custom filament')
  add.onclick=()=>choose(section,m,true)
  box.append(add)
  showMaterial(section,m)
  update()
  hidePicker()
 }
 select(stock.get(m.fid),true)
 if(adding){
  $('browse').hidden=true
  picker.querySelector('h3').textContent=t('Nový filament|New filament')
  $('spool').value=$('weight').value=$('price').value=''
  source='manual'
  $('hint').textContent=t('Zadaj cenu celého balenia a hmotnosť bez cievky. €/kg sa dopočíta automaticky.|Enter the full pack price and net weight. €/kg is calculated automatically.')
  $('applyPrice').textContent=t('Uložiť a použiť|Save and apply')
 }else list()
 if(picker.showModal)picker.showModal();else picker.setAttribute("open","")
}
