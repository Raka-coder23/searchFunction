const mongoose = require("mongoose");
const Product = require("../models/Product");

exports.getProducts = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: "Database not connected. Check MONGODB_URI in backend/.env",
      });
    }

    const {
      category,
      limit = 20,
      cursor,
      snapshot,
    } = req.query;

    const query = {};

    if (category) {
      query.category = category;
    }

    const snapshotTime = snapshot ? new Date(snapshot) : new Date();

    query.updatedAt = {
      $lte: snapshotTime,
    };

    if (cursor) {
      const decoded = JSON.parse(
        Buffer.from(cursor, "base64").toString()
      );

      const cursorId = new mongoose.Types.ObjectId(decoded._id);
      const cursorDate = new Date(decoded.updatedAt);

      query.$and = [
        {
          $or: [
            { updatedAt: { $lt: cursorDate } },
            { updatedAt: cursorDate, _id: { $lt: cursorId } },
          ],
        },
      ];
    }

    const pageSize = Math.min(Math.max(Number(limit) || 20, 1), 100);

    const rows = await Product.find(query)
      .sort({ updatedAt: -1, _id: -1 })
      .limit(pageSize + 1);

    const hasMore = rows.length > pageSize;
    const products = hasMore ? rows.slice(0, pageSize) : rows;

    let nextCursor = null;

    if (hasMore && products.length > 0) {
      const last = products[products.length - 1];

      nextCursor = Buffer.from(
        JSON.stringify({
          updatedAt: last.updatedAt,
          _id: last._id,
        })
      ).toString("base64");
    }

    res.status(200).json({
      snapshot: snapshotTime.toISOString(),
      nextCursor,
      hasMore,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("getProducts error:", error);
    res.status(500).json({
      message: error.message || "Internal Server Error",
    });
  }
};
