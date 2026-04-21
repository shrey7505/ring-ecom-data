import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedMetal, setSelectedMetal] = useState(null);
  const [selectedDiamond, setSelectedDiamond] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);

  // Extract unique options from variants
  const options = useMemo(() => {
    if (!variants.length) return { sizes: [], metals: [], diamonds: [] };

    const sizes = [];
    const metals = [];
    const diamonds = [];

    variants.forEach((variant) => {
      if (variant.size && !sizes.find((s) => s.id === variant.size.id)) {
        sizes.push(variant.size);
      }
      if (variant.metal && !metals.find((m) => m.id === variant.metal.id)) {
        metals.push(variant.metal);
      }
      if (
        variant.diamond &&
        !diamonds.find((d) => d.id === variant.diamond.id)
      ) {
        diamonds.push(variant.diamond);
      }
    });

    return { sizes, metals, diamonds };
  }, [variants]);

  // Filter available options based on selections
  const filteredOptions = useMemo(() => {
    if (!variants.length)
      return {
        sizes: options.sizes,
        metals: options.metals,
        diamonds: options.diamonds,
      };

    let availableSizes = options.sizes;
    let availableMetals = options.metals;
    let availableDiamonds = options.diamonds;

    // Filter sizes based on selected metal and diamond
    if (selectedMetal || selectedDiamond) {
      availableSizes = options.sizes.filter((size) => {
        return variants.some(
          (variant) =>
            variant.size?.id === size.id &&
            (!selectedMetal || variant.metal?.id === selectedMetal.id) &&
            (!selectedDiamond || variant.diamond?.id === selectedDiamond.id),
        );
      });
    }

    // Filter metals based on selected size and diamond
    if (selectedSize || selectedDiamond) {
      availableMetals = options.metals.filter((metal) => {
        return variants.some(
          (variant) =>
            variant.metal?.id === metal.id &&
            (!selectedSize || variant.size?.id === selectedSize.id) &&
            (!selectedDiamond || variant.diamond?.id === selectedDiamond.id),
        );
      });
    }

    // Filter diamonds based on selected size and metal
    if (selectedSize || selectedMetal) {
      availableDiamonds = options.diamonds.filter((diamond) => {
        return variants.some(
          (variant) =>
            variant.diamond?.id === diamond.id &&
            (!selectedSize || variant.size?.id === selectedSize.id) &&
            (!selectedMetal || variant.metal?.id === selectedMetal.id),
        );
      });
    }

    return {
      sizes: availableSizes,
      metals: availableMetals,
      diamonds: availableDiamonds,
    };
  }, [variants, selectedSize, selectedMetal, selectedDiamond, options]);

  // Find matching variant
  useEffect(() => {
    if (selectedSize && selectedMetal && selectedDiamond) {
      const matchingVariant = variants.find(
        (variant) =>
          variant.size?.id === selectedSize.id &&
          variant.metal?.id === selectedMetal.id &&
          variant.diamond?.id === selectedDiamond.id,
      );
      setSelectedVariant(matchingVariant || null);
    } else {
      setSelectedVariant(null);
    }
  }, [selectedSize, selectedMetal, selectedDiamond, variants]);

  // Fetch product details
  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        const [productRes, variantsRes] = await Promise.all([
          api.getProduct(id),
          api.getProductCombinations(id),
        ]);
        setProduct(productRes.product);
        setVariants(variantsRes.product_variants || []);
      } catch (error) {
        console.error("Error fetching product details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProductDetails();
  }, [id]);

  const handleAddToCart = () => {
    if (!selectedVariant) {
      alert("Please select all options (Size, Metal, Diamond)");
      return;
    }

    if (selectedVariant.stock <= 0) {
      alert("This combination is out of stock!");
      return;
    }

    const cartItem = {
      productId: product.id,
      productName: product.name,
      variantId: selectedVariant.id,
      size: selectedSize,
      metal: selectedMetal,
      diamond: selectedDiamond,
      price: selectedVariant.price,
      quantity: 1,
      image: product.image_url,
    };

    const existingCart = JSON.parse(localStorage.getItem("cart") || "[]");
    existingCart.push(cartItem);
    localStorage.setItem("cart", JSON.stringify(existingCart));

    alert("Item added to cart!");
    navigate("/order");
  };

  if (loading) return <LoadingSpinner />;
  if (!product)
    return <div className="text-center py-12">Product not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl overflow-hidden shadow-lg">
              <img
                src={
                  product.image_url ||
                  "https://via.placeholder.com/600x600?text=Product+Image"
                }
                alt={product.name}
                className="w-full h-auto object-cover"
              />
            </div>
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              {product.name}
            </h1>
            <p className="text-gray-600 mb-4">
              {product.category} • {product.brand}
            </p>

            <div className="mb-6">
              {selectedVariant ? (
                <div>
                  <span className="text-3xl font-bold text-gray-900">
                    ${selectedVariant.price?.toLocaleString()}
                  </span>
                  {product.compare_price && (
                    <span className="ml-3 text-gray-500 line-through">
                      ${product.compare_price.toLocaleString()}
                    </span>
                  )}
                </div>
              ) : (
                <div className="text-gray-500">Select options to see price</div>
              )}
            </div>

            {/* Size Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Size
              </label>
              <div className="grid grid-cols-4 gap-3">
                {filteredOptions.sizes.map((size) => (
                  <button
                    key={size.id}
                    onClick={() => setSelectedSize(size)}
                    className={`p-3 border-2 rounded-lg text-center transition ${
                      selectedSize?.id === size.id
                        ? "border-gray-900 bg-gray-900 text-white"
                        : "border-gray-200 hover:border-gray-400"
                    } ${!options.sizes.find((s) => s.id === size.id) ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={
                      !filteredOptions.sizes.find((s) => s.id === size.id)
                    }
                  >
                    <div className="font-semibold">Size {size.size}</div>
                    <div className="text-xs">{size.mm}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Metal Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Metal
              </label>
              <div className="grid grid-cols-2 gap-3">
                {filteredOptions.metals.map((metal) => (
                  <button
                    key={metal.id}
                    onClick={() => setSelectedMetal(metal)}
                    className={`p-3 border-2 rounded-lg text-center transition ${
                      selectedMetal?.id === metal.id
                        ? "border-gray-900 bg-gray-900 text-white"
                        : "border-gray-200 hover:border-gray-400"
                    } ${!filteredOptions.metals.find((m) => m.id === metal.id) ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={
                      !filteredOptions.metals.find((m) => m.id === metal.id)
                    }
                  >
                    {metal.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Diamond Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Diamond
              </label>
              <div className="grid grid-cols-2 gap-3">
                {filteredOptions.diamonds.map((diamond) => (
                  <button
                    key={diamond.id}
                    onClick={() => setSelectedDiamond(diamond)}
                    className={`p-3 border-2 rounded-lg text-center transition ${
                      selectedDiamond?.id === diamond.id
                        ? "border-gray-900 bg-gray-900 text-white"
                        : "border-gray-200 hover:border-gray-400"
                    } ${!filteredOptions.diamonds.find((d) => d.id === diamond.id) ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={
                      !filteredOptions.diamonds.find((d) => d.id === diamond.id)
                    }
                  >
                    <div className="font-semibold">{diamond.quality}</div>
                    <div className="text-xs">{diamond.karets} Karat</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Stock & Add to Cart */}
            {selectedVariant && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Stock Status:</span>
                  <span
                    className={`font-semibold ${selectedVariant.stock > 0 ? "text-green-600" : "text-red-600"}`}
                  >
                    {selectedVariant.stock > 0
                      ? `In Stock (${selectedVariant.stock} available)`
                      : "Out of Stock"}
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={handleAddToCart}
              disabled={!selectedVariant || selectedVariant.stock <= 0}
              className="w-full bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Add to Cart
            </button>

            {/* Product Description */}
            <div className="mt-8 pt-8 border-t">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Product Details
              </h3>
              <p className="text-gray-600">
                {product.description ||
                  "Experience luxury with our exquisite jewelry collection. Each piece is crafted with precision and care, using only the finest materials."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
