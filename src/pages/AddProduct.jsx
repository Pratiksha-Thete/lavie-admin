
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, X } from "lucide-react";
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
    material: "",
    dimensions: "",
    careInstructions: "",
    isFeatured: false,
    isNewArrival: false,
    isSpotlight: false,
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const [colors, setColors] = useState([]);
  const [features, setFeatures] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const isValidImage = (file) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    return allowedTypes.includes(file.type);
  };

  // MAIN IMAGE
  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) return;

    if (!isValidImage(selectedImage)) {
      alert("Please select a JPG, PNG, WEBP or AVIF image.");
      e.target.value = "";
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImage(selectedImage);
    setImagePreview(URL.createObjectURL(selectedImage));
  };

  // ADDITIONAL IMAGES
  const handleAdditionalImages = (e) => {
    const selectedFiles = Array.from(e.target.files);

    if (selectedFiles.length === 0) return;

    if (selectedFiles.some((file) => !isValidImage(file))) {
      alert("Please select only JPG, PNG, WEBP or AVIF images.");
      e.target.value = "";
      return;
    }

    if (images.length + selectedFiles.length > 5) {
      alert("You can upload a maximum of 5 additional images.");
      e.target.value = "";
      return;
    }

    setImages((prev) => [...prev, ...selectedFiles]);

    setImagePreviews((prev) => [
      ...prev,
      ...selectedFiles.map((file) => URL.createObjectURL(file)),
    ]);

    e.target.value = "";
  };

  const removeAdditionalImage = (index) => {
    URL.revokeObjectURL(imagePreviews[index]);

    setImages((prev) => prev.filter((_, i) => i !== index));

    setImagePreviews((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // ADD COLOUR
  const addColor = () => {
    setColors((prev) => [
      ...prev,
      {
        name: "",
        code: "#000000",
        image: "",
        imageFile: null,
        imagePreview: "",
      },
    ]);
  };

  // UPDATE COLOUR
  const handleColorChange = (index, field, value) => {
    setColors((prev) =>
      prev.map((color, i) =>
        i === index
          ? { ...color, [field]: value }
          : color
      )
    );
  };

  // COLOUR IMAGE
  const handleColorImageChange = (index, e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) return;

    if (!isValidImage(selectedImage)) {
      alert("Please select a JPG, PNG, WEBP or AVIF image.");
      e.target.value = "";
      return;
    }

    const preview = URL.createObjectURL(selectedImage);

    setColors((prev) =>
      prev.map((color, i) => {
        if (i === index) {
          if (color.imagePreview) {
            URL.revokeObjectURL(color.imagePreview);
          }

          return {
            ...color,
            imageFile: selectedImage,
            imagePreview: preview,
          };
        }

        return color;
      })
    );

    e.target.value = "";
  };

  // REMOVE COLOUR
  const removeColor = (index) => {
    const selectedColor = colors[index];

    if (selectedColor?.imagePreview) {
      URL.revokeObjectURL(selectedColor.imagePreview);
    }

    setColors((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // SUBMIT PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      alert("Please select a main product image.");
      return;
    }

    if (colors.some((color) => !color.name.trim())) {
      alert("Please enter a name for every colour.");
      return;
    }

    if (colors.some((color) => !color.imageFile)) {
      alert("Please upload an image for every colour.");
      return;
    }

    try {
      setLoading(true);

      const productData = new FormData();

      // BASIC INFORMATION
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

      // ADDITIONAL INFORMATION
      productData.append("material", formData.material);
      productData.append("dimensions", formData.dimensions);
      productData.append(
        "careInstructions",
        formData.careInstructions
      );

      // FEATURES
      const featureList = features
        .split("\n")
        .map((feature) => feature.trim())
        .filter(Boolean);

      productData.append("features", JSON.stringify(featureList));

      // COLOUR INFORMATION
      const colorData = colors.map((color) => ({
        name: color.name,
        code: color.code,
        image: "",
      }));

      productData.append("colors", JSON.stringify(colorData));

      // COLOUR IMAGES
      const colorImageIndexes = [];

      colors.forEach((color, index) => {
        if (color.imageFile) {
          productData.append("colorImages", color.imageFile);
          colorImageIndexes.push(index);
        }
      });

      productData.append(
        "colorImageIndexes",
        JSON.stringify(colorImageIndexes)
      );

      // PRODUCT COLLECTIONS
      productData.append("isFeatured", formData.isFeatured);
      productData.append("isNewArrival", formData.isNewArrival);
      productData.append("isSpotlight", formData.isSpotlight);

      // MAIN IMAGE
      productData.append("image", image);

      // ADDITIONAL IMAGES
      images.forEach((file) => {
        productData.append("images", file);
      });

      await API.post("/products", productData);

      alert("Product added successfully!");
      navigate("/products");

    } catch (error) {
      console.error("Error adding product:", error);

      alert(
        error.response?.data?.message ||
        "Failed to add product. Please try again."
      );

    } finally {
      setLoading(false);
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

        {/* BASIC INFORMATION */}

        <h2>Basic Information</h2>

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

        {/* PRODUCT CATEGORY */}

        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
        >
          <option value="Sling Bags">Sling Bags</option>
          <option value="Tote & Large Bags">Tote & Large Bags</option>
          <option value="Clutch & Wallets">Clutch & Wallets</option>
          <option value="Satchel Bags">Satchel Bags</option>
        </select>

        <input
          type="number"
          name="stock"
          placeholder="Available Stock"
          value={formData.stock}
          onChange={handleChange}
          min="0"
          required
        />

        {/* PRODUCT IMAGES */}

        <h2>Product Images</h2>

        <label>Main Product Image</label>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={handleImageChange}
          required
        />

        {imagePreview && (
          <div style={{ margin: "15px 0" }}>
            <p>Main Image Preview:</p>

            <img
              src={imagePreview}
              alt="Main product"
              style={{
                width: "220px",
                height: "250px",
                objectFit: "contain",
                background: "#f3f0e8",
                border: "1px solid #ddd",
              }}
            />
          </div>
        )}

        <label>Additional Images (Maximum 5)</label>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          onChange={handleAdditionalImages}
          disabled={images.length >= 5}
        />

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "15px",
            margin: "15px 0",
          }}
        >
          {imagePreviews.map((preview, index) => (
            <div key={index} style={{ position: "relative" }}>
              <img
                src={preview}
                alt={`Product ${index + 1}`}
                style={{
                  width: "120px",
                  height: "130px",
                  objectFit: "contain",
                  background: "#f3f0e8",
                  border: "1px solid #ddd",
                }}
              />

              <button
                type="button"
                onClick={() => removeAdditionalImage(index)}
                style={{
                  position: "absolute",
                  top: "5px",
                  right: "5px",
                  border: "none",
                  borderRadius: "50%",
                  background: "#0b1a2e",
                  color: "white",
                  cursor: "pointer",
                  padding: "5px",
                }}
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>

        <p>{images.length} of 5 additional images selected.</p>

        {/* PRODUCT COLOURS */}

        <h2>Available Colours</h2>

        <p>
          Add each available colour and upload a product image
          showing that exact colour.
        </p>

        {colors.map((color, index) => (
          <div
            key={index}
            style={{
              border: "1px solid #ddd",
              padding: "15px",
              marginBottom: "18px",
              borderRadius: "8px",
            }}
          >
            <h3>Colour {index + 1}</h3>

            <input
              type="text"
              placeholder="Colour Name (e.g. Beige)"
              value={color.name}
              onChange={(e) =>
                handleColorChange(index, "name", e.target.value)
              }
              required
            />

            <label>Choose Colour Swatch</label>

            <input
              type="color"
              value={color.code}
              onChange={(e) =>
                handleColorChange(index, "code", e.target.value)
              }
              title="Choose colour"
            />

            <br />

            <label>
              Upload {color.name || "Colour"} Product Image
            </label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => handleColorImageChange(index, e)}
            />

            {color.imagePreview && (
              <div style={{ marginTop: "12px" }}>
                <img
                  src={color.imagePreview}
                  alt={`${color.name} product`}
                  style={{
                    width: "160px",
                    height: "180px",
                    objectFit: "contain",
                    background: "#f3f0e8",
                    border: "1px solid #ddd",
                  }}
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => removeColor(index)}
              style={{ marginTop: "12px" }}
            >
              <X size={16} />
              Remove Colour
            </button>
          </div>
        ))}

        <button type="button" onClick={addColor}>
          <Plus size={16} />
          Add Colour
        </button>

        {/* MORE PRODUCT INFORMATION */}

        <h2>More Product Information</h2>

        <input
          type="text"
          name="material"
          placeholder="Material (e.g. Premium PU Leather)"
          value={formData.material}
          onChange={handleChange}
        />

        <input
          type="text"
          name="dimensions"
          placeholder="Dimensions (e.g. 25 x 18 x 10 cm)"
          value={formData.dimensions}
          onChange={handleChange}
        />

        <textarea
          placeholder="Product Features (Enter each feature on a new line)"
          value={features}
          onChange={(e) => setFeatures(e.target.value)}
          rows="5"
        />

        <textarea
          name="careInstructions"
          placeholder="Care Instructions"
          value={formData.careInstructions}
          onChange={handleChange}
        />

        {/* PRODUCT COLLECTIONS */}

        <h2>Product Collections</h2>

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

        <button type="submit" disabled={loading}>
          {loading ? "Adding Product..." : "Add Product"}
        </button>

      </form>
    </div>
  );
}

export default AddProduct;
