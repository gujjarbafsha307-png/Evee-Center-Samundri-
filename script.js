document.addEventListener('DOMContentLoaded', function(){
	const cartCountEl = document.getElementById('cart-count');
	const buyButtons = document.querySelectorAll('.buy');
	const form = document.getElementById('contact-form');
	const formStatus = document.getElementById('form-status');
	let cart = 0;

	// show year
	const yearEl = document.getElementById('year');
	if(yearEl) yearEl.textContent = new Date().getFullYear();

	function updateCart(){
		cartCountEl.textContent = cart;
	}

	function showToast(msg){
		const t = document.createElement('div');
		t.className = 'toast';
		t.textContent = msg;
		document.body.appendChild(t);
		setTimeout(()=> t.remove(),2500);
	}

	buyButtons.forEach(btn=>{
		btn.addEventListener('click', ()=>{
			const id = btn.dataset.id || 'item';
			cart += 1;
			updateCart();
			showToast('Added to cart: ' + id.replace('-', ' '));
		})
	})

	if(form){
		form.addEventListener('submit', function(e){
			e.preventDefault();
			formStatus.textContent = '';
			const name = document.getElementById('name').value.trim();
			const email = document.getElementById('email').value.trim();
			const phone = document.getElementById('phone').value.trim();
			const address = document.getElementById('address').value.trim();
			const city = document.getElementById('city').value.trim();
			const msg = document.getElementById('message').value.trim();
			if(!name || !phone || !msg){
				formStatus.style.color = 'red';
				formStatus.textContent = 'Please fill all fields.';
				return;
			}
			if(phone.replace(/\D/g,'').length < 7){
				formStatus.style.color = 'red';
				formStatus.textContent = 'Please enter a valid phone number.';
				return;
			}
			if(email && !/^\S+@\S+\.\S+$/.test(email)){
				formStatus.style.color = 'red';
				formStatus.textContent = 'Please enter a valid email address.';
				return;
			}
			formStatus.style.color = 'green';
			formStatus.textContent = 'Sending enquiry...';
			setTimeout(()=>{
				formStatus.textContent = 'Enquiry sent — we will contact you soon.';
				form.reset();
			},900);
		})
	}

	// Add contact (vCard) generator
	const addContactBtn = document.getElementById('add-contact');
	if(addContactBtn){
		addContactBtn.addEventListener('click', ()=>{
			const name = document.getElementById('name').value.trim() || 'EVEE CENTER SAMUNDERI';
			const phone = document.getElementById('phone').value.trim() || '+923007263467';
			const email = document.getElementById('email').value.trim() || '';
			const address = document.getElementById('address').value.trim() || '';
			const city = document.getElementById('city').value.trim() || '';
			const vcardLines = [
				'BEGIN:VCARD',
				'VERSION:3.0',
				`FN:${name}`,
				`TEL;TYPE=WORK,VOICE:${phone}`,
			];
			if(email) vcardLines.push(`EMAIL;TYPE=INTERNET:${email}`);
			if(address || city) vcardLines.push(`ADR;TYPE=WORK:;;${address};;${city};;;`);
			vcardLines.push('ORG:EVEE CENTER SAMUNDERI');
			vcardLines.push('END:VCARD');
			const blob = new Blob([vcardLines.join('\r\n')], {type:'text/vcard'});
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = 'EVEE_CENTER_SAMUNDERI.vcf';
			document.body.appendChild(a);
			a.click();
			a.remove();
			URL.revokeObjectURL(url);
			showToast('Contact vCard downloaded');
		})
	}

	// Simple Three.js 3D animation
	try{
		const THREE_CDN = 'https://unpkg.com/three@0.152.2/build/three.min.js';
		const script = document.createElement('script');
		script.src = THREE_CDN;
		script.onload = ()=> initThree();
		document.head.appendChild(script);
	}catch(e){
		console.warn('Three.js load failed', e);
	}

	function initThree(){
		if(typeof THREE === 'undefined') return;
		const container = document.getElementById('threejs');
		if(!container) return;
		const w = container.clientWidth, h = container.clientHeight;
		const scene = new THREE.Scene();
		const camera = new THREE.PerspectiveCamera(45, w/h, 0.1, 1000);
		const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
		renderer.setSize(w,h);
		container.appendChild(renderer.domElement);

		// Build a simple scooter-like model from primitives
		function createWheel(){
			const geom = new THREE.CylinderGeometry(6,6,4,32);
			const mat = new THREE.MeshStandardMaterial({color:0x111111});
			const w = new THREE.Mesh(geom, mat);
			w.rotation.z = Math.PI/2;
			return w;
		}

		const scooter = new THREE.Group();
		const wheelA = createWheel(); wheelA.position.set(-14,-6,0);
		const wheelB = createWheel(); wheelB.position.set(14,-6,0);
		scooter.add(wheelA, wheelB);

		const bodyMat = new THREE.MeshStandardMaterial({color:0xffd400, metalness:0.3, roughness:0.6});
		const body = new THREE.Mesh(new THREE.BoxGeometry(40,6,12), bodyMat);
		body.position.set(0,0,0);
		scooter.add(body);

		const seat = new THREE.Mesh(new THREE.BoxGeometry(16,4,8), new THREE.MeshStandardMaterial({color:0x222222}));
		seat.position.set(0,6,0);
		scooter.add(seat);

		// simple handlebar
		const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.8,10,12), new THREE.MeshStandardMaterial({color:0x333333}));
		stem.position.set(12,6,0);
		stem.rotation.z = 0.2;
		scooter.add(stem);

		// small front plate with logo texture
		const loader = new THREE.TextureLoader();
		const logoUrl = encodeURI('assets/Screenshot 2026-08-19 133728.png');
		loader.load(logoUrl, function(tex){
			const pg = new THREE.PlaneGeometry(28,12);
			const pm = new THREE.MeshBasicMaterial({map:tex,transparent:true});
			const logoPlane = new THREE.Mesh(pg, pm);
			logoPlane.position.set(0,10,8);
			scene.add(logoPlane);
		});

		scooter.scale.set(1.6,1.6,1.6);
		scooter.position.set(0,-2,0);
		scene.add(scooter);
		const light = new THREE.DirectionalLight(0xffffff, 1);
		light.position.set(1,1,1);
		scene.add(light);
		const amb = new THREE.AmbientLight(0xffffff,0.4);
		scene.add(amb);
		camera.position.set(0,18,140);
		camera.lookAt(0,0,0);
		function animate(){
			requestAnimationFrame(animate);
			scooter.rotation.y += 0.01;
			scooter.position.y = -2 + Math.sin(Date.now()*0.002) * 0.8;
			renderer.render(scene, camera);
		}
		animate();
		// responsive
		window.addEventListener('resize', ()=>{
			const w2 = container.clientWidth, h2 = container.clientHeight;
			camera.aspect = w2/h2; camera.updateProjectionMatrix(); renderer.setSize(w2,h2);
		})
	}

	// Product modal interactions
	const productModal = document.getElementById('product-modal');
	const modalClose = document.getElementById('modal-close');
	const modalTitle = document.getElementById('modal-title');
	const modalBody = document.getElementById('modal-body');
	const modalCall = document.getElementById('modal-call');
	const modalAdd = document.getElementById('modal-add-contact');
	const goBuy = document.getElementById('go-buy');

	const products = {
		'evee-bite':{title:'Evee Bite',price:'₹39,999',range:'60 km',desc:'City commuter, quick charge'},
		'evee-scooty':{title:'Evee Scooty',price:'₹29,999',range:'50 km',desc:'Compact and nimble'},
		'evee-pro':{title:'Evee Pro',price:'₹59,999',range:'120 km',desc:'Extended range and extra power'},
	};

	function openProduct(id){
		const p = products[id] || {title:'Model',price:'N/A',range:'N/A',desc:''};
		modalTitle.textContent = p.title;
		modalBody.innerHTML = `<p>${p.desc}</p><p><strong>Range:</strong> ${p.range}</p><p><strong>Price:</strong> ${p.price}</p>`;
		productModal.setAttribute('aria-hidden','false');
	}

	modalClose.addEventListener('click', ()=> productModal.setAttribute('aria-hidden','true'));
	productModal.addEventListener('click', (e)=>{ if(e.target===productModal) productModal.setAttribute('aria-hidden','true') });

	// wire buy buttons to open modal with details
	buyButtons.forEach(btn=> btn.addEventListener('click', ()=> openProduct(btn.dataset.id || 'evee-bite')));
	if(goBuy) goBuy.addEventListener('click', ()=> openProduct('evee-scooty'));

