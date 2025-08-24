(function(){
	const navToggle=document.querySelector('.nav-toggle');
	const navMenu=document.getElementById('nav-menu');
	if(navToggle&&navMenu){
		navToggle.addEventListener('click',()=>{
			const expanded=navToggle.getAttribute('aria-expanded')==='true';
			navToggle.setAttribute('aria-expanded',String(!expanded));
			navMenu.setAttribute('aria-expanded',String(!expanded));
		});
	}
	const yearEl=document.getElementById('year');
	if(yearEl){yearEl.textContent=String(new Date().getFullYear());}

	const cartKey='bean_boutique_cart_v1';
	function getCart(){
		try{ return JSON.parse(localStorage.getItem(cartKey)||'[]'); }catch{ return []; }
	}
	function setCart(items){
		localStorage.setItem(cartKey,JSON.stringify(items));
		updateCartCount();
	}
	function updateCartCount(){
		const countEl=document.querySelector('.cart-count');
		if(!countEl) return;
		const total=getCart().reduce((sum,i)=>sum+i.quantity,0);
		countEl.textContent=String(total);
	}
	function addToCart(product){
		const items=getCart();
		const idx=items.findIndex(i=>i.id===product.id);
		if(idx>=0){ items[idx].quantity+=1; }
		else{ items.push({id:product.id,name:product.name,price:product.price,image:product.image,quantity:1}); }
		setCart(items);
	}
	function removeFromCart(id){
		setCart(getCart().filter(i=>i.id!==id));
	}
	function changeQty(id,delta){
		const items=getCart();
		const item=items.find(i=>i.id===id);
		if(!item) return;
		item.quantity=Math.max(1,item.quantity+delta);
		setCart(items);
	}
	window.BeanBoutique={addToCart,removeFromCart,changeQty};

	async function loadProducts(){
		try{
			const res=await fetch('/bean-boutique/data/products.json');
			if(!res.ok) throw new Error('Failed to load products');
			return await res.json();
		}catch(e){
			console.error(e);
			return [];
		}
	}

	async function renderFeatured(){
		const container=document.getElementById('featured-list');
		if(!container) return;
		const products=await loadProducts();
		const featured=products.filter(p=>p.featured).slice(0,4);
		container.innerHTML=featured.map(p=>productCardHTML(p)).join('');
		bindCardButtons(container,products);
	}

	async function renderCatalog(){
		const list=document.getElementById('product-list');
		if(!list) return;
		let products=await loadProducts();
		const sort=document.getElementById('sort');
		function applySort(){
			const val=sort.value;
			products=[...products];
			if(val==='price-asc') products.sort((a,b)=>a.price-b.price);
			else if(val==='price-desc') products.sort((a,b)=>b.price-a.price);
			list.innerHTML=products.map(p=>productCardHTML(p)).join('');
			bindCardButtons(list,products);
		}
		sort?.addEventListener('change',applySort);
		applySort();
	}

	function productCardHTML(p){
		return `
		<article class="product-card" data-id="${p.id}">
			<img src="${p.image}" alt="${p.name}"/>
			<div class="content">
				<h3>${p.name}</h3>
				<p class="muted">${p.origin} • ${p.roast}</p>
				<div class="price">
					<strong>$${p.price.toFixed(2)}</strong>
					<button class="btn btn-primary add">Add</button>
				</div>
			</div>
		</article>`;
	}
	function bindCardButtons(root,products){
		root.querySelectorAll('.product-card .add').forEach(btn=>{
			btn.addEventListener('click',()=>{
				const id=btn.closest('.product-card').getAttribute('data-id');
				const product=products.find(p=>String(p.id)===String(id));
				if(product) addToCart(product);
			});
		});
	}

	function renderCart(){
		const itemsRoot=document.getElementById('cart-items');
		if(!itemsRoot) return;
		const items=getCart();
		if(items.length===0){ itemsRoot.innerHTML='<p>Your cart is empty.</p>'; }
		else{
			itemsRoot.innerHTML=items.map(i=>`
				<div class="cart-item" data-id="${i.id}">
					<img src="${i.image}" alt="${i.name}"/>
					<div>
						<strong>${i.name}</strong>
						<div class="qty">
							<button class="dec">−</button>
							<span>Qty ${i.quantity}</span>
							<button class="inc">+</button>
						</div>
					</div>
					<div>
						<strong>$${(i.price*i.quantity).toFixed(2)}</strong>
						<button class="remove btn">Remove</button>
					</div>
				</div>
			`).join('');
			itemsRoot.querySelectorAll('.inc').forEach(b=>b.addEventListener('click',()=>{
				const id=b.closest('.cart-item').getAttribute('data-id');
				changeQty(id,1); renderCart();
			}));
			itemsRoot.querySelectorAll('.dec').forEach(b=>b.addEventListener('click',()=>{
				const id=b.closest('.cart-item').getAttribute('data-id');
				changeQty(id,-1); renderCart();
			}));
			itemsRoot.querySelectorAll('.remove').forEach(b=>b.addEventListener('click',()=>{
				const id=b.closest('.cart-item').getAttribute('data-id');
				removeFromCart(id); renderCart();
			}));
		}
		updateTotals();
	}
	function updateTotals(){
		const items=getCart();
		const subtotal=items.reduce((s,i)=>s+i.price*i.quantity,0);
		const subtotalEl=document.getElementById('subtotal');
		const totalEl=document.getElementById('total');
		if(subtotalEl) subtotalEl.textContent=`$${subtotal.toFixed(2)}`;
		if(totalEl) totalEl.textContent=`$${subtotal.toFixed(2)}`;
	}

	document.addEventListener('DOMContentLoaded',()=>{
		renderFeatured();
		renderCatalog();
		renderCart();
		updateCartCount();
		const checkout=document.getElementById('checkout-btn');
		const status=document.getElementById('checkout-status');
		checkout?.addEventListener('click',()=>{
			if(status){status.textContent='Processing...';}
			setTimeout(()=>{ if(status){ status.textContent='Checkout complete (demo).'; } setCart([]); renderCart(); },800);
		});

		const contactForm=document.getElementById('contact-form');
		const contactStatus=document.getElementById('contact-status');
		contactForm?.addEventListener('submit',(e)=>{
			e.preventDefault();
			if(contactStatus){contactStatus.textContent='Thanks! We will reply soon.'}
		});
	});
})();