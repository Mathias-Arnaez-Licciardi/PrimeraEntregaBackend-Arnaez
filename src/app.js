import express from 'express';
import { engine } from 'express-handlebars';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import connectDB from './config/database.js';
import productsRouter from './routes/products.router.js';
import cartsRouter from './routes/carts.router.js';
import viewsRouter from './routes/views.router.js';
import ProductManager from './managers/ProductManager.js';

dotenv.config({ quiet: true });

const app = express();
const PORT = process.env.PORT || 8080;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const httpServer = createServer(app);
const io = new Server(httpServer);
const productManager = new ProductManager();

app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));
app.set('socketio', io);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);
app.use('/', viewsRouter);

app.get('/', (req, res) => {
  res.redirect('/products');
});

io.on('connection', async socket => {
  console.log('Nuevo cliente conectado');

  const products = await productManager.getAllProducts();
  socket.emit('products', products);

  socket.on('addProduct', async productData => {
    try {
      await productManager.addProduct(productData);
      const updatedProducts = await productManager.getAllProducts();
      io.emit('products', updatedProducts);
    } catch (error) {
      socket.emit('productError', error.message);
    }
  });

  socket.on('deleteProduct', async productId => {
    try {
      const deletedProduct = await productManager.deleteProduct(productId);

      if (!deletedProduct) {
        return socket.emit('productError', 'Producto no encontrado');
      }

      const updatedProducts = await productManager.getAllProducts();
      io.emit('products', updatedProducts);
    } catch (error) {
      socket.emit('productError', error.message);
    }
  });
});

await connectDB();

httpServer.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
