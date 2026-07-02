# Segunda Entrega - Programacion Backend I

API desarrollada con Node.js y Express para gestionar productos y carritos de compra usando persistencia en archivos JSON. Esta segunda entrega agrega vistas con Handlebars y actualizacion en tiempo real con Socket.io.

## Como ejecutar el proyecto

1. Instalar dependencias:

```bash
npm install
```

2. Levantar el servidor:

```bash
npm start
```

El servidor queda escuchando en:

```text
http://localhost:8080
```

## Vistas

- `GET /home`: muestra una lista con todos los productos cargados.
- `GET /realtimeproducts`: muestra la misma lista de productos, pero actualizada con websockets. Desde esta vista se pueden crear y eliminar productos en tiempo real.

## Endpoints

### Productos

Base URL:

```text
/api/products
```

- `GET /api/products`: lista todos los productos.
- `GET /api/products/:pid`: busca un producto por id.
- `POST /api/products`: crea un producto.
- `PUT /api/products/:pid`: actualiza un producto sin modificar su id.
- `DELETE /api/products/:pid`: elimina un producto.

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
- `GET /api/carts/:cid`: lista los productos del carrito.
- `POST /api/carts/:cid/product/:pid`: agrega un producto al carrito. Si ya existe, aumenta la cantidad en 1.

## Persistencia

La informacion se guarda en archivos dentro de la carpeta `src/data`:

- `products.json`
- `carts.json`

La carpeta `node_modules` no debe subirse al repositorio.
