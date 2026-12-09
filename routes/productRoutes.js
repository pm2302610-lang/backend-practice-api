const express = require("express");
const Product = require("../models/Product");
const { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct } = require("../controllers/productController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require ("../middleware/adminMiddleware");

const router = express.Router();

router.get("/", authMiddleware, getAllProducts);

router.get("/admin-test", authMiddleware, adminMiddleware, (req, res) => {
  res.status(200).json({
    message: "Welcome Admin! Access granted."
  });
});

router.get("/:id", authMiddleware, getProductById);

router.post("/", authMiddleware, createProduct);

router.patch("/:id", authMiddleware, updateProduct);

router.delete("/:id", authMiddleware, deleteProduct);



module.exports = router;
