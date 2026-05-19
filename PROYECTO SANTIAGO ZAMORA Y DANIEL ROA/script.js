document.addEventListener('DOMContentLoaded', () => {
	const cartLink = document.getElementById('cart-link');
	const cartModal = document.getElementById('cart-modal');
	const closeCartBtn = document.querySelector('.close-cart');
	const cartItemsList = document.querySelector('.cart-items');
	const cartTotalEl = document.querySelector('.cart-total');
	const clearCartBtn = document.querySelector('.clear-cart');
	const checkoutBtn = document.querySelector('.checkout');
	const searchInput = document.getElementById('search-input');
	const searchBtn = document.getElementById('search-btn');
	const searchMessage = document.getElementById('search-message');
	const offersLink = document.getElementById('offers-link');
	const homeLink = document.getElementById('home-link');
	const consoleButtons = document.querySelectorAll('.console-options button');
	const selectedConsoleName = document.getElementById('selected-console-name');
	const consoleLabels = { ps5: 'PS5', playstation: 'PlayStation', xbox: 'Xbox', switch: 'Nintendo Switch', pc: 'PC', mobile: 'Mobile', wiiu: 'Wii U' };
	let selectedConsole = localStorage.getItem('selectedConsole') || '';
	if(selectedConsole === 'ps5') selectedConsole = 'playstation';
	const allCards = Array.from(document.querySelectorAll('.card'));

	let cart = JSON.parse(localStorage.getItem('cart')) || [];

	function saveCart(){
		localStorage.setItem('cart', JSON.stringify(cart));
		updateCartCount();
	}

	function cardMatchesConsole(card){
		if(!selectedConsole) return true;
		const consoles = (card.dataset.consoles || '').split(',').map(s => s.trim());
		return consoles.includes(selectedConsole);
	}

	function updateConsoleSelectionUI(){
		consoleButtons.forEach(btn => {
			if(btn.dataset.console === selectedConsole){
				btn.classList.add('active');
			} else {
				btn.classList.remove('active');
			}
		});
		if(selectedConsoleName){
			selectedConsoleName.textContent = selectedConsole ? consoleLabels[selectedConsole] || selectedConsole.toUpperCase() : 'Todas';
		}
	}

	function setConsole(platform){
		selectedConsole = platform;
		localStorage.setItem('selectedConsole', platform);
		updateConsoleSelectionUI();
		showAllCards();
		if(searchMessage){
			searchMessage.textContent = platform ? `Mostrando juegos para ${consoleLabels[platform] || platform.toUpperCase()}` : '';
		}
	}

	function updateCartCount(){
		if(!cartLink) return;
		cartLink.textContent = `Carrito (${cart.length})`;
	}

	function formatPrice(str){
		if(!str) return 0;
		if(str.toLowerCase().includes('gratis')) return 0;
		const num = parseFloat(str.replace(/[^0-9.,]/g,'').replace(',','.'));
		return isNaN(num)?0:num;
	}

	function renderCart(){
		cartItemsList.innerHTML = '';
		let total = 0;
		cart.forEach((item, idx) => {
			const li = document.createElement('li');
			li.className = 'cart-item';
			li.innerHTML = `<span class="name">${item.name}</span><span class="price">$${item.price.toFixed(2)}</span><button class="remove-item" data-index="${idx}">Eliminar</button>`;
			cartItemsList.appendChild(li);
			total += item.price;
		});
		cartTotalEl.textContent = `Total: $${total.toFixed(2)}`;
	}

	function showAllCards(){
		allCards.forEach(c => {
			c.style.display = cardMatchesConsole(c) ? '' : 'none';
		});
		if(searchMessage){
			searchMessage.textContent = selectedConsole ? `Mostrando juegos para ${consoleLabels[selectedConsole] || selectedConsole.toUpperCase()}` : '';
		}
	}

	function filterOffers(){
		allCards.forEach(c => {
			c.style.display = c.classList.contains('offer') && cardMatchesConsole(c) ? '' : 'none';
		});
		if(searchMessage) searchMessage.textContent = selectedConsole ? `Mostrando ofertas para ${consoleLabels[selectedConsole] || selectedConsole.toUpperCase()}` : 'Mostrando solo ofertas';
	}

	function doSearch(){
		const q = (searchInput.value || '').trim().toLowerCase();
		const cards = allCards;
		if(!q){
			showAllCards();
			return;
		}
		let visible = 0;
		cards.forEach(c=>{
			const title = (c.querySelector('h3')?.textContent||'').toLowerCase();
			const desc = (c.querySelector('p')?.textContent||'').toLowerCase();
			if(title.includes(q) || desc.includes(q)){
				c.style.display = cardMatchesConsole(c) ? '' : 'none';
				if(cardMatchesConsole(c)) visible++;
			} else {
				c.style.display='none';
			}
		});
		if(searchMessage){
			searchMessage.textContent = visible === 0 ? `No se encontraron resultados para "${q}"` : `${visible} resultado(s)`;
		}
	}

	searchBtn.addEventListener('click', (e)=>{ e.preventDefault(); doSearch(); });
	searchInput.addEventListener('keyup', (e)=>{ if(e.key === 'Enter') doSearch(); if(!searchInput.value) showAllCards(); });

	if(offersLink){
		offersLink.addEventListener('click', (e)=>{
			e.preventDefault();
			filterOffers();
		});
	}

	if(homeLink){
		homeLink.addEventListener('click', (e)=>{
			e.preventDefault();
			setConsole('');
		});
	}

	consoleButtons.forEach(btn => {
		btn.addEventListener('click', () => setConsole(btn.dataset.console));
	});

	updateConsoleSelectionUI();
	showAllCards();

	// Attach add-to-cart listeners
	document.querySelectorAll('.card button').forEach(btn => {
		btn.dataset.orig = btn.textContent;
		btn.addEventListener('click', (e) => {
			const card = e.target.closest('.card');
			const name = card.querySelector('h3').textContent.trim();
			const priceText = card.querySelector('.price').textContent.trim();
			const price = formatPrice(priceText);
			cart.push({name, price});
			saveCart();
			// feedback
			e.target.textContent = 'Añadido';
			setTimeout(()=> e.target.textContent = e.target.dataset.orig, 900);
		});
	});

	// Open cart
	cartLink.addEventListener('click', (e) => {
		e.preventDefault();
		renderCart();
		cartModal.classList.remove('hidden');
		cartModal.setAttribute('aria-hidden','false');
	});

	// Close cart
	closeCartBtn.addEventListener('click', ()=>{
		cartModal.classList.add('hidden');
		cartModal.setAttribute('aria-hidden','true');
	});
	cartModal.addEventListener('click', (e)=>{ if(e.target === cartModal){ cartModal.classList.add('hidden'); cartModal.setAttribute('aria-hidden','true'); } });

	// Remove item
	cartItemsList.addEventListener('click', (e)=>{
		if(e.target.classList.contains('remove-item')){
			const idx = parseInt(e.target.dataset.index,10);
			cart.splice(idx,1);
			saveCart();
			renderCart();
		}
	});

	clearCartBtn.addEventListener('click', ()=>{
		if(!confirm('¿Vaciar el carrito?')) return;
		cart = [];
		saveCart();
		renderCart();
	});

	checkoutBtn.addEventListener('click', ()=>{
		if(cart.length === 0){ alert('El carrito está vacío.'); return; }
		const total = cart.reduce((s,i)=>s+i.price,0).toFixed(2);
		alert(`Gracias por tu compra. Total: $${total}`);
		cart = [];
		saveCart();
		renderCart();
		cartModal.classList.add('hidden');
	});

	updateCartCount();
});