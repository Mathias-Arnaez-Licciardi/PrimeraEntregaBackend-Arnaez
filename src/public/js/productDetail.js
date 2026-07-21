const addToCartForm = document.getElementById('addToCartForm');
const cartMessage = document.getElementById('cartMessage');

const showCartMessage = message => {
  cartMessage.textContent = message;
  setTimeout(() => {
    cartMessage.textContent = '';
  }, 3000);
};

addToCartForm.addEventListener('submit', async event => {
  event.preventDefault();

  const formData = new FormData(addToCartForm);
  const cartId = formData.get('cartId');
  const productId = formData.get('productId');

  try {
    const response = await fetch(`/api/carts/${cartId}/product/${productId}`, {
      method: 'POST'
    });

    const result = await response.json();

    if (!response.ok) {
      return showCartMessage(result.message || 'No se pudo agregar el producto');
    }

    showCartMessage('Producto agregado correctamente');
  } catch (error) {
    showCartMessage('Error al agregar el producto');
  }
});
