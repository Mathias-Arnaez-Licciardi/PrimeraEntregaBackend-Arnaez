import fs from 'fs/promises';

class ProductManager {
  constructor(path) {
    this.path = path;
  }

  async getProducts() {
    return await this.#readFile();
  }

  async getProductById(id) {
    const products = await this.#readFile();
    return products.find(product => product.id === id);
  }

  async addProduct(productData) {
    const products = await this.#readFile();
    this.#validateProduct(productData);

    const productCodeExists = products.some(product => product.code === productData.code);

    if (productCodeExists) {
      throw new Error('Ya existe un producto con ese codigo');
    }

    const newProduct = {
      id: this.#generateId(products),
      title: productData.title,
      description: productData.description,
      code: productData.code,
      price: productData.price,
      status: productData.status ?? true,
      stock: productData.stock,
      category: productData.category,
      thumbnails: productData.thumbnails ?? []
    };

    products.push(newProduct);
    await this.#writeFile(products);

    return newProduct;
  }

  async updateProduct(id, fieldsToUpdate) {
    const products = await this.#readFile();
    const productIndex = products.findIndex(product => product.id === id);

    if (productIndex === -1) {
      return null;
    }

    const { id: ignoredId, ...validFields } = fieldsToUpdate;

    if (validFields.code) {
      const codeExists = products.some(product => (
        product.code === validFields.code && product.id !== id
      ));

      if (codeExists) {
        throw new Error('Ya existe otro producto con ese codigo');
      }
    }

    products[productIndex] = {
      ...products[productIndex],
      ...validFields,
      id
    };

    await this.#writeFile(products);
    return products[productIndex];
  }

  async deleteProduct(id) {
    const products = await this.#readFile();
    const productIndex = products.findIndex(product => product.id === id);

    if (productIndex === -1) {
      return null;
    }

    const deletedProduct = products.splice(productIndex, 1)[0];
    await this.#writeFile(products);

    return deletedProduct;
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

  #validateProduct(productData) {
    const requiredFields = [
      'title',
      'description',
      'code',
      'price',
      'stock',
      'category'
    ];

    const missingFields = requiredFields.filter(field => productData[field] === undefined);

    if (missingFields.length > 0) {
      throw new Error(`Faltan campos obligatorios: ${missingFields.join(', ')}`);
    }

    if (typeof productData.price !== 'number' || productData.price <= 0) {
      throw new Error('El precio debe ser un numero mayor a 0');
    }

    if (typeof productData.stock !== 'number' || productData.stock < 0) {
      throw new Error('El stock debe ser un numero igual o mayor a 0');
    }

    if (
      productData.status !== undefined
      && typeof productData.status !== 'boolean'
    ) {
      throw new Error('El status debe ser booleano');
    }

    if (
      productData.thumbnails !== undefined
      && !Array.isArray(productData.thumbnails)
    ) {
      throw new Error('Thumbnails debe ser un array');
    }
  }
}

export default ProductManager;
