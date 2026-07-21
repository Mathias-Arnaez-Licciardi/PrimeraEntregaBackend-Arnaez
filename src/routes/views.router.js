import { Router } from 'express';
import ProductManager from '../managers/ProductManager.js';
import CartManager from '../managers/CartManager.js';

const router = Router();
const productManager = new ProductManager();
const cartManager = new CartManager();

router.get('/home', async (req, res) => {
  res.redirect('/products');
});

router.get('/products', async (req, res) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}${req.baseUrl}/products`;
    const result = await productManager.getProducts({ ...req.query, baseUrl });

    res.render('index', {
      title: 'Productos',
      products: result.payload,
      pagination: result,
      query: req.query.query || '',
      sort: req.query.sort || '',
      limit: req.query.limit || 10
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

router.get('/products/:pid', async (req, res) => {
  try {
    const product = await productManager.getProductById(req.params.pid);

    if (!product) {
      return res.status(404).send('Producto no encontrado');
    }

    res.render('productDetail', { title: product.title, product });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

router.get('/carts/:cid', async (req, res) => {
  try {
    const cart = await cartManager.getCartById(req.params.cid);

    if (!cart) {
      return res.status(404).send('Carrito no encontrado');
    }

    res.render('cart', {
      title: 'Detalle del carrito',
      cart
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

router.get('/realtimeproducts', async (req, res) => {
  try {
    const products = await productManager.getAllProducts();
    res.render('realTimeProducts', { title: 'Productos en tiempo real', products });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

export default router;
