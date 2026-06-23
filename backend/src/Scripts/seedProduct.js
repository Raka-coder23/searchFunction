require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("../models/Product");

const categories = [
  "Electronics",
  "Books",
  "Fashion",
  "Sports",
  "Furniture"
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Connected");

    const batchSize = 5000;
    const totalProducts = 200000;

    let products = [];

    for (let i = 1; i <= totalProducts; i++) {
      products.push({
        name: `Product ${i}`,
        category:
          categories[
            Math.floor(
              Math.random() * categories.length
            )
          ],
        price: Number(
          (Math.random() * 1000).toFixed(2)
        )
      });

      if (
        products.length === batchSize ||
        i === totalProducts
      ) {
        await Product.insertMany(products);

        console.log(
          `${i} products inserted`
        );

        products = [];
      }
    }

    console.log("Completed");

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

seed();