const API_BASE_URL = "http://localhost:9000/store";
const API_KEY =
  "pk_dd4e7730fcec69271185cc67fc6d54a475d33f3f92dbb524d1ec62161311e033";

const headers = {
  "x-publishable-api-key": API_KEY,
  "Content-Type": "application/json",
};

export const api = {
  // Fetch all products
  getProducts: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`, { headers });
      if (!response.ok) throw new Error("Failed to fetch products");
      return await response.json();
    } catch (error) {
      console.error("Error fetching products:", error);
      throw error;
    }
  },

  // Fetch single product by ID
  getProduct: async (productId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
        headers,
      });
      if (!response.ok) throw new Error("Failed to fetch product");
      return await response.json();
    } catch (error) {
      console.error("Error fetching product:", error);
      throw error;
    }
  },

  // Fetch product combinations/variants
  getProductCombinations: async (productId, filters = {}) => {
    try {
      const params = new URLSearchParams({ product_id: productId, ...filters });
      const response = await fetch(`${API_BASE_URL}/combination?${params}`, {
        headers,
      });
      if (!response.ok) throw new Error("Failed to fetch combinations");
      return await response.json();
    } catch (error) {
      console.error("Error fetching combinations:", error);
      throw error;
    }
  },

  // Place order
  placeOrder: async (orderData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify(orderData),
      });
      if (!response.ok) throw new Error("Failed to place order");
      return await response.json();
    } catch (error) {
      console.error("Error placing order:", error);
      throw error;
    }
  },
};
