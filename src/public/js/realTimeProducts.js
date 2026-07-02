const socket = io();
const productForm = document.getElementById('productForm');
const productsList = document.getElementById('productsList');
const formMessage = document.getElementById('formMessage');

const showMessage = message => {
  formMessage.textContent = message;
  setTimeout(() => {
    formMessage.textContent = '';
  }, 3000);
};

const renderProducts = products => {
  if (products.length === 0) {
    productsList.innerHTML = '<p class="empty-message">Todavia no hay productos cargados.</p>';
    return;
  }

  productsList.innerHTML = products.map(product => `
    <article class="product-card">
      <h3>${product.title}</h3>
      <p>${product.description}</p>
      <p><strong>Codigo:</strong> ${product.code}</p>
      <p><strong>Precio:</strong> $${product.price}</p>
      <p><strong>Stock:</strong> ${product.stock}</p>
      <p><strong>Categoria:</strong> ${product.category}</p>
      <button class="delete-button" data-id="${product.id}">Eliminar</button>
    </article>
  `).join('');
};

productForm.addEventListener('submit', event => {
  event.preventDefault();

  const formData = new FormData(productForm);
  const thumbnails = formData.get('thumbnails')
    .split(',')
    .map(thumbnail => thumbnail.trim())
    .filter(Boolean);

  const product = {
    title: formData.get('title'),
    description: formData.get('description'),
    code: formData.get('code'),
    price: Number(formData.get('price')),
    status: true,
    stock: Number(formData.get('stock')),
    category: formData.get('category'),
    thumbnails
  };

  socket.emit('addProduct', product);
  productForm.reset();
});

productsList.addEventListener('click', event => {
  if (event.target.classList.contains('delete-button')) {
    socket.emit('deleteProduct', event.target.dataset.id);
  }
});

socket.on('products', products => {
  renderProducts(products);
});

socket.on('productError', message => {
  showMessage(message);
});
