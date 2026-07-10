const productService = require('../services/productService');

class ProductController {
  async getProducts(req, res, next) {
    try {
      const data = await productService.getProducts(req.query);
      res.status(200).json({
        status: 'success',
        results: data.products.length,
        total: data.total,
        pages: data.pages,
        currentPage: data.currentPage,
        data: { products: data.products },
      });
    } catch (err) {
      next(err);
    }
  }

  async getProductBySlug(req, res, next) {
    try {
      const product = await productService.getProductBySlug(req.params.slug);
      res.status(200).json({
        status: 'success',
        data: { product },
      });
    } catch (err) {
      next(err);
    }
  }

  async getProductDetails(req, res, next) {
    try {
      const product = await productService.getProductById(req.params.id);
      res.status(200).json({
        status: 'success',
        data: { product },
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ProductController();
