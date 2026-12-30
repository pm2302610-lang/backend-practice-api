const Product = require("../models/Product");

const getAllProducts = async (req, res, next) => {
  try {

    const { category, minPrice, maxPrice, sort, page, limit, search } = req.query;

    const filter = req.user.role === "admin"
    ? {}
    : { user: req.user.id };

    if(category){
      filter.category = category;
    }
    if (req.query.inStock !== undefined) {
      filter.inStock = req.query.inStock === "true";
    }
    
    if (minPrice || maxPrice) {
      const min = Number(minPrice);
      const max = Number(maxPrice);

      if (
        (minPrice && (!Number.isFinite(min) || min < 0)) ||
        (maxPrice && (!Number.isFinite(max) || max < 0))
      ) {
        return res.status(400).json({
          message: "Please provide valid price values"
        });
      }

      filter.price = {};

      if (minPrice) filter.price.$gte = min;
      if (maxPrice) filter.price.$lte = max;
    }

    const sortOptions = {}

    if(sort === "price"){
      sortOptions.price = 1;
    } else if ( sort === "-price"){
      sortOptions.price = -1;
    }

    if(search){
      filter.name = { $regex: search, $options: "i" };
    }

    const currentPage = Number(page) || 1;
    const pageLimit = Number(limit) || 5;

    if (
      !Number.isInteger(currentPage) ||
      currentPage < 1 ||
      !Number.isInteger(pageLimit) ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        message: "Invalid page or limit"
      });
    }
    const skip = (currentPage - 1) * pageLimit;

    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil( totalProducts / pageLimit);

    const products = await Product.find(filter)
    .sort(sortOptions)
    .skip(skip)
    .limit(pageLimit)

    console.log("Logged-in user ID:", req.user.id);
    console.log("Logged-in role:", req.user.role);

    res.status(200).json({
      totalProducts,
      currentPage,
      totalPages,
      products
    });

  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const id = req.params.id;

    const filter = req.user.role === "admin"
      ? { _id: id }
      : { _id: id, user: req.user.id };

    const product = await Product.findOne(filter);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.status(200).json(product);

  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, price, inStock, category } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Please provide a valid name"
      });
    }

    if (typeof price !== "number" || price <= 0) {
      return res.status(400).json({
        message: "Please enter a valid price"
      });
    }

    if (typeof inStock !== "boolean") {
      return res.status(400).json({
        message: "inStock must be true or false"
      });
    }

    const newProduct = new Product({
      name: name.trim(),
      price,
      inStock,
      category,
      user: req.user.id
    });

    const savedProduct = await newProduct.save();

    res.status(201).json(savedProduct);

  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { name, price, category, inStock } = req.body;

    const updateData = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Please provide a valid name"
        });
      }

      updateData.name = name.trim();
    }

    if (price !== undefined) {
      if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
        return res.status(400).json({
          message: "Please enter a valid price"
        });
      }

      updateData.price = price;
    }

    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
          message: "Please provide a valid category"
        });
      }

      updateData.category = category.trim();
    }

    if (inStock !== undefined) {
      if (typeof inStock !== "boolean") {
        return res.status(400).json({
          message: "inStock must be true or false"
        });
      }

      updateData.inStock = inStock;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "Please provide at least one field to update"
      });
    }

    const filter = req.user.role === "admin"
      ? { _id: id }
      : { _id: id, user: req.user.id };


    const updatedProduct = await Product.findOneAndUpdate(
      filter,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.status(200).json(updatedProduct);

  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const id = req.params.id;

    const filter = req.user.role === "admin"
      ? { _id: id }
      : { _id: id, user: req.user.id };

    const deletedProduct = await Product.findOneAndDelete(filter);

    if(!deletedProduct){
      return res.status(404).json({
        message : "Product doesn't exists"
      });
    }

    res.status(200).json({
      message : "Product deleted successfully"
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
