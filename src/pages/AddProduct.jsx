
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import API from "../services/api";

function AddProduct() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    category: "Sling Bags",
    stock: "",
    isFeatured: false,
    isNewArrival: false,
    isSpotlight: false,
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(selectedImage.type)) {
      alert("Please select a JPG, PNG, WEBP or AVIF image.");
      e.target.value = "";
      return;
    }

    setImage(selectedImage);

    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreview(previewUrl);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      alert("Please select a product image.");
      return;
    }

    try {
      const productData = new FormData();

      productData.append("name", formData.name);
      productData.append("description", formData.description);
      productData.append("price", Number(formData.price));

      if (formData.originalPrice) {
        productData.append(
          "originalPrice",
          Number(formData.originalPrice)
        );
      }

      productData.append("category", formData.category);
      productData.append("stock", Number(formData.stock));
      productData.append("isFeatured", formData.isFeatured);
      productData.append("isNewArrival", formData.isNewArrival);
      productData.append("isSpotlight", formData.isSpotlight);
      productData.append("image", image);

      await API.post("/products", productData);

      alert("Product added successfully!");

      setFormData({
        name: "",
        description: "",
        price: "",
        originalPrice: "",
        category: "Sling Bags",
        stock: "",
        isFeatured: false,
        isNewArrival: false,
        isSpotlight: false,
      });

      setImage(null);
      setImagePreview("");

      navigate("/products");
    } catch (error) {
      console.error("Error adding product:", error);

      alert(
        error.response?.data?.message ||
          "Failed to add product. Please try again."
      );
    }
  };

  return (
    <div className="product-form-page">
      <div className="page-navigation">
        <button type="button" onClick={() => navigate("/")}>
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
      </div>

      <h1>Add New Product</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Product Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          placeholder="Product Description"
          value={formData.description}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="price"
          placeholder="Selling Price"
          value={formData.price}
          onChange={handleChange}
          min="0"
          required
        />

        <input
          type="number"
          name="originalPrice"
          placeholder="Original Price (Optional)"
          value={formData.originalPrice}
          onChange={handleChange}
          min="0"
        />

        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
        >
          <option value="Sling Bags">Sling Bags</option>
          <option value="Tote & Large Bags">
            Tote & Large Bags
          </option>
          <option value="Clutch & Wallet">Clutch & Wallet</option>
          <option value="Satchel Bags">Satchel Bags</option>
        </select>

        <label>Product Image</label>

        <input
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif"
          onChange={handleImageChange}
          required
        />

        {imagePreview && (
          <div style={{ margin: "15px 0" }}>
            <p>Image Preview:</p>

            <img
              src={imagePreview}
              alt="Selected product"
              style={{
                width: "220px",
                height: "250px",
                objectFit: "contain",
                background: "#f3f0e8",
                display: "block",
                border: "1px solid #ddd",
              }}
            />

            <p>
              Selected file: {image.name} (
              {(image.size / (1024 * 1024)).toFixed(2)} MB)
            </p>
          </div>
        )}

        <input
          type="number"
          name="stock"
          placeholder="Available Stock"
          value={formData.stock}
          onChange={handleChange}
          min="0"
          required
        />

        <label>
          <input
            type="checkbox"
            name="isFeatured"
            checked={formData.isFeatured}
            onChange={handleChange}
          />
          Show in Best Sellers
        </label>

        <label>
          <input
            type="checkbox"
            name="isNewArrival"
            checked={formData.isNewArrival}
            onChange={handleChange}
          />
          Show in New Arrivals
        </label>

        <label>
          <input
            type="checkbox"
            name="isSpotlight"
            checked={formData.isSpotlight}
            onChange={handleChange}
          />
          Show in Spotlight
        </label>

        <button type="submit">Add Product</button>
      </form>
    </div>
  );
}

export default AddProduct;
