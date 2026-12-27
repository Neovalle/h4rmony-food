const withdrawals={"Apples": 180.1, "Bananas": 114.5, "Barley": 17.1, "Beef (beef herd)": 1451.2, "Beef (dairy herd)": 2714.3, "Beet Sugar": 217.7, "Berries & Grapes": 419.6, "Brassicas": 119.4, "Cane Sugar": 620.1, "Cassava": 0.0, "Cheese": 5605.2, "Citrus Fruit": 82.7, "Coffee": 25.9, "Dark Chocolate": 540.6, "Eggs": 577.7, "Fish (farmed)": 3691.3, "Groundnuts": 1852.3, "Lamb & Mutton": 1802.8, "Maize": 215.7, "Milk": 628.2, "Nuts": 4133.8, "Oatmeal": 482.4, "Onions & Leeks": 14.3, "Other Fruit": 153.5, "Other Pulses": 435.7, "Other Vegetables": 102.5, "Peas": 396.6, "Pig Meat": 1795.8, "Potatoes": 59.1, "Poultry Meat": 660.0, "Prawns (farmed)": 3515.4, "Rice": 2248.4, "Root Vegetables": 28.4, "Soy milk": 27.8, "Tofu": 148.6, "Tomatoes": 369.8, "Wheat & Rye": 647.5, "Wine": 78.9}
const factors={"Apples": 0.43, "Bananas": 0.86, "Barley": 1.18, "Beef (beef herd)": 99.48, "Beef (dairy herd)": 33.3, "Beet Sugar": 1.81, "Berries & Grapes": 1.53, "Brassicas": 0.51, "Cane Sugar": 3.2, "Cassava": 1.32, "Cheese": 23.88, "Citrus Fruit": 0.39, "Coffee": 28.53, "Dark Chocolate": 46.65, "Eggs": 4.67, "Fish (farmed)": 13.63, "Groundnuts": 3.23, "Lamb & Mutton": 39.72, "Maize": 1.7, "Milk": 3.15, "Nuts": 0.43, "Oatmeal": 2.48, "Onions & Leeks": 0.5, "Other Fruit": 1.05, "Other Pulses": 1.79, "Other Vegetables": 0.53, "Peas": 0.98, "Pig Meat": 12.31, "Potatoes": 0.46, "Poultry Meat": 9.87, "Prawns (farmed)": 26.87, "Rice": 4.45, "Root Vegetables": 0.43, "Soy milk": 0.98, "Tofu": 3.16, "Tomatoes": 2.09, "Wheat & Rye": 1.57, "Wine": 1.79, "Peanut butter": 3.705}
function parts(f){
 const [p,fi,c,fat,sat,su,salt]=f.v,m=f.unit==='ml'?f.mass:f.size
 if(!(m>0&&f.size>0))return null
 if((sat!=null&&fat!=null&&sat>fat)||(su!=null&&c!=null&&su>c))return []
 const entries=[[0,p],[1,fi],[3,fat==null?null:fat-(sat??0),sat==null?'Total fat':'Other fat'],[4,sat],[2,c==null?null:c-(su??0),su==null?'Total carbohydrate':'Other carbs'],[5,su],[6,salt]]
 const out=entries.filter(a=>a[1]!=null).map(([i,v,label])=>[i,v*f.size/100,label])
 let left=m-out.reduce((a,r)=>a+r[1],0)
 if(left< -1e-7)return []
 out.push([8,Math.max(0,left),'Remainder'])
 return out.map(([i,g,l])=>[i,g,l,g/m*100])
}
function shareText(n){
 if(n>0&&n<.01)return '&lt;0.01p'
 return n>=100&&Math.abs(n-Math.round(n))<1e-7?'£'+(n/100).toFixed(2):fmt(+n.toFixed(2))+'p'
}
function renderSplit(f){
 const a=parts(f)
 $('summary').innerHTML=''
 $('note').textContent='The price is split by weight. The remainder includes water and unlisted components. Values are rounded.'
 if(!a?.length){
 $('table').innerHTML='<p>'+(a?'The listed amounts exceed the pack weight or overlap. Check the values in Edit details.':'Enter the pack size and net weight to see the price split.')+'</p>'
 return
 }
 if(!(f.price>0))$('note').textContent='Enter the pack price to see how much goes to each component.'
 const max=Math.max(...a.map(r=>r[3]))
 const weight=g=>(g>0&&g<0.001?'&lt;0.001':fmt(g))+' g'
 $('table').innerHTML='<div class="tr packHead"><span>Component</span><em hidden></em><span>In pack</span><span>Price share</span></div>'+a.map(([i,g,name,x])=>{
 const [label,,ic,col]=rows[i]||['','','box','#80928b']
 return '<div class=tr><strong><b style="color:'+col+'">'+icon(ic)+'</b>'+(name||label)+'</strong><em><span style="background:'+col+';width:'+100*x/max+'%"></span></em><span>'+weight(g)+'</span><span>'+(f.price>0?shareText(f.price*x):'—')+'</span></div>'
 }).join('')
 $('summary').innerHTML='<div class="tr packSum"><strong>Pack total</strong><em hidden></em><span>'+weight(f.unit==='ml'?f.mass:f.size)+'</span><span>'+(f.price>0?'£'+f.price.toFixed(2):'—')+'</span></div>'
}