// Cart logic
const openCartBtn = document.getElementById('open-cart');
const cartModal = document.getElementById('cart-modal');
const cartClose = document.getElementById('cart-close');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const clearCartBtn = document.getElementById('clear-cart');
const checkoutForm = document.getElementById('checkout-form');

let cart = JSON.parse(localStorage.getItem('evee_cart')||'[]');

function saveCart(){ localStorage.setItem('evee_cart', JSON.stringify(cart)); updateCartUI(); }

function addToCart(id){
 	const p = products[id];
 	if(!p) return;
 	cart.push({id:id,title:p.title,price:p.price});
 	saveCart();
 	showToast(p.title + ' added to cart');
}

// override previous buy buttons to add to cart
buyButtons.forEach(btn=> btn.addEventListener('click', ()=> addToCart(btn.dataset.id)));

function updateCartUI(){
 	const count = cart.length;
 	document.getElementById('cart-count').textContent = count;
 	cartItemsEl.innerHTML = '';
 	let total = 0;
 	cart.forEach((item, idx)=>{
 		const div = document.createElement('div');
 		div.style.display='flex'; div.style.justifyContent='space-between'; div.style.alignItems='center'; div.style.margin='0.4rem 0';
 		div.innerHTML = `<div>${item.title} <small style="color:#666">${item.price}</small></div><div><button class="btn" data-idx="${idx}">Remove</button></div>`;
 		cartItemsEl.appendChild(div);
 		const num = parseInt(item.price.replace(/[^0-9]/g,''))||0; total += num;
 	})
 	cartTotalEl.textContent = '₹'+(total.toLocaleString());
 	// attach remove handlers
 	cartItemsEl.querySelectorAll('button[data-idx]').forEach(b=> b.addEventListener('click', ()=>{
 		const i = parseInt(b.dataset.idx); cart.splice(i,1); saveCart();
 	}))
}

