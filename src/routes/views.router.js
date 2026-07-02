import { Router } from 'express';
import ProductManager from '../managers/ProductManager.js';

const router = Router();
const productManager = new ProductManager('./src/data/products.json');

router.get('/home', async (req, res) => {
  try {
    const products = await productManager.getProducts();
    res.render('home', { title: 'Productos', products });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

router.get('/realtimeproducts', async (req, res) => {
  try {
    const products = await productManager.getProducts();
    res.render('realTimeProducts', { title: 'Productos en tiempo real', products });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

export default router;
