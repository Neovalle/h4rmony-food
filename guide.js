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
let keptFood=null
const targets=[100,10,5,10,1,1,1,100,100,100,1,10,10,1]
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
 $('keepFood').hidden=!!keptFood||!valid
 $('endCompare').hidden=!keptFood
 $('keptFood').textContent=keptFood?'Saved food · '+keptFood.food[1]+' (£'+fmt(keptFood.kg)+'/kg)':''
 const table=$('nutri')
 table.className=keptFood?'comparing':''
 const row=cells=>'<div class=line>'+cells.map(c=>'<span>'+c+'</span>').join('')+'</div>'
 if(keptFood){
 const same=current===keptFood.food
 $('costHint').textContent=(same?'Choose another food from the search results and enter its price per kg. ':!(kg>=0)?'Enter the second price per kg. ':'')+'Each price buys enough food to provide the amount shown. Portion size does not affect this comparison. A dash means the cost cannot be calculated.'
 table.innerHTML=row(['Nutrient amount','Saved food','Selected food'])+names.map((n,i)=>row([n+'<small>'+targets[i]+' '+units[i]+'</small>',supply(keptFood.food,i,keptFood.kg),same?'—':supply(current,i,kg)])).join('')
 return
 }
 $('costHint').textContent=valid?'Price share is based on weight. Energy has no weight. Sugars are part of carbohydrate and saturated fat is part of fat, so the rows overlap.':'Enter a price per kg to see each nutrient’s share of the portion price and compare foods.'
 table.innerHTML=g>0?row(['Nutrient','Per 100 g','Your portion',...(valid?['Price share']:[])])+names.map((n,i)=>row([n,amount(current[2][i],i,100),amount(current[2][i],i,g),...(valid?[share(current[2][i],i,cost)]:[])])).join(''):'<p>Enter a portion weight above zero.</p>'
}
$('keepFood').onclick=()=>{
 keptFood={food:current,kg:$('kg').valueAsNumber}
 portion()
 $('term').focus()
 $('term').select()
}
$('endCompare').onclick=()=>{keptFood=null;portion()}
function selectItem(f){
 if(f!==current)$('kg').value=keptFood?.food===f?keptFood.kg:''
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
