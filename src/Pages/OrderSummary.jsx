import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

const OrderSummary = ({ item, onBack }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const handlePlaceOrder = async () => {
    if (!email) {
      alert("Please enter your email address");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert("Please enter a valid email address");
      return;
    }

    setLoading(true);

    // Simulate order placement
    setTimeout(() => {
      const orderData = {
        orderId: "ORD-" + Date.now(),
        email: email,
        items: [item],
        totalAmount: item.price,
        orderDate: new Date().toISOString(),
        status: "confirmed",
      };

      // Save order to localStorage
      const orders = JSON.parse(localStorage.getItem("orders") || "[]");
      orders.push(orderData);
      localStorage.setItem("orders", JSON.stringify(orders));

      // Clear cart
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const updatedCart = cart.filter(
        (cartItem) =>
          cartItem.variantId !== item.variantId ||
          cartItem.productId !== item.productId,
      );
      localStorage.setItem("cart", JSON.stringify(updatedCart));

      setOrderPlaced(true);
      setLoading(false);
    }, 2000);
  };

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Order Placed Successfully!
          </h2>
          <p className="text-gray-600 mb-4">
            Thank you for your purchase. A confirmation email has been sent to{" "}
            <strong>{email}</strong>
          </p>
          <button
            onClick={() => navigate("/")}
            className="bg-gray-900 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-6 max-w-4xl">
        <button
          onClick={onBack}
          className="mb-6 text-gray-600 hover:text-gray-900 transition flex items-center gap-2"
        >
          ← Back to Cart
        </button>

        <div className="bg-white rounded-lg shadow-xl overflow-hidden">
          <div className="bg-gray-900 text-white px-6 py-4">
            <h1 className="text-2xl font-bold">Order Summary</h1>
          </div>

          <div className="p-6">
            {/* Product Details */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Product Details
              </h2>
              <div className="flex gap-6 p-4 bg-gray-50 rounded-lg">
                <div className="w-32 h-32 bg-gray-200 rounded-lg overflow-hidden">
                  <img
                    src={
                      item.image ||
                      "https://via.placeholder.com/128x128?text=Product"
                    }
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800 text-lg">
                    {item.productName}
                  </h3>
                  <div className="mt-2 space-y-1 text-gray-600">
                    <p>
                      <span className="font-medium">Size:</span>{" "}
                      {item.size?.size || "N/A"} ({item.size?.mm})
                    </p>
                    <p>
                      <span className="font-medium">Metal:</span>{" "}
                      {item.metal?.title || "N/A"}
                    </p>
                    <p>
                      <span className="font-medium">Diamond:</span>{" "}
                      {item.diamond?.quality || "N/A"} ({item.diamond?.karets}K)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Price Breakdown
              </h2>
              <div className="space-y-2">
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">Item Price</span>
                  <span className="text-gray-800">
                    ${item.price?.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
                <div className="flex justify-between py-2 border-t pt-2">
                  <span className="text-lg font-semibold text-gray-800">
                    Total
                  </span>
                  <span className="text-2xl font-bold text-gray-900">
                    ${item.price?.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Email Form */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Contact Information
              </h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  required
                />
                <p className="text-sm text-gray-500 mt-1">
                  We'll send your order confirmation and receipt to this email
                </p>
              </div>
            </div>

            {/* Place Order Button */}
            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="w-full bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Processing...
                </div>
              ) : (
                "Place Order"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
