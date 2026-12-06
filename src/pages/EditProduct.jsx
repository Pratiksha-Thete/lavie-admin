
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LayoutDashboard } from "lucide-react";
import API from "../services/api";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    category: "",
    stock: "",
    isFeatured: false,
    isNewArrival: false,
    isSpotlight: false,
  });

  const [image, setImage] = useState(null);
  const [currentImage, setCurrentImage] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch existing product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await API.get(`/products/${id}`);
        const product = response.data.product || response.data;

        setForm({
          name: product.name || "",
          description: product.description || "",
          price: product.price ?? "",
          originalPrice: product.originalPrice ?? "",
          category: product.category || "",
          stock: product.stock ?? "",
          isFeatured: product.isFeatured || false,
          isNewArrival: product.isNewArrival || false,
          isSpotlight: product.isSpotlight || false,
        });

        setCurrentImage(product.image || "");
      } catch (error) {
        console.error("Error fetching product:", error);
        alert("Unable to fetch product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const productData = new FormData();

      productData.append("name", form.name);
      productData.append("description", form.description);
      productData.append("price", Number(form.price));

      if (form.originalPrice !== "") {
        productData.append(
          "originalPrice",
          Number(form.originalPrice)
        );
      }

      productData.append("category", form.category);
      productData.append("stock", Number(form.stock));
      productData.append("isFeatured", form.isFeatured);
      productData.append("isNewArrival", form.isNewArrival);
      productData.append("isSpotlight", form.isSpotlight);

      // Add image only if a new one is selected
      if (image) {
        productData.append("image", image);
      }

      await API.put(`/products/${id}`, productData);

      alert("Product updated successfully!");

      navigate("/products");
    } catch (error) {
      console.error("Error updating product:", error);

      alert(
        error.response?.data?.message || "Failed to update product"
      );
    }
  };

  if (loading) {
    return (
      <div className="product-form-page">
        <h2>Loading product...</h2>
      </div>
    );
  }

  return (
    <div className="product-form-page">
      <div className="page-navigation">
        <button type="button" onClick={() => navigate("/")}>
          <LayoutDashboard size={18} />
          Back to Dashboard
        </button>

        <button
          type="button"
          onClick={() => navigate("/products")}
        >
          <ArrowLeft size={18} />
          Back to Products
        </button>
      </div>

      <h1>Edit Product</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Product Name"
          required
        />

        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          required
        />

        <input
          type="number"
          name="price"
          value={form.price}
          onChange={handleChange}
          placeholder="Selling Price"
          min="0"
          required
        />

        <input
          type="number"
          name="originalPrice"
          value={form.originalPrice}
          onChange={handleChange}
          placeholder="Original Price"
          min="0"
        />

        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          required
        >
          <option value="Sling Bags">Sling Bags</option>
          <option value="Tote & Large Bags">Tote & Large Bags</option>
          <option value="Clutch & Wallet">Clutch & Wallet</option>
          <option value="Satchel Bags">Satchel Bags</option>
        </select>

        {/* Current Image */}
        <label>Current Product Image</label>

        {currentImage && (
          <img
            src={currentImage}
            alt="Current product"
            style={{
              width: "150px",
              height: "150px",
              objectFit: "cover",
              borderRadius: "8px",
              marginBottom: "10px",
            }}
          />
        )}

        {/* Choose New Image */}
        <label>Choose New Image (Optional)</label>

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0] || null)}
        />

        {image && (
          <p>Selected image: {image.name}</p>
        )}

        <input
          type="number"
          name="stock"
          value={form.stock}
          onChange={handleChange}
          placeholder="Stock"
          min="0"
          required
        />

        <label>
          <input
            type="checkbox"
            name="isFeatured"
            checked={form.isFeatured}
            onChange={handleChange}
          />
          Show in Best Sellers
        </label>

        <label>
          <input
            type="checkbox"
            name="isNewArrival"
            checked={form.isNewArrival}
            onChange={handleChange}
          />
          Show in New Arrivals
        </label>

        <label>
          <input
            type="checkbox"
            name="isSpotlight"
            checked={form.isSpotlight}
            onChange={handleChange}
          />
          Show in Spotlight
        </label>

        <button type="submit">
          Update Product
        </button>
      </form>
    </div>
  );
};

export default EditProduct;
