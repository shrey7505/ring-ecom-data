import React from 'react';
import { useNavigate } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();

  return (
    <div 
      onClick={() => navigate(`/product/${product.id}`)}
      className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
    >
      <div className="relative h-64 overflow-hidden bg-gray-100">
        <img 
          src={product.image_url || 'https://via.placeholder.com/400x300?text=No+Image'} 
          alt={product.name}
          className="w-full h-full object-cover hover:scale-110 transition duration-300"
        />
        {product.compare_price && (
          <span className="absolute top-4 right-4 bg-red-500 text-white px-2 py-1 rounded-md text-sm font-semibold">
            Sale
          </span>
        )}
      </div>
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-500">{product.category}</span>
          <span className="text-sm text-gray-500">{product.brand}</span>
        </div>
        
        <h3 className="text-xl font-semibold text-gray-800 mb-2 line-clamp-2">
          {product.name}
        </h3>
        
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl font-bold text-gray-900">
            ${product.base_price?.toLocaleString()}
          </span>
          {product.compare_price && (
            <span className="text-sm text-gray-500 line-through">
              ${product.compare_price.toLocaleString()}
            </span>
          )}
        </div>
        
        <button 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/product/${product.id}`);
          }}
          className="w-full bg-gray-900 text-white py-2 rounded-lg hover:bg-gray-700 transition duration-300"
        >
          View Details
        </button>
      </div>
    </div>
  );
};

export default ProductCard;