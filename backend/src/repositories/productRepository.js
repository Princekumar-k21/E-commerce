const Product = require('../models/Product');

class ProductRepository {
  async findById(id) {
    return await Product.findById(id).populate('category brand seller');
  }

  async findBySlug(slug) {
    return await Product.findOne({ slug, status: 'active' }).populate('category brand seller');
  }

  /**
   * Search, filter, sort and paginate active products
   */
  async findActive(queryObj) {
    const { search, category, brand, minPrice, maxPrice, rating, sort, page = 1, limit = 10 } = queryObj;
    const filter = { status: 'active', isActive: true };

    // Text search
    if (search) {
      filter.$text = { $search: search };
    }

    // Category filter
    if (category) {
      filter.category = category;
    }

    // Brand filter
    if (brand) {
      filter.brand = brand;
    }

    // Price range filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Rating filter
    if (rating) {
      filter.ratings = { $gte: Number(rating) };
    }

    // Initialize query
    let query = Product.find(filter).populate('category brand');

    // Sorting
    if (sort) {
      const sortBy = sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt'); // Default sort: newest first
    }

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);
    query = query.skip(skip).limit(Number(limit));

    const products = await query;
    const total = await Product.countDocuments(filter);

    return {
      products,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
    };
  }

  async create(productData) {
    return await Product.create(productData);
  }

  async update(id, updateData) {
    return await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
  }

  async delete(id) {
    return await Product.findByIdAndDelete(id);
  }
}

module.exports = new ProductRepository();
