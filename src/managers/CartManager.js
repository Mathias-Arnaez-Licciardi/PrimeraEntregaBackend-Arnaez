import fs from 'fs/promises';

class CartManager {
  constructor(path) {
    this.path = path;
  }

  async createCart() {
    const carts = await this.#readFile();

    const newCart = {
      id: this.#generateId(carts),
      products: []
    };

    carts.push(newCart);
    await this.#writeFile(carts);

    return newCart;
  }

  async getCartById(id) {
    const carts = await this.#readFile();
    return carts.find(cart => cart.id === id);
  }

  async addProductToCart(cartId, productId) {
    const carts = await this.#readFile();
    const cartIndex = carts.findIndex(cart => cart.id === cartId);

    if (cartIndex === -1) {
      return null;
    }

    const productIndex = carts[cartIndex].products.findIndex(item => item.product === productId);

    if (productIndex === -1) {
      carts[cartIndex].products.push({
        product: productId,
        quantity: 1
      });
    } else {
      carts[cartIndex].products[productIndex].quantity += 1;
    }

    await this.#writeFile(carts);
    return carts[cartIndex];
  }

  async #readFile() {
    try {
      const fileContent = await fs.readFile(this.path, 'utf-8');
      return JSON.parse(fileContent);
    } catch (error) {
      if (error.code === 'ENOENT') {
        await this.#writeFile([]);
        return [];
      }

      throw error;
    }
  }

  async #writeFile(data) {
    await fs.writeFile(this.path, JSON.stringify(data, null, 2));
  }

  #generateId(items) {
    if (items.length === 0) {
      return 1;
    }

    const ids = items.map(item => Number(item.id));
    return Math.max(...ids) + 1;
  }
}

export default CartManager;
