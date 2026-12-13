// Adaptadores de los bocetos. La navegación, los precios y el carrito son de storefront.js.
(() => {
  const {icon, families, displayFamily, wholesale, price, isPoster} = propuestasCEA;
  const menu = siteHeader.querySelector('.menu');
  const menuState = expanded => {
    menu.setAttribute('aria-expanded',expanded);
    primaryNav.classList.toggle('desplegado',expanded);
  };
  function choose(id, qty) {
    Object.assign(state,{product:getProduct(id),format:0,qty});
    go('product');
  }

  document.addEventListener('keydown',event => {
    if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
    menuState(false);
    menu.focus();
  });
  document.addEventListener('click',event => {
    const target = event.target.closest('a,button');
    const toggle = target === menu;
    menuState(toggle && menu.getAttribute('aria-expanded') !== 'true');
    if (!target || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const data = target.dataset;
    if (data.familia && target.getAttribute('aria-pressed') !== 'true') displayFamily(data.familia);
    if (data.cantidad) choose(data.elegir || target.closest('.afiche').dataset.familia,Number(data.cantidad));
    if (data.compra || target.hasAttribute('data-buscar')) {
      Object.assign(state,{mode:data.compra || 'todos',line:'todos',finder:false,query:''});
      go('shop');
      if (!data.compra) main.querySelector('[data-search]').focus();
    }
    if (data.action === 'uses' && state.view === 'home') {
      const finder = target.closest('.tareas');
      finder.classList.add('con-resultado');
      target.setAttribute('aria-pressed','true');
      requestAnimationFrame(() => {
        const result = finder.querySelector('.use-result');
        if (result.getBoundingClientRect().bottom > innerHeight) {
          result.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
        }
      });
    }
    // Preseleccionar el primer tramo aplicable al entrar por la compra mayorista.
    if (data.id && target.closest('#catalog-products') && state.mode === 'mayorista') {
      const qty = wholesale(getProduct(data.id));
      if (qty > 1 && ['quick-buy','product'].includes(data.action)) {
        event.preventDefault();
        event.stopPropagation();
        if (data.action === 'quick-buy') openQuickBuy(data.id,target,0,qty);
        else choose(data.id,qty);
      }
    }
  },true);

  const usageIcons = {ropa:'Shirt',cocina:'CookingPot',pisos:'SprayCan',llantas:'Disc3',carroceria:'CarFront',tapiz:'Armchair'};
  function prepareShelf() {
    const grid = main.querySelector('#catalog-products');
    if (!grid) return;
    grid.dataset.preferencia = state.mode;
    for (const link of grid.querySelectorAll('.product-link')) {
      const product = getProduct(link.dataset.id);
      const family = families.find(item => item.id === product.id);
      if (family) {
        const photo = link.querySelector('.product-picture');
        photo.classList.add('envase');
        photo.innerHTML = '<img alt="" loading="lazy" src="bocetos/' + family.image + '.webp">';
      }
      const amount = wholesale(product);
      if (amount === 1) continue;
      const prices = link.querySelector('.shelf-pricing');
      const unit = family?.format || product.formats[0][0];
      prices.innerHTML = '<span class="shelf-price-context">' + unit + '</span>' +
        '<div class="valor" data-nivel="minorista">Al detalle <b>' + price(product,1) + '</b></div>' +
        '<div class="valor" data-nivel="mayorista">Desde ' + amount + ' <b>' + price(product,amount) + ' c/u</b></div>';
      link.querySelector('h3').textContent = family?.name || product.name;
    }
  }
  const shelfObserver = new MutationObserver(prepareShelf);
  function setUpView() {
    shelfObserver.disconnect();
    const grid = main.querySelector('#catalog-products');
    if (grid) {
      prepareShelf();
      shelfObserver.observe(grid,{childList:true});
      for (const option of main.querySelectorAll('[data-mode] option[value="mayorista"]')) option.textContent = 'Por mayor';
    }
    for (const button of main.querySelectorAll('[data-home-use-options] button')) {
      if (!button.querySelector('svg')) {
        button.setAttribute('aria-pressed','false');
        button.insertAdjacentHTML('afterbegin',icon(usageIcons[button.dataset.use]));
      }
    }
    const title = isPoster ? 'Pulso' : 'Brisa';
    if (state.view === 'home') document.title = 'Distribuidora CEA · ' + title;
    updateOffersNav();
  }
  function updateOffersNav() {
    if (state.view !== 'home') return;
    const promo = document.getElementById('promociones').getBoundingClientRect();
    const at = siteHeader.offsetHeight + 80;
    const current = promo.top <= at && promo.bottom > at;
    if (current) highlightNavigation('promociones');
  }
  // El motor reemplaza el contenido de main al cambiar de pantalla.
  new MutationObserver(setUpView).observe(main,{childList:true});
  window.addEventListener('scroll',() => requestAnimationFrame(updateOffersNav),{passive:true});
  setUpView();
})();
