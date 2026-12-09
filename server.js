require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const errorMiddleware = require("./middleware/errorMiddleware")
const connectDB = require("./config/database");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(helmet());

const productRoutes = require("./routes/productRoutes")
const authRoutes = require("./routes/authRoutes");

app.use(express.json());

app.use("/auth", authRoutes );
app.use("/products", productRoutes)
app.use(errorMiddleware);

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
