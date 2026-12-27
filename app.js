const $=s=>document.getElementById(s),dlg=document.querySelector('dialog')
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const icon=n=>'<i data-i="'+n+'"></i>'
function icons(){document.querySelectorAll('[data-i]').forEach(i=>i.style.setProperty('--icon','url(icons/'+i.dataset.i+'.svg)'))}
const rows=[
['Protein','proteins','dumbbell','#12885d'],['Fibre','fiber','wheat','#bf8022'],['Carbohydrate','carbohydrates','bean','#547cce'],['Total fat','fat','droplet','#9660cb'],['Saturated fat','saturated-fat','layers','#dc7240'],['Sugars','sugars','candy','#d94c71'],['Salt','salt','gem','#537489'],['Energy','energy-kcal','flame','#ce8b20']]
const example={name:'Smooth Peanut Butter',brand:'Example product',price:2.5,size:340,unit:'g',v:[26,7,12,49,7,5.5,.6,600],jar:true}
let food=structuredClone(example),db=[],stash=[],timer,request=0
try{stash=JSON.parse(localStorage.nutripence||'[]')}catch{}
fetch('foods.json').then(r=>r.json()).then(a=>db=a).catch(()=>{})
const fmt=n=>Number(n.toFixed(3)).toLocaleString('en-GB',{maximumFractionDigits:3})
const money=n=>n>=100?'£'+(n/100).toFixed(2):n<.01?'&lt;0.01p':n.toFixed(2)+'p'
function show(f){
 food=structuredClone(f)
 $('name').textContent=f.name
 $('source').textContent=f.brand+(f.jar?' · Illustrative price':'')
 $('photo').style.backgroundImage=f.jar?'url(jar.webp)':'none'
 $('photo').innerHTML=f.jar?'':icon('shopping-basket')
 $('price').value=f.price?Number(f.price).toFixed(2):''
 $('size').value=f.size||''
 $('unit').textContent=f.unit
 $('massWrap').hidden=f.unit!=='ml'
 $('mass').value=f.mass||''
 calc();icons()
}
function calc(){
 let p=food.price=+$('price').value,s=food.size=+$('size').value,ok=p>0&&s>0
 $('rate').innerHTML=ok?money(10000*p/s)+' / 100 '+food.unit:'Enter price and size'
 if(food.unit==='ml')food.mass=+$('mass').value
 renderSplit(food)
 $('save').classList.toggle('active',stash.some(f=>JSON.stringify(f)===JSON.stringify(food)))
 $('count').textContent=stash.length;icons()
}
$('mass').oninput=$('price').oninput=$('size').oninput=calc
function modal(t,h){$('title').textContent=t;$('body').innerHTML=h;icons();if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
$('closeDlg').onclick=()=>dlg.close()
$('help').onclick=()=>{
 modal('How it works',`
 <h3>Price split · where your money goes</h3>
 <p>Enter the price and size of the whole pack. Each row shows the weight in the entire pack and its share of the price. For example, 2 g of salt in a 100 g pack is 2% of its weight, so salt accounts for 5p of a £2.50 pack.</p>
 <p>The split is an estimate by weight. Actual ingredient costs are unknown. Sugars and saturated fat are shown separately from other carbs and fats to avoid double counting. The remainder includes water and unlisted components. For drinks, enter net weight in grams as well as volume.</p>
 <h4>Scan a label</h4>
 <p>Photograph the nutrition panel with the per 100 g or 100 ml column first. Wait for the scan to finish. Check the figures and enter the whole pack price and size if missing. For liquids, add the net weight in grams. Tap Calculate to see the breakdown.</p>
 <h4>Save a product</h4>
 <p>Enter the pack price and size, then tap the bookmark beside the product name. This saves its price, size and nutrition values. Tap the same bookmark again to remove it.</p>
 <p>Tap <b>Saved</b> at the top to open your list. Choose a product to load it back into Price split, or tap the bin beside it to delete it.</p>
 <p>Saved products stay in this browser on this device. Clearing site data removes them. Food nutrients and comparisons aren’t saved.</p>
 <p>Submitted product searches go to Open Food Facts. Photos stay on this device.</p>
 <h3>Food nutrients · price per kilogram</h3>
 <p>Open <b>Food nutrients</b> and choose a food. Under its name, enter your <b>Portion weight</b> in grams. In <b>Price per kg (optional)</b> beside it, type the shelf price in pounds per kilogram.</p>
 <p>For example, enter <b>150</b> for an apple portion and <b>2.00</b> for £2/kg. The cost appears just below the fields as <b>£0.30</b>. Leave the price blank to see nutrients only.</p>
 <p><b>Price share</b> uses each nutrient’s weight as a fraction of your portion. Energy has no weight. Sugars are included in carbohydrate and saturated fat in fat, so don’t add the rows together.</p>
 <h4>Compare nutrient costs</h4>
 <p>Tap <b>Compare this product</b> in Price split or <b>Compare two foods</b> in Food nutrients. Your current food fills the first column. Use the buttons under either food to replace it.</p>
 <p><b>Search foods</b> includes the UK food database and packaged foods. Tap Search Open Food Facts for more matches by name or barcode. You can also choose <b>My saved products</b>, <b>Scan a label</b> or <b>Enter manually</b>. These choices leave your bookmarks unchanged.</p>
 <p>Enter a price per kg for UK foods. For packs, check the price and size. We calculate the price per kg from the net weight. For drinks, enter both volume and net weight. You can adjust the comparison price without editing a bookmark.</p>
 <p>Read across the protein row to see how much of each food provides 10 g of protein and what it costs. Missing figures appear as Unknown. Return to your portion or pack with the back button above the comparison.</p>
 <button class=link id=goPrice>Go to Price per kg</button>
 <h3>Environment</h3>
 <p>Choose two foods and a weight to compare their average greenhouse gas emissions and freshwater withdrawals. These figures are independent of the product calculator.</p>
 <h3>Cite H4rmony Food</h3>
 <p>Tap <b>Cite</b> at the top to copy a reference crediting Jorge Vallego. For the underlying data, follow the source links in each section.</p>`)
 $('goPrice').onclick=()=>{
 dlg.close();viewPage('whole');if(!$('compareFoods').hidden)leavePair()
 if(document.querySelector('.portion').hidden){$('term').value='';foodList()}
 $('kg').focus({preventScroll:true});$('kg').scrollIntoView({block:'center'})
 }
}
function persist(){try{localStorage.nutripence=JSON.stringify(stash)}catch{alert('Browser storage unavailable. Saved for this session only.')}calc()}
$('save').onclick=()=>{
 if(food.price<=0||food.size<=0)return $('price').focus()
 let i=stash.findIndex(f=>JSON.stringify(f)===JSON.stringify(food))
 if(i<0)stash.unshift(structuredClone(food));else stash.splice(i,1)
 persist()
}
$('saved').onclick=()=>{modal('Saved products',stash.length?stash.map(f=>'<div class=row><button class=item>'+esc(f.name)+' · '+f.size+f.unit+' · £'+f.price.toFixed(2)+'</button><button aria-label="Remove saved product">'+icon('trash-2')+'</button></div>').join(''):'<p>Use the bookmark beside a product name to save its nutrition values and price here.</p>')
 document.querySelectorAll('#body .row').forEach((r,i)=>{r.firstChild.onclick=()=>{viewPage("pack");show(stash[i]);dlg.close()};r.lastChild.onclick=()=>{stash.splice(i,1);persist();$('saved').click()}})}
function product(p){
 let a=p.nutriments||{},size=+p.product_quantity||0,u=(p.product_quantity_unit||'').toLowerCase()
 return {name:p.product_name||p.product_name_en,brand:(p.brands||'')+' · Open Food Facts',code:p.code,size,unit:['l','cl','ml'].includes(u)?'ml':'g',v:rows.map(([,key],i)=>{let x=a[key+'_100g'];return x!=null&&x!==''&&+x>=0&&+x<=(i===7?1000:100)?+x:null})}
}
const q=$('query'),list=$('list')
function closeList(){request++;list.hidden=true}
function results(a,msg){
 list.hidden=false;list.innerHTML=a.slice(0,30).map(f=>'<button>'+icon('shopping-basket')+'<span>'+esc(f.name)+'<br><span style="color:#63746c;font-weight:500">'+esc(f.brand)+(f.size?' · '+f.size+f.unit:'')+'</span></span></button>').join('')+'<p>'+msg+'</p><button class=link id=other>'+icon('plus')+'Enter product manually</button>'
 list.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{closeList();if(a[i]){show(a[i]);q.value='';$('clear').hidden=true;if(!food.price)$('price').focus()}else editor({name:q.value,unit:'g',v:[]})});icons()
}
async function fetchProducts(str){
 let base='https://world.openfoodfacts.org/',barcode=/^\d{8,14}$/.test(str)
 return fetch(base+(barcode?'api/v2/product/'+str+'.json':'cgi/search.pl?search_terms='+encodeURIComponent(str)+'&search_simple=1&action=process&json=1&page_size=20')+'&fields=product_name,brands,quantity,nutriments,code,product_quantity,product_quantity_unit'.replace(/^&/,barcode?'?':'&'),{signal:AbortSignal.timeout(12000)}).then(r=>r.json())
}
function search(live=false){
 let str=q.value.trim().toLowerCase(),id=++request
 $('clear').hidden=!str
 let a=[example,...db].filter(f=>str.split(/\s+/).every(w=>(f.name+' '+f.brand+' '+f.code).toLowerCase().includes(w)))
 if(!str)return results([example,...db.slice(0,4)],'Try a product name, brand or barcode.')
 if(!live)return results(a,'Press Search or Enter to search Open Food Facts online.')
 results(a,'Searching Open Food Facts…')
 fetchProducts(str).then(data=>{
 if(id!==request)return
 for(let p of data.products||[data.product])if(p?.product_name&&!a.some(f=>f.code===p.code))a.push(product(p))
 results(a,a.length?'Check the pack details before comparing.':'No matches. Try a shorter name or scan the label.')
 }).catch(()=>{if(id===request)results(a,'Online search unavailable. Showing local matches only.')})
}
q.onfocus=q.oninput=()=>search()
$('search').onsubmit=e=>{e.preventDefault();search(true)}
$('clear').onclick=()=>{q.value='';q.focus();search()}
document.addEventListener('click',e=>{if(!e.target.closest('#find'))closeList()})
q.onkeydown=e=>{if(e.key==='Escape')closeList()}
function editor(f,scan=false,accept=null){
 const field=(n,id,v)=>'<label>'+n+'<div class=input><input type=number inputmode=decimal step=any min=0 id="'+id+'" value="'+(v??'')+'"></div></label>'
 modal(scan?'Scan label':'Product details',(scan?scannerMarkup():'')+
 '<label>Product name<div class=input><input id=fn value="'+esc(f.name)+'" placeholder="My product"></div></label><div class=fields>'+field('Pack price (£)','fp',f.price||'')+field('Pack size','fs',f.size||'')+'</div><div id=liquidWeight hidden>'+field('Net weight of liquid (g)','fm',f.mass||'')+'</div><div class=row>Nutrition per 100 <select aria-label="Pack unit" id=fu><option>g</option><option>ml</option></select></div><div class=fields>'+rows.map(([n],i)=>field(n+(i===7?' (kcal)':' (g)'),'v'+i,f.v[i])).join('')+'</div><p>Enter the pack price, pack size and at least one nutrient in grams. Leave unknown nutrients blank.</p><p id=error role=alert></p><button class=primary id=apply>Calculate</button>')
 if(accept)$('apply').textContent='Use in comparison'
 $('fu').value=f.unit
 const syncUnit=()=>$('liquidWeight').hidden=$('fu').value!=='ml'
 $('fu').onchange=syncUnit
 syncUnit()
 const resetError=()=>{
  $('body').querySelectorAll('[aria-invalid]').forEach(input=>{
   input.removeAttribute('aria-invalid')
   input.removeAttribute('aria-describedby')
  })
  $('error').textContent=''
 }
 const warn=(id,message)=>{
  const input=$(id),error=$('error')
  input.setAttribute('aria-invalid','true')
  input.setAttribute('aria-describedby','error')
  input.closest('label').after(error)
  error.textContent=message
  input.focus({preventScroll:true})
  input.scrollIntoView({block:'center'})
 }
 $('body').oninput=()=>{if($('error'))resetError()}
 $('apply').onclick=()=>{
  resetError()
  const price=+$('fp').value,size=+$('fs').value,unit=$('fu').value,mass=unit==='ml'?+$('fm').value:size
  if(!(price>0))return warn('fp','Enter the price of the whole pack in pounds, for example 2.50.')
  if(!(size>0))return warn('fs','Enter the whole pack size in '+unit+', using numbers only.')
  if(!(mass>0))return warn('fm','Enter the net weight in grams to split the price by weight.')
  const v=rows.map((_,i)=>$('v'+i).value===''?null:+$('v'+i).value)
  for(const [i,x] of v.entries()){
   const max=i===7?1000:100
   if($('v'+i).validity.badInput||x<0||x>max)return warn('v'+i,'Check '+rows[i][0].toLowerCase()+'. Enter 0 to '+max+(i===7?' kcal':' g')+' per 100 '+unit+' or leave blank.')
  }
  if(v.slice(0,7).every(x=>x==null))return warn('v0','Enter at least one nutrient in grams, such as protein or salt. Calories alone cannot give a weight split.')
  if(v[3]!=null&&v[4]>v[3])return warn('v4','Saturated fat cannot exceed total fat. Check both values.')
  if(v[2]!=null&&v[5]>v[2])return warn('v5','Sugars cannot exceed total carbohydrate. Check both values.')
  const product={name:$('fn').value.trim()||'My product',brand:scan?'Scanned label':'Custom product',unit,price,size,v}
  if(unit==='ml')product.mass=mass
  if(!parts(product)?.length)return warn('v0','The nutrients add up to more than the pack weighs. Check the decimal points and use the per 100 '+unit+' column.')
  if(accept){
   product.brand=f.brand||product.brand
   dlg.close()
   accept(product)
   return
  }
  show(product)
  dlg.close()
  $('breakdown').scrollIntoView({block:'start'})
 }
 if(scan)setupScan()
}
$('edit').onclick=()=>editor(food)
$('manual').onclick=()=>editor({name:'',unit:'g',v:[]})
$('scan').onclick=()=>editor({name:'',unit:'g',v:[]},true)
function parse(t,onlyPrice){
 t=t.toLowerCase().replace(/(\d),(\d)/g,'$1.$2')
 let price=t.match(/£\s*(\d+(?:\.\d{1,2})?)/)?.[1]||t.match(/\b(\d+)\s*p\b/)?.[1]/100||(onlyPrice&&t.match(/\b\d+\.\d\d\b/)?.[0])
 if(price)$('fp').value=price
 if(onlyPrice)return !!price
 let weight=t.match(/(?:net(?: weight| contents)?|pack size|weight)\s*[: ]*([\d.]+)\s*(kg|g|ml|l)\b/)||t.match(/^\s*(\d+(?:\.\d+)?)\s*(kg|g|ml|l)\s*$/m)
 if(weight)$('fs').value=+weight[1]*(['kg','l'].includes(weight[2])?1000:1)
 $('fu').value=/100\s*ml/.test(t)||['l','ml'].includes(weight?.[2])?'ml':'g'
 $('fu').onchange()
 const patterns=[/protein/,/fib[er]{2}/,/carb/,/\bfat/,/saturat/,/sugar/,/\bsalt/]
 for(let line of t.split('\n')){
 let kcal=line.match(/([\d.]+)\s*kcal/)
 if(kcal&&!$('v7').value)$('v7').value=kcal[1]
 patterns.forEach((re,i)=>{
 if(!re.test(line)||(i===3&&/saturat|trans/.test(line))||/unsaturat|added sugar/.test(line))return
 let m=line.slice(line.search(re)).match(/(\d+(?:\.\d+)?)\s*(mg|g)?/)
 if(m&&!line.includes('<')&&!$('v'+i).value)$('v'+i).value=+m[1]/(m[2]==='mg'?1000:1)
 })
 }
}
show(food)
$('about').onclick=$('story').onclick=()=>modal('About H4rmony Food',`
<div class="identity"><img src="h4rmony.png" width="112" height="112" alt="The H4rmony Project logo"><strong>See what you eat.<br>See what you pay.<br>See what nature pays.</strong></div>
<p>H4rmony Food is an app by <a href="https://theh4rmonyproject.org/" target="_blank" rel="noopener">The H4rmony Project</a>. We explore how the stories we tell shape our relationship with the living world.</p>
<p>A price tag tells part of a food’s story. Here you can see what a portion costs, what it contains and how much freshwater different foods take to produce.</p>
<p>We keep environmental averages separate from individual products. You decide which comparisons matter to you.</p>
<button class="primary" id="explain">How it works</button>`)
$('body').addEventListener('click',e=>{if(e.target.id==='explain')$('help').click()})

$('cite').onclick=()=>{
 const url=location.hostname.endsWith('.github.io')?location.origin+location.pathname:'https://theh4rmonyproject.org/'
 const reference='Vallego, J. (2026). H4rmony Food (Version 1.5) [Web application]. The H4rmony Project. '+url
 modal('Cite H4rmony Food',`
 <p>Created by <b>Jorge Vallego</b> for The H4rmony Project.</p>
 <label for="reference">Suggested reference</label>
 <textarea id="reference" rows="5" readonly>${esc(reference)}</textarea>
 <button class="primary" id="copyReference">Copy citation</button>
 <p id="copyResult" role="status"></p>
 <p>In-text citation <b>(Vallego, 2026)</b></p>`)
 const field=$('reference'),result=$('copyResult')
 $('copyReference').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(reference)
   result.textContent='Citation copied.'
  }catch{
   field.focus()
   field.select()
   result.textContent='Use Copy on the selected text to copy the citation.'
  }
 }
}
