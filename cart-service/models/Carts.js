import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.ObjectId, required: true, index: true },
  products: [
    {
      productId: { type: mongoose.Schema.ObjectId, required: true },
      quantity: { type: Number, default: 1 },
      priceAtAddTime: { type: Number },
    },
  ],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  totalPrice: { type: Number, default: 0 },
});

export default mongoose.model("Cart", cartSchema);