updateCartUI();

if(openCartBtn) openCartBtn.addEventListener('click', ()=> cartModal.setAttribute('aria-hidden','false'));
if(cartClose) cartClose.addEventListener('click', ()=> cartModal.setAttribute('aria-hidden','true'));
if(clearCartBtn) clearCartBtn.addEventListener('click', ()=>{ cart = []; saveCart(); showToast('Cart cleared'); });

checkoutForm && checkoutForm.addEventListener('submit', function(e){
 	e.preventDefault();
 	if(cart.length===0){ document.getElementById('order-status').textContent='Cart is empty.'; return; }
 	const name = document.getElementById('checkout-name').value.trim();
 	const phone = document.getElementById('checkout-phone').value.trim();
 	const addr = document.getElementById('checkout-address').value.trim();
 	if(!name || !phone){ document.getElementById('order-status').textContent='Name and phone required.'; return; }
 	// create order
 	const orderId = 'EVEE-'+Date.now();
 	const order = {id:orderId,items:cart,customer:{name,phone,addr},total:cartTotalEl.textContent,created: new Date().toISOString()};
 	// generate receipt and download
 	const lines = [];
 	lines.push('Order ID: '+order.id);
 	lines.push('Name: '+name);
 	lines.push('Phone: '+phone);
 	lines.push('Address: '+addr);
 	lines.push('Items:');
 	order.items.forEach(it=> lines.push('- '+it.title+' '+it.price));
 	lines.push('Total: '+order.total);
 	const blob = new Blob([lines.join('\r\n')], {type:'text/plain'});
 	const url = URL.createObjectURL(blob);
 	const a = document.createElement('a'); a.href=url; a.download = order.id + '.txt'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
 	// clear cart
 	cart = []; saveCart();
 	document.getElementById('order-status').textContent = 'Order placed. We will contact you at '+phone+' or call '+modalCall.href.replace('tel:','');
});

	// modal add-contact uses same vCard download
	if(modalAdd){
		modalAdd.addEventListener('click', ()=>{
			const p = {name: modalTitle.textContent, phone:'+923007263467'};
			const vcard = ['BEGIN:VCARD','VERSION:3.0',`FN:${p.name}`,`TEL;TYPE=WORK,VOICE:${p.phone}`,'END:VCARD'].join('\r\n');
			const blob = new Blob([vcard],{type:'text/vcard'});
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a'); a.href = url; a.download = `${p.name.replace(/\s+/g,'_')}.vcf`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
			showToast('Contact vCard downloaded');
		})
	}

	// Search feature
	const searchInput = document.getElementById('search');

	if(searchInput){
	 	searchInput.addEventListener('input', ()=>{
	 		const q = searchInput.value.toLowerCase().trim();
	 		document.querySelectorAll('.product-grid .card').forEach(card=>{
	 			const title = (card.querySelector('h4') && card.querySelector('h4').textContent || '').toLowerCase();
	 			const desc = (card.querySelector('.muted') && card.querySelector('.muted').textContent || '').toLowerCase();
	 			const id = (card.querySelector('.buy') && card.querySelector('.buy').dataset.id || '').toLowerCase();
	 			const match = title.includes(q) || desc.includes(q) || id.includes(q);
	 			card.style.display = (q === '' || match) ? '' : 'none';
	 		})
	 	})
	}

	// Authentication (very simple, client-side localStorage)
	const loginBtn = document.getElementById('login-btn');
	const registerBtn = document.getElementById('register-btn');
	const authModal = document.getElementById('auth-modal');
	const authClose = document.getElementById('auth-close');
	const showLogin = document.getElementById('show-login');
	const showRegister = document.getElementById('show-register');
	const loginForm = document.getElementById('login-form');
	const registerForm = document.getElementById('register-form');
	const userGreet = document.getElementById('user-greet');

	function showAuth(){ authModal.setAttribute('aria-hidden','false'); }
	function hideAuth(){ authModal.setAttribute('aria-hidden','true'); }
	if(loginBtn) loginBtn.addEventListener('click', showAuth);
	if(registerBtn) registerBtn.addEventListener('click', showAuth);
	if(authClose) authClose.addEventListener('click', hideAuth);
	if(showLogin) showLogin.addEventListener('click', ()=>{ loginForm.style.display='block'; registerForm.style.display='none'; });
	if(showRegister) showRegister.addEventListener('click', ()=>{ loginForm.style.display='none'; registerForm.style.display='block'; });

	registerForm.addEventListener('submit', function(e){
		e.preventDefault();
		const name = document.getElementById('reg-name').value.trim();
		const email = document.getElementById('reg-email').value.trim();
		const pass = document.getElementById('reg-pass').value;
		if(!email || !pass) return showToast('Enter email and password');
		localStorage.setItem('evee_user', JSON.stringify({name,email,pass}));
		showToast('Registered — you are logged in');
		hideAuth();
		setUser(name||email);
	});

	loginForm.addEventListener('submit', function(e){
		e.preventDefault();
		const email = document.getElementById('login-email').value.trim();
		const pass = document.getElementById('login-pass').value;
		const stored = JSON.parse(localStorage.getItem('evee_user')||'null');
		if(stored && stored.email===email && stored.pass===pass){ setUser(stored.name||stored.email); hideAuth(); showToast('Logged in'); }
		else showToast('Invalid credentials');
	});

	function setUser(name){
		if(!name) return;
		userGreet.style.display='inline-block'; userGreet.textContent = 'Hi, '+name; loginBtn.style.display='none'; registerBtn.style.display='none';
	}
	// restore
	const storedUser = JSON.parse(localStorage.getItem('evee_user')||'null'); if(storedUser) setUser(storedUser.name||storedUser.email);
});

