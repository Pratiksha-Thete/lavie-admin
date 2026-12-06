
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import API from "../services/api";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // Fetch all products
  const fetchProducts = async () => {
    try {
      const response = await API.get("/products");

      setProducts(
        Array.isArray(response.data)
          ? response.data
          : response.data.products || []
      );
    } catch (error) {
      console.log("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Delete product
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/products/${id}`);

      alert("Product deleted successfully!");

      fetchProducts();
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product");
    }
  };

  if (loading) {
    return (
      <div className="products-page">
        <button
          className="page-nav-btn"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <h2>Loading products...</h2>
      </div>
    );
  }

  return (
    <div className="products-page">

      {/* Page Navigation */}
      <div className="products-header">

        <div>
          <button
            className="page-nav-btn"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <h1>All Products</h1>
          <p>Manage your Lavie store products here.</p>
        </div>

        <button
          className="add-product-btn"
          onClick={() => navigate("/add-product")}
        >
          <Plus size={18} />
          Add New Product
        </button>

      </div>

      {/* Products Table */}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>New Arrivals</th>
            <th>Best Sellers</th>
            <th>Spotlight</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan="8">No products found.</td>
            </tr>
          ) : (
            products.map((product) => (
              <tr key={product._id}>
                <td>{product.name}</td>

                <td>{product.category}</td>

                <td>₹{product.price}</td>

                <td>{product.stock}</td>

                <td>
                  {product.isNewArrival ? "Yes" : "No"}
                </td>

                <td>
                  {product.isFeatured ? "Yes" : "No"}
                </td>

                <td>
                  {product.isSpotlight ? "Yes" : "No"}
                </td>

                <td>
                  <button
                    onClick={() =>
                      navigate(`/edit-product/${product._id}`)
                    }
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(product._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

    </div>
  );
};

export default Products;
