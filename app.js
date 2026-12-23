const $=id=>document.getElementById(id), paths={search:'M18 18l4 4M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0',heart:'M12 21S2 15 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13Z',orders:'M5 2h14v20l-4-2-3 2-3-2-4 2ZM9 8h6M9 13h6',bag:'M4 7h16l1 15H3ZM8 9V6a4 4 0 0 1 8 0v3',pin:'M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0'};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[n]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon))
const R=[
['Dum House','Biryani',4.7,28,'Hyderabadi chicken biryani|279|0','Paneer dum biryani|229|1','Mutton biryani|349|0','Vegetable pulao|179|1'],
['Forno Pizza','Pizza',4.6,24,'Classic Margherita|249|1','Farmhouse pizza|319|1','Pepperoni pizza|369|0','Garlic bread|109|1'],
['Bun Theory','Burgers',4.5,18,'Double chicken burger|229|0','Crispy veggie burger|149|1','Paneer burger|189|1','Peri peri fries|99|1'],
['Tiffin Corner','South Indian',4.8,16,'Ghee idli|99|1','Masala dosa|139|1','Medu vada|89|1','Filter coffee|59|1'],
['Noodle District','Noodles',4.4,26,'Chicken ramen|329|0','Veg hakka noodles|199|1','Egg noodles|219|0','Veg momos|159|1'],
['Cocoa Club','Desserts',4.8,21,'Eggless chocolate cake|299|1','Fudge brownie|149|1','Vanilla ice cream|99|1','Chocolate mousse|169|1'],
['Tandoor Table','North Indian',4.6,29,'Butter chicken|329|0','Paneer tikka masala|259|1','Dal makhani|209|1','Butter naan|55|1'],
['Green Spoon','Healthy',4.3,19,'Rainbow salad|219|1','Chickpea bowl|199|1','Avocado toast|239|1','Fresh lime soda|79|1'],
['Slice Society','Pizza',4.2,33,'Mushroom pizza|289|1','Pesto pizza|349|1','Corn cheese pizza|279|1','Cheesy garlic bread|139|1'],
['Chai Bazaar','Snacks',4.5,15,'Punjabi samosa pair|85|1','Masala chai|45|1','Kachori|69|1','Aloo tikki chaat|119|1']
].map(([name,type,rating,time,...items],id)=>({name,type,rating,time,id,items:items.map(s=>{let [n,p,v]=s.split('|');return {n,p:+p,v:+v}})}))
let state=JSON.parse(localStorage.getItem('zaika1')||'null')||{area:'Hyderabad',saved:[],shop:0,cart:{},orders:[]}, filters=new Set(),cat='',sort='Popular',timer
const save=()=>localStorage.setItem('zaika1',JSON.stringify(state)),num=()=>Object.values(state.cart).reduce((a,b)=>a+b,0),money=n=>'₹'+n.toLocaleString('en-IN'),refresh=()=>{$('count').textContent=num();save()}
function reset(){filters.clear();cat='';sort='Popular';$('q').value='';render()}
function toggle(f){filters.has(f)?filters.delete(f):filters.add(f);render()}
function choose(i){cat=cat===R[i].type?'':R[i].type;render()}
function favorite(i){state.saved=state.saved.includes(i)?state.saved.filter(j=>j!==i):[...state.saved,i];save();render()}
function render(){
refresh();let q=$('q').value.trim().toLowerCase(),saved=filters.has('saved'),active=q||cat||filters.size||sort!=='Popular'
$('location').innerHTML=icon('pin')+' '+state.area+' ⌄';$('fav').classList.toggle('saved',saved)
$('hero').hidden=!!active||!!state.orders.length;$('discover').hidden=!!q||saved;$('clear').hidden=!active
$('cats').innerHTML=R.filter(r=>r.id!==8).map(r=>'<button class="'+(cat===r.type?'active':'')+'" onclick="choose('+r.id+')"><img alt="" src="'+r.id+'.jpg">'+r.type+'</button>').join('')
$('filterTitle').textContent=saved?'Saved restaurants':q?'Search results':(cat||'Restaurants')+' in '+state.area
$('tools').innerHTML=['Pure veg','Rating 4.5+','Under 25 min','Under ₹200'].map(f=>`<button class="chip ${filters.has(f)?'on':''}" onclick="toggle('${f}')">${f}</button>`).join('')+'<select aria-label="Sort restaurants" onchange="sort=this.value;render()">'+['Popular','Top rated','Fastest','Lowest price'].map(f=>'<option '+(f===sort?'selected':'')+'>'+f+'</option>').join('')+'</select>'
const low=r=>Math.min(...r.items.map(m=>m.p))
let list=R.filter(r=>(!saved||state.saved.includes(r.id))&&(!cat||cat===r.type)&&[r.name,r.type,...r.items.map(m=>m.n)].join(' ').toLowerCase().includes(q)&&(!filters.has('Pure veg')||r.items.every(m=>m.v))&&(!filters.has('Rating 4.5+')||r.rating>=4.5)&&(!filters.has('Under 25 min')||r.time<25)&&(!filters.has('Under ₹200')||low(r)<200))
list.sort((a,b)=>sort==='Fastest'?a.time-b.time:sort==='Top rated'?b.rating-a.rating:sort==='Lowest price'?low(a)-low(b):a.id-b.id)
$('grid').innerHTML=list.map(({name,type,time,id,rating})=>`<div class=card><button onclick="menu(${id})"><span class=photo style="background-image:url(${id}.jpg)"><b>${time}–${time+5} min</b></span><span class=row>${name}<span class=stars>★ ${rating}</span></span><span class=meta>${type} · From ${money(low(R[id]))}</span></button><button aria-label="Save ${name}" aria-pressed="${state.saved.includes(id)}" class="heart ${state.saved.includes(id)?'saved':''}" onclick="favorite(${id})">${icon('heart')}</button></div>`).join('')||'<div class=empty>No restaurants here yet.<br><button class=link onclick="reset()">Browse all restaurants</button></div>'
}
const drawer=$('drawer'),panel=$('panel')
drawer.addEventListener('click',e=>{if(e.clientX<drawer.getBoundingClientRect().left)drawer.close()})
drawer.onclose=()=>clearInterval(timer)
function show(html){clearInterval(timer);panel.innerHTML=html;if(!drawer.open)drawer.showModal();drawer.scrollTop=0}
function areaDialog(){show('<h2>Delivery city</h2><p>Explore the demo menu in your city.</p>'+['Hyderabad','Bengaluru','Mumbai','Delhi','Chennai','Visakhapatnam'].map(c=>`<button class="line wide" onclick="state.area='${c}';render();drawer.close()">${c} ${c===state.area?'✓':''}</button>`).join(''))}
function item(i,j,cart=false){let m=R[i].items[j],n=state.shop===i?state.cart[j]:0;return `<div class=line><div><strong>${m.n}</strong><small>${m.v?'Veg':'Non-veg'} · ${money(m.p)}${cart?' × '+n+' = '+money(m.p*n):''}</small></div><span class=step>${n?`<button aria-label="Remove one" onclick="change(${i},${j},-1,${cart})">−</button>${n}`:''}<button aria-label="Add ${m.n}" onclick="change(${i},${j},1,${cart})">${n?'+':'ADD +'}</button></span></div>`}
function menu(i){let r=R[i];show(`<h2>${r.name}</h2><p>${r.type} · ★ ${r.rating} · ${r.time}–${r.time+5} min</p><img class=cover src="${i}.jpg" alt="${r.type}"><h3>Menu</h3>${r.items.map((_,j)=>item(i,j)).join('')}${num()?'<button class="cta wide" onclick="basket()">View cart ('+num()+')</button>':''}`)}
function change(i,j,d,cart){if(num()&&i!==state.shop){if(!confirm('Replace your cart from '+R[state.shop].name+' with this order?'))return;state.cart={}}state.shop=i;state.cart[j]=(state.cart[j]||0)+d;if(!state.cart[j])delete state.cart[j];refresh();let y=drawer.scrollTop;cart?basket():menu(i);drawer.scrollTop=y}
function bill(){let subtotal=Object.entries(state.cart).reduce((s,[j,n])=>s+R[state.shop].items[j].p*n,0),off=!state.orders.length&&subtotal>199?Math.min(120,Math.floor(subtotal/2)):0;return {subtotal,off,total:subtotal-off+29}}
function basket(){if(!num())return show('<h2>Your cart is empty</h2><button class="cta wide" onclick="drawer.close();reset()">Browse restaurants</button>');let {subtotal,off,total}=bill();show(`<h2>Your cart</h2><button class=link onclick="menu(${state.shop})">${R[state.shop].name} · Add more</button>${Object.keys(state.cart).map(j=>item(state.shop,j,true)).join('')}<div class=bill><div class=row>Subtotal <b>${money(subtotal)}</b></div><div class=row>Delivery <b>₹29</b></div>${off?'<div class="row done">First order offer <b>−'+money(off)+'</b></div>':''}<div class=row>Total <b>${money(total)}</b></div></div><button class="cta wide" onclick="checkout()">Checkout</button>`)}
function checkout(){show(`<h2>Checkout</h2><p>${R[state.shop].name} · ${state.area}</p><form onsubmit="place(event)"><label>Delivery address<input class=field required minlength=5 pattern=".*\\S.*" placeholder="Use a sample street address"></label><h3>Cash on delivery · Demo</h3><p>No payment or real delivery. Your address stays in this form.</p><button class="cta wide">Place demo order · ${money(bill().total)}</button></form><button class="wide link" onclick="basket()">Back to cart</button>`)}
function place(e){e.preventDefault();if(!num())return;state.orders.unshift({shop:state.shop,city:state.area,cart:state.cart,total:bill().total,start:Date.now()});state.cart={};render();track(0)}
const stages=['Order received','Preparing food','Out for delivery','Delivered'],stage=o=>Math.min(3,Math.floor((Date.now()-o.start)/10000))
function track(i){let o=state.orders[i];show('');function update(){let n=stage(o);panel.innerHTML=`<h2>${stages[n]}</h2><p>${R[o.shop].name} · ${o.city}</p><p class=meta>Simulated tracking · 30-second demo</p><progress max=4 value=${n+1}></progress>${stages.map((s,j)=>'<p class="'+(j<=n?'done':'meta')+'">'+(j<=n?'✓ ':'○ ')+s+'</p>').join('')}<h3>Order summary</h3>${Object.entries(o.cart).map(([j,v])=>'<p>'+v+' × '+R[o.shop].items[j].n+'</p>').join('')}<b>Total ${money(o.total)}</b><button class="wide cta" onclick="historyPanel()">All orders</button>`;if(n===3)clearInterval(timer)}timer=setInterval(update,1000);update()}
function historyPanel(){show('<h2>My orders</h2>'+(state.orders.map((o,i)=>`<div class=line><div><b>${R[o.shop].name}</b><small>${new Date(o.start).toLocaleDateString()} · ${money(o.total)} · ${stages[stage(o)]}</small><button class=link onclick="track(${i})">View details</button></div><button class=chip onclick="again(${i})">Reorder</button></div>`).join('')||'<p>No orders yet. Your demo orders will appear here.</p>'))}
function again(i){if(num()&&!confirm('Replace your current cart?'))return;let o=state.orders[i];state.shop=o.shop;state.area=o.city;state.cart={...o.cart};render();basket()}
render()
