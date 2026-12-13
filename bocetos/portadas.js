// Montar solo la portada elegida, antes de que la tienda guarde la vista de inicio.
const propuestasCEA = (() => {
  const design = document.documentElement.dataset.concepto;
  const isPoster = design === 'pulso';
  const selected = document.getElementById(design);
  selected.before(selected.content);
  document.querySelectorAll('#store-main > template').forEach(template => template.remove());
  const other = document.querySelector('[data-alternativa]');
  other.href = '?diseno=' + (isPoster ? 'brisa' : 'pulso') + '#inicio';
  other.textContent = isPoster ? 'Ver boceto Brisa' : 'Ver boceto Pulso';
  document.querySelector('meta[name=theme-color]').content = isPoster ? '#131715' : '#ffffff';

  const families = [
    {id:'detergente', word:'MATIC', name:'Detergente en gel', image:'gel', format:'Bidón de 5 L'},
    {id:'polvo', word:'POLVO', name:'Detergente en polvo', image:'polvo', format:'Saco de 25 kg'},
    {id:'pisos', word:'PISOS', name:'Limpiapisos', image:'pisos', format:'Bidón de 5 L'}
  ];
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#icon-' + name + '"/></svg>';
  const amount = new Intl.NumberFormat('es-CL', {style:'currency',currency:'CLP'});
  const price = (product,qty) => amount.format(promotionPricing.unitPrice(product,0,qty));
  const retail = 1;
  const wholesale = product => promotionPricing.tiers(product,0)[0]?.[0] || 1;

  function displayFamily(id) {
    const family = families.find(item => item.id === id);
    const product = products.find(item => item.id === id);
    const section = document.querySelector('.afiche');
    section.dataset.familia = id;
    section.querySelectorAll('button[data-familia]').forEach(item => {
      item.setAttribute('aria-pressed',item.dataset.familia === id);
    });
    section.querySelector('.letras text').textContent = family.word;
    const cover = new Image();
    cover.alt = product.name;
    cover.fetchPriority = 'high';
    cover.src = 'bocetos/' + (id === 'detergente' ? 'pulso' : family.image) + '.webp';
    section.querySelector('.objeto').replaceChildren(cover);
    section.querySelector('h1').textContent = family.name;
    const link = section.querySelector('[data-detalle]');
    link.href = '#producto/' + product.slug;
    link.dataset.id = id;
    link.firstChild.textContent = (product.formats.length > 1 ? 'Ver formatos' : 'Ver producto') + ' ';
    section.querySelector('[data-presentacion]').textContent = family.format;
    section.querySelectorAll('[data-cantidad]').forEach((button,i) => {
      const qty = i === 0 ? retail : wholesale(product);
      button.dataset.cantidad = qty;
      button.querySelector('b').textContent = price(product,qty);
      button.querySelector('small').textContent = qty === 1 ? '1 unidad' : 'c/u desde ' + qty + (id === 'polvo' ? ' sacos' : ' unidades');
      button.setAttribute('aria-label', 'Elegir ' + qty + ' × ' + product.name + ' a ' + price(product,qty) + ' c/u');
    });
  }

  // Solo en estas vistas, usar el envase aislado también en la ficha y el carrito.
  for (const family of families) {
    const product = products.find(item => item.id === family.id);
    media[product.image] = 'bocetos/' + family.image + '.webp';
  }
  if (isPoster) {
    displayFamily(families[0].id);
    document.querySelector('.coleccion').remove();
    document.querySelector('.tareas').after(document.querySelector('#empresa'));
  } else {
    const shelf = document.querySelector('.linea-cea');
    for (const family of families) {
      const product = products.find(item => item.id === family.id);
      if (family.id === 'detergente') document.querySelector('[data-valor-gel]').textContent = price(product,retail);
      const qty = wholesale(product);
      const article = document.createElement('article');
      article.innerHTML = '<a data-action="product" data-id="' + product.id + '" href="#producto/' + product.slug + '">' +
        '<figure><img src="bocetos/' + family.image + '.webp" loading="lazy" alt="' + product.name + '"></figure>' +
        '<div><h3>' + family.name + '</h3><p>' + family.format + '</p></div></a>' +
        '<button type="button" data-elegir="' + product.id + '" data-cantidad="1">Al detalle <b>' + price(product,1) + '</b>' + icon('ChevronRight') + '</button>' +
        '<button type="button" data-elegir="' + product.id + '" data-cantidad="' + qty + '">Por mayor · ' + qty + ' o más <b>' + price(product,qty) + ' c/u</b>' + icon('ChevronRight') + '</button>';
      shelf.append(article);
    }
  }
  return {icon, families, displayFamily, wholesale, price, isPoster};
})();
