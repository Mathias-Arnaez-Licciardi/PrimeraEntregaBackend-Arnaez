import mongoose from 'mongoose';
import ProductModel from '../models/product.model.js';

class ProductManager {
  async getProducts(options = {}) {
    const limit = Number(options.limit) > 0 ? Number(options.limit) : 10;
    const page = Number(options.page) > 0 ? Number(options.page) : 1;
    const filter = this.#buildFilter(options.query);
    const sort = this.#buildSort(options.sort);
    const skip = (page - 1) * limit;

    const [products, totalProducts] = await Promise.all([
      ProductModel
        .find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      ProductModel.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalProducts / limit) || 1;
    const hasPrevPage = page > 1;
    const hasNextPage = page < totalPages;

    return {
      status: 'success',
      payload: products.map(product => this.#formatProduct(product)),
      totalPages,
      prevPage: hasPrevPage ? page - 1 : null,
      nextPage: hasNextPage ? page + 1 : null,
      page,
      hasPrevPage,
      hasNextPage,
      prevLink: hasPrevPage ? this.#buildLink(options.baseUrl, options, page - 1) : null,
      nextLink: hasNextPage ? this.#buildLink(options.baseUrl, options, page + 1) : null
    };
  }

  async getAllProducts() {
    const products = await ProductModel.find().lean();
    return products.map(product => this.#formatProduct(product));
  }

  async getProductById(id) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }

    const product = await ProductModel.findById(id).lean();

    if (!product) {
      return null;
    }

    return this.#formatProduct(product);
  }

  async addProduct(productData) {
    this.#validateProduct(productData);

    const productCodeExists = await ProductModel.exists({ code: productData.code });

    if (productCodeExists) {
      throw new Error('Ya existe un producto con ese codigo');
    }

    const newProduct = await ProductModel.create({
      title: productData.title,
      description: productData.description,
      code: productData.code,
      price: productData.price,
      status: productData.status ?? true,
      stock: productData.stock,
      category: productData.category,
      thumbnails: productData.thumbnails ?? []
    });

    return newProduct.toJSON();
  }

  async updateProduct(id, fieldsToUpdate) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }

    const { id: ignoredId, _id: ignoredMongoId, ...validFields } = fieldsToUpdate;

    if (validFields.code) {
      const codeExists = await ProductModel.exists({
        code: validFields.code,
        _id: { $ne: id }
      });

      if (codeExists) {
        throw new Error('Ya existe otro producto con ese codigo');
      }
    }

    const updatedProduct = await ProductModel
      .findByIdAndUpdate(id, validFields, { new: true, runValidators: true })
      .lean();

    if (!updatedProduct) {
      return null;
    }

    return this.#formatProduct(updatedProduct);
  }

  async deleteProduct(id) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }

    const deletedProduct = await ProductModel.findByIdAndDelete(id).lean();

    if (!deletedProduct) {
      return null;
    }

    return this.#formatProduct(deletedProduct);
  }

  #buildFilter(query) {
    if (!query) {
      return {};
    }

    const normalizedQuery = String(query).trim().toLowerCase();

    if (normalizedQuery === 'true' || normalizedQuery === 'available' || normalizedQuery === 'disponible') {
      return { status: true };
    }

    if (normalizedQuery === 'false' || normalizedQuery === 'unavailable' || normalizedQuery === 'no disponible') {
      return { status: false };
    }

    return {
      category: new RegExp(`^${this.#escapeRegex(query)}$`, 'i')
    };
  }

  #buildSort(sort) {
    if (sort === 'asc') {
      return { price: 1 };
    }

    if (sort === 'desc') {
      return { price: -1 };
    }

    return {};
  }

  #buildLink(baseUrl, options, page) {
    if (!baseUrl) {
      return null;
    }

    const params = new URLSearchParams();
    params.set('page', page);
    params.set('limit', Number(options.limit) > 0 ? Number(options.limit) : 10);

    if (options.sort) {
      params.set('sort', options.sort);
    }

    if (options.query) {
      params.set('query', options.query);
    }

    return `${baseUrl}?${params.toString()}`;
  }

  #formatProduct(product) {
    return {
      ...product,
      _id: product._id.toString(),
      id: product._id.toString()
    };
  }

  #escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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
