# Entrega Final - Programacion Backend I

API desarrollada con Node.js, Express, MongoDB, Mongoose, Handlebars y Socket.io para gestionar productos y carritos de compra.

## Como ejecutar el proyecto

1. Instalar dependencias:

```bash
npm install
```

2. Crear un archivo `.env` tomando como base `.env.example`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
PORT=8080
```

3. Levantar el servidor:

```bash
npm start
```

El servidor queda escuchando en:

```text
http://localhost:8080
```

## Vistas

- `GET /products`: muestra una lista de productos con paginacion.
- `GET /products/:pid`: muestra el detalle de un producto y permite agregarlo a un carrito.
- `GET /carts/:cid`: muestra los productos de un carrito especifico.
- `GET /home`: redirige a `/products`.
- `GET /realtimeproducts`: permite crear y eliminar productos con websockets.

## Endpoints

### Productos

Base URL:

```text
/api/products
```

- `GET /api/products`: lista productos con paginacion, filtros y ordenamiento.
- `GET /api/products/:pid`: busca un producto por id.
- `POST /api/products`: crea un producto.
- `PUT /api/products/:pid`: actualiza un producto sin modificar su id.
- `DELETE /api/products/:pid`: elimina un producto.

Query params disponibles en `GET /api/products`:

- `limit`: cantidad de productos por pagina. Por defecto es `10`.
- `page`: pagina solicitada. Por defecto es `1`.
- `query`: categoria o disponibilidad. Ejemplos: `Perifericos`, `disponible`, `true`.
- `sort`: orden por precio. Valores posibles: `asc` o `desc`.

Ejemplo:

```text
/api/products?limit=5&page=1&query=Perifericos&sort=asc
```

Ejemplo de body para crear un producto:

```json
{
  "title": "Teclado mecanico",
  "description": "Teclado gamer con switches blue",
  "code": "TEC-001",
  "price": 45000,
  "status": true,
  "stock": 15,
  "category": "Perifericos",
  "thumbnails": ["teclado.jpg"]
}
```

### Carritos

Base URL:

```text
/api/carts
```

- `POST /api/carts`: crea un carrito nuevo.
- `GET /api/carts/:cid`: lista el carrito con sus productos completos usando populate.
- `POST /api/carts/:cid/product/:pid`: agrega un producto al carrito. Si ya existe, aumenta la cantidad en 1.
- `DELETE /api/carts/:cid/products/:pid`: elimina un producto especifico del carrito.
- `PUT /api/carts/:cid`: reemplaza todos los productos del carrito por un nuevo arreglo.
- `PUT /api/carts/:cid/products/:pid`: actualiza solo la cantidad de un producto del carrito.
- `DELETE /api/carts/:cid`: elimina todos los productos del carrito.

Ejemplo de body para actualizar todos los productos de un carrito:

```json
[
  {
    "product": "ID_DEL_PRODUCTO",
    "quantity": 2
  }
]
```

Ejemplo de body para actualizar una cantidad:

```json
{
  "quantity": 5
}
```

## Persistencia

La informacion se guarda en MongoDB. Los modelos principales estan en:

- `src/models/product.model.js`
- `src/models/cart.model.js`

La carpeta `node_modules` no debe subirse al repositorio.
