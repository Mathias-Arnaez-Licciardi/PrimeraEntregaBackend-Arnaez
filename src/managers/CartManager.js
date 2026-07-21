import mongoose from 'mongoose';
import CartModel from '../models/cart.model.js';

class CartManager {
  async createCart() {
    const newCart = await CartModel.create({ products: [] });
    return newCart.toJSON();
  }

  async getCartById(id) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }

    const cart = await CartModel
      .findById(id)
      .populate('products.product')
      .lean();

    if (!cart) {
      return null;
    }

    return this.#formatCart(cart);
  }

  async addProductToCart(cartId, productId) {
    if (!mongoose.isValidObjectId(cartId) || !mongoose.isValidObjectId(productId)) {
      return null;
    }

    const cart = await CartModel.findById(cartId);

    if (!cart) {
      return null;
    }

    const productInCart = cart.products.find(item => item.product.toString() === productId);

    if (productInCart) {
      productInCart.quantity += 1;
    } else {
      cart.products.push({
        product: productId,
        quantity: 1
      });
    }

    await cart.save();
    return await this.getCartById(cartId);
  }

  async deleteProductFromCart(cartId, productId) {
    if (!mongoose.isValidObjectId(cartId) || !mongoose.isValidObjectId(productId)) {
      return null;
    }

    const cart = await CartModel.findById(cartId);

    if (!cart) {
      return null;
    }

    cart.products = cart.products.filter(item => item.product.toString() !== productId);
    await cart.save();

    return await this.getCartById(cartId);
  }

  async updateCartProducts(cartId, products) {
    if (!mongoose.isValidObjectId(cartId)) {
      return null;
    }

    if (!Array.isArray(products)) {
      throw new Error('El body debe ser un array de productos');
    }

    const formattedProducts = products.map(item => {
      if (!mongoose.isValidObjectId(item.product)) {
        throw new Error('Todos los productos deben tener un id valido');
      }

      if (!Number(item.quantity) || Number(item.quantity) < 1) {
        throw new Error('La cantidad de cada producto debe ser mayor a 0');
      }

      return {
        product: item.product,
        quantity: Number(item.quantity)
      };
    });

    const cart = await CartModel.findByIdAndUpdate(
      cartId,
      { products: formattedProducts },
      { new: true, runValidators: true }
    );

    if (!cart) {
      return null;
    }

    return await this.getCartById(cartId);
  }

  async updateProductQuantity(cartId, productId, quantity) {
    if (!mongoose.isValidObjectId(cartId) || !mongoose.isValidObjectId(productId)) {
      return null;
    }

    if (!Number(quantity) || Number(quantity) < 1) {
      throw new Error('La cantidad debe ser mayor a 0');
    }

    const cart = await CartModel.findById(cartId);

    if (!cart) {
      return null;
    }

    const productInCart = cart.products.find(item => item.product.toString() === productId);

    if (!productInCart) {
      return null;
    }

    productInCart.quantity = Number(quantity);
    await cart.save();

    return await this.getCartById(cartId);
  }

  async clearCart(cartId) {
    if (!mongoose.isValidObjectId(cartId)) {
      return null;
    }

    const cart = await CartModel.findByIdAndUpdate(
      cartId,
      { products: [] },
      { new: true }
    );

    if (!cart) {
      return null;
    }

    return await this.getCartById(cartId);
  }

  #formatCart(cart) {
    return {
      ...cart,
      _id: cart._id.toString(),
      id: cart._id.toString(),
      products: cart.products.map(item => ({
        product: item.product?._id
          ? {
              ...item.product,
              _id: item.product._id.toString(),
              id: item.product._id.toString()
            }
          : item.product,
        quantity: item.quantity
      }))
    };
  }
}

export default CartManager;
