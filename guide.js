function viewPage(id){
 document.querySelectorAll('[data-page]').forEach(b=>{
 const active=b.dataset.page===id
 $(b.dataset.page).hidden=!active
 b.setAttribute('aria-pressed',active)
 })
 closeList()
}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>viewPage(b.dataset.page))
viewPage('pack')
const starters={'14-319':'Apple','14-318':'Banana','13-504':'Broccoli','13-658':'Lentils','14-896':'Almonds'}
const byCode=new Map(foodsUK.map(f=>[f[0],f]))
let current=byCode.get('14-319')
const names=['Energy','Protein','Fibre','Carbohydrate','Sugars','Fat','Saturated fat','Sodium','Potassium','Calcium','Iron','Vitamin C','Folate','Vitamin B12']
const units=['kcal','g','g','g','g','g','g','mg','mg','mg','mg','mg','µg','µg']
function amount(v,i,grams){
 if(v==null)return '—'
 if(v==='Tr')return 'Trace'
 const n=v*grams/100
 return (n>0&&n<.001?'&lt;0.001':fmt(+n.toPrecision(4)))+' '+units[i]
}

const targets=[100,10,5,10,1,1,1,100,100,100,1,10,10,1,1]
function nutrientMoney(pounds){
 if(pounds===0)return '0p'
 if(pounds<.0001)return '&lt;0.01p'
 return pounds<.99995?Number((100*pounds).toFixed(2))+'p':'£'+pounds.toFixed(2)
}
function share(v,i,cost){
 if(!i||!(cost>=0)||typeof v!=='number')return '—'
 const divisor={g:1,mg:1000,'µg':1000000}[units[i]]
 return nutrientMoney(cost*v/(100*divisor))
}
function supply(food,i,kg){
 const v=food[2][i]
 return kg>=0&&v>0?nutrientMoney(kg*targets[i]/(10*v)):'—'
}
function portion(){
 const g=+$('grams').value,kg=$('kg').valueAsNumber
 const valid=kg>=0&&g>0,cost=valid?g*kg/1000:NaN
 $('chosen').textContent=current[1]
 $('servingCost').textContent=valid?'Portion cost · £'+cost.toFixed(2):''
 const table=$('nutri')

 const row=cells=>'<div class=line>'+cells.map(c=>'<span>'+c+'</span>').join('')+'</div>'
 $('costHint').textContent=valid?'Price share is based on weight. Energy has no weight. Sugars are part of carbohydrate and saturated fat is part of fat, so the rows overlap.':'Enter a price per kg to see each nutrient’s share of the portion price and compare foods.'
 table.innerHTML=g>0?row(['Nutrient','Per 100 g','Your portion',...(valid?['Price share']:[])])+names.map((n,i)=>row([n,amount(current[2][i],i,100),amount(current[2][i],i,g),...(valid?[share(current[2][i],i,cost)]:[])])).join(''):'<p>Enter a portion weight above zero.</p>'
}
const pairFoods={A:null,B:null}
let fromPack=false
function packFood(pack){
 const mass=pack.unit==='ml'?pack.mass:pack.size
 const scale=pack.size/mass
 const values=[7,0,1,2,5,3,4].map(i=>pack.v[i]==null?null:pack.v[i]*scale)
 while(values.length<names.length)values.push(null)
 values.push(pack.v[6]==null?null:pack.v[6]*scale)
 return [null,pack.name,values,pack]
}
function pairPrice(k){
 const input=$('price'+k)
 return input.dataset.exactPrice===undefined?input.valueAsNumber:Number(input.dataset.exactPrice)
}
function pairResults(){
 const a=pairPrice('A'),b=pairPrice('B')
 const {A,B}=pairFoods
 const ready=A&&B&&a>=0&&b>=0
 $('pairTable').hidden=!ready
 $('nextStep').textContent=!A?'Choose your first food':!B?'Choose a second food to compare with '+A[1]:!(a>=0)?'Enter the price per kg for '+A[1]:!(b>=0)?'Enter the price per kg for '+B[1]:'Cost for the same nutrient amount'
 if(!ready)return
 const priceCell=(food,i,kg)=>{
  const value=food[2][i]
  if(!(value>0))return '<td class=missing>'+(value==null?'Unknown':value==='Tr'?'Trace':'None')+'</td>'
  const grams=100*targets[i]/value
  return '<td>'+supply(food,i,kg)+'<small>'+fmt(+grams.toPrecision(4))+' g of food</small></td>'
 }
 const heading=(f,kg)=>'<th scope=col>'+esc(f[1])+'<small>£'+fmt(kg)+'/kg</small></th>'
 $('pairHead').innerHTML='<tr><th scope=col>To get</th>'+heading(A,a)+heading(B,b)+'</tr>'
 const order=[1,2,0,3,4,5,6,14,7,8,9,10,11,12,13]
 $('pairRows').innerHTML=order.filter(i=>i!==14||A[3]||B[3]).map(i=>'<tr><th scope=row>'+(names[i]||'Salt')+'<small>'+targets[i]+' '+(units[i]||'g')+'</small></th>'+priceCell(A,i,a)+priceCell(B,i,b)+'</tr>').join('')
}
function setPair(k,f,price=''){
 pairFoods[k]=f
 $('details'+k).hidden=!f
 delete $('price'+k).dataset.exactPrice
 $('price'+k).value=price
 if(f){
  const pack=f[3]
  $('name'+k).textContent=f[1]
  $('meta'+k).textContent=pack?[pack.brand,'£'+pack.price.toFixed(2)+' for '+fmt(pack.size)+' '+pack.unit+(pack.unit==='ml'?' ('+fmt(pack.mass)+' g)':'')].filter(Boolean).join(' · '):'UK food database'
  $('edit'+k).hidden=!pack
  if(pack){
   const exact=pack.price*1000/(pack.unit==='ml'?pack.mass:pack.size)
   $('price'+k).dataset.exactPrice=String(exact)
   $('price'+k).value=Number(exact.toFixed(3))||exact
  }
 }
 pairResults()
}
function usePack(k,pack,review=false,scan=false){
 const accept=p=>setPair(k,packFood(p))
 if(review||!pack.price||!parts(pack)?.length||!pack.v.slice(0,7).some(x=>x!=null)){
  editor(structuredClone(pack),scan,accept)
 }else{
  if(dlg.open)dlg.close()
  accept(pack)
 }
}
function pairSearch(k){
 modal('Search foods','<label>Food, brand or barcode<div class=input><input id=pairQuery type=search placeholder="Try lentils or bagels"></div></label><button id=onlineFoods class=link>Search Open Food Facts</button><p id=lookupState role=status></p><div id=pairMatches></div>')
 const input=$('pairQuery'),matches=$('pairMatches'),status=$('lookupState')
 let seq=0
 const refresh=async online=>{
  const id=++seq,term=input.value.toLowerCase().trim(),words=term.split(/\s+/)
  const uk=term?foodsUK.filter(f=>words.every(w=>f[1].toLowerCase().includes(w))):Object.keys(starters).map(key=>byCode.get(key))
  const packs=db.filter(f=>words.every(w=>(f.name+' '+f.brand+' '+f.code).toLowerCase().includes(w)))
  const paint=(message,packFirst=false)=>{
   status.textContent=message
   const group=(title,items,isPack)=>items.length?'<h3>'+title+'</h3>'+items.map((f,i)=>'<button class=item data-kind="'+(isPack?'pack':'uk')+'" value="'+i+'">'+esc(isPack?f.name+' · '+f.brand:f[1])+'</button>').join(''):''
   const one=group('UK food database',term?uk:uk.slice(0,5),false)
   const two=group('Open Food Facts',term?packs:packs.slice(0,5),true)
   matches.innerHTML=packFirst?two+one:one+two
   matches.onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    if(btn.dataset.kind==='pack')usePack(k,packs[btn.value],true)
    else{
     dlg.close()
     setPair(k,uk[btn.value])
     $('price'+k).focus()
    }
   }
  }
  paint(!term?'Type a name to search or choose a suggestion.':uk.length||packs.length?'Choose a food below or search online.':'No local matches. Try searching Open Food Facts.')
  if(!online||!term)return
  status.textContent='Searching Open Food Facts…'
  try{
   const data=await fetchProducts(term)
   if(id!==seq||input!==$('pairQuery')||!dlg.open)return
   for(const item of data.products||[data.product])if(item?.product_name&&!packs.some(p=>p.code===item.code))packs.push(product(item))
   paint(packs.length?'Check the pack details against the label.':'No matching packs found. Try another name or barcode.',true)
  }catch{if(id===seq)status.textContent='Online search unavailable. Try a local food, scan or enter details manually.'}
 }
 input.oninput=()=>refresh(false)
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();refresh(true)}}
 $('onlineFoods').onclick=()=>refresh(true)
 refresh(false)
 input.focus()
}
function pairSaved(k){
 modal('My saved products',stash.length?stash.map((f,i)=>'<button class=item value="'+i+'">'+esc(f.name)+' · '+fmt(f.size)+' '+f.unit+' · £'+f.price.toFixed(2)+'</button>').join(''):'<p>No saved products in this browser yet. Tap the bookmark beside a product in Price split to save it.</p>')
 $('body').querySelectorAll('button.item').forEach(btn=>btn.onclick=()=>usePack(k,stash[btn.value]))
}
for(const k of ['A','B']){
 $('actions'+k).onclick=e=>{
  const action=e.target.closest('button')?.dataset.pick
  if(action==='search')pairSearch(k)
  if(action==='saved')pairSaved(k)
  if(action==='manual'||action==='scan')usePack(k,{name:'',unit:'g',v:[]},true,action==='scan')
 }
 $('edit'+k).onclick=()=>usePack(k,pairFoods[k][3],true)
 $('price'+k).oninput=()=>{delete $('price'+k).dataset.exactPrice;pairResults()}
}
function openPair(pack){
 fromPack=!!pack
 viewPage('whole')
 $('singleFood').hidden=true
 $('compareFoods').hidden=false
 $('endCompare').textContent=pack?'← Back to Price split':'← Back to my portion'
 setPair('B',null)
 if(pack){setPair('A',null);usePack('A',pack)}
 else setPair('A',current,$('kg').value)
 $('compareFoods').scrollIntoView({block:'start'})
}
$('keepFood').onclick=()=>openPair()
$('comparePack').onclick=()=>openPair(food)
function leavePair(){
 if(pairFoods.A===current)$('kg').value=$('priceA').value
 $('compareFoods').hidden=true
 $('singleFood').hidden=false
 portion()
}
$('endCompare').onclick=()=>{
 leavePair()
 if(fromPack)viewPage('pack')
 $(fromPack?'product':'chosen').scrollIntoView({block:'start'})
}
function selectItem(f){
 if(f!==current)$('kg').value=''
 current=f
 for(const b of $('options').children)b.setAttribute('aria-pressed',b.value===f[0])
 portion()
}
function foodList(){
 const term=$('term').value.trim().toLowerCase(),words=term.split(/[^a-z0-9]+/).filter(Boolean)
 let matches=term?foodsUK.filter(([,name])=>words.every(w=>name.toLowerCase().includes(w))):Object.keys(starters).map(k=>byCode.get(k))
 const priority=([k,n])=>(starters[k]?0:1)+(n.toLowerCase().startsWith(words[0])?0:2)
 if(term)matches.sort((a,b)=>priority(a)-priority(b))
 $('hits').textContent=term?matches.length+' matches':'Everyday foods'
 $('options').innerHTML=matches.length?matches.map(([k,n])=>'<button value="'+esc(k)+'">'+esc(n)+'</button>').join(''):'<p>Try a shorter name or another spelling.</p>'
 $('options').scrollTop=0
 if(matches.length)selectItem(matches[0])
 document.querySelector('.portion').hidden=!matches.length
}
$('term').oninput=foodList
$('options').onclick=e=>{const b=e.target.closest('button');if(b)selectItem(byCode.get(b.value))}
$('suggestions').innerHTML=Object.entries(starters).map(([k,n])=>'<button value="'+k+'">'+n+'</button>').join('')
$('suggestions').onclick=e=>{if(e.target.value){$('term').value=starters[e.target.value];foodList();selectItem(byCode.get(e.target.value))}}
$('grams').oninput=$('kg').oninput=portion
foodList()
const cats=Object.keys(factors).filter(k=>k in withdrawals).sort()
for(const id of ['first','second']){
 $(id).innerHTML=cats.map(k=>'<option>'+esc(k)+'</option>').join('')
}
$('first').value='Apples';$('second').value='Bananas'
function environment(){
 const grams=+$('basis').value,w=+$('watts').value
 const carbon=k=>factors[k]*grams/1000,water=k=>withdrawals[k]*grams/1000
 const unit=(n,u)=>n>0?fmt(+n.toPrecision(3))+' '+u:'—'
 const co=k=>unit(carbon(k)*1000,'g'),litres=k=>unit(water(k),'L')
 $('estimate').innerHTML=['first','second'].map(id=>{
 const k=$(id).value
 return '<div><h2>'+esc(k)+' · '+grams+' g</h2><b>'+icon('flame')+'Emissions</b><strong>≈ '+co(k)+' CO₂e</strong><span>'+(w>0?'Like running a '+w+' W bulb for about '+unit(carbon(k)/(.000177*w),'hours')+'.':'Enter a positive wattage in Sources &amp; assumptions.')+'</span><b>'+icon('droplet')+'Freshwater withdrawn</b><strong>'+(water(k)>0?'≈ '+litres(k):'—')+'</strong><span>'+(water(k)>0?'About '+unit(water(k)/10,'ten-litre buckets')+'.':'No estimate shown.')+'</span></div>'
 }).join('')
 const sort=$('sort').value
 const sorted=cats.slice().sort((a,b)=>sort==='carbon'?carbon(a)-carbon(b):sort==='water'?(water(a)||Infinity)-(water(b)||Infinity):a.localeCompare(b))
 $('allFoods').innerHTML='<div class=line><span>Food · '+grams+' g</span><span>CO₂e</span><span>Freshwater</span></div>'+sorted.map(k=>'<div class=line><span>'+esc(k)+'</span><span>'+co(k)+'</span><span>'+litres(k)+'</span></div>').join('')
 icons()
}
for(const id of ['basis','first','second','watts','sort'])$(id).oninput=environment
environment()
