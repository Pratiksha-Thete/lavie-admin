
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LayoutDashboard, Plus, X } from "lucide-react";
import API from "../services/api";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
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

  // MAIN IMAGE
  const [image, setImage] = useState(null);
  const [currentImage, setCurrentImage] = useState("");

  // ADDITIONAL IMAGES
  const [currentImages, setCurrentImages] = useState([]);
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  // COLOURS AND FEATURES
  const [colors, setColors] = useState([]);
  const [features, setFeatures] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // FETCH EXISTING PRODUCT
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
          category: product.category || "Sling Bags",
          stock: product.stock ?? "",
          material: product.material || "",
          dimensions: product.dimensions || "",
          careInstructions: product.careInstructions || "",
          isFeatured: product.isFeatured || false,
          isNewArrival: product.isNewArrival || false,
          isSpotlight: product.isSpotlight || false,
        });

        setCurrentImage(product.image || "");
        setCurrentImages(product.images || []);
        setColors(product.colors || []);
        setFeatures((product.features || []).join("\n"));

      } catch (error) {
        console.error("Error fetching product:", error);
        alert("Unable to fetch product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // SELECT NEW MAIN IMAGE
  const handleMainImageChange = (e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(selectedImage.type)) {
      alert("Please select JPG, PNG, WEBP or AVIF image.");
      e.target.value = "";
      return;
    }

    setImage(selectedImage);
  };

  // SELECT ADDITIONAL IMAGES
  const handleAdditionalImages = (e) => {
    const selectedFiles = Array.from(e.target.files);

    if (!selectedFiles.length) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (
      selectedFiles.some(
        (file) => !allowedTypes.includes(file.type)
      )
    ) {
      alert("Please select JPG, PNG, WEBP or AVIF images.");
      e.target.value = "";
      return;
    }

    if (selectedFiles.length + images.length > 5) {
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

  // REMOVE SELECTED IMAGE
  const removeSelectedImage = (index) => {
    URL.revokeObjectURL(imagePreviews[index]);

    setImages((prev) =>
      prev.filter((_, i) => i !== index)
    );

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

  // REMOVE COLOUR
  const removeColor = (index) => {
    setColors((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (colors.some((color) => !color.name.trim())) {
      alert("Please enter a name for every colour.");
      return;
    }

    try {
      setSaving(true);

      const productData = new FormData();

      // BASIC INFORMATION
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

      // ADDITIONAL INFORMATION
      productData.append("material", form.material);
      productData.append("dimensions", form.dimensions);
      productData.append(
        "careInstructions",
        form.careInstructions
      );

      // FEATURES
      const featureList = features
        .split("\n")
        .map((feature) => feature.trim())
        .filter(Boolean);

      productData.append(
        "features",
        JSON.stringify(featureList)
      );

      // COLOURS
      productData.append("colors", JSON.stringify(colors));

      // PRODUCT COLLECTIONS
      productData.append("isFeatured", form.isFeatured);
      productData.append("isNewArrival", form.isNewArrival);
      productData.append("isSpotlight", form.isSpotlight);

      // MAIN IMAGE
      if (image) {
        productData.append("image", image);
      }

      // ADDITIONAL IMAGES
      images.forEach((file) => {
        productData.append("images", file);
      });

      await API.put(`/products/${id}`, productData);

      alert("Product updated successfully!");

      navigate("/products");

    } catch (error) {
      console.error("Error updating product:", error);

      alert(
        error.response?.data?.message ||
        "Failed to update product"
      );

    } finally {
      setSaving(false);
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

        <button
          type="button"
          onClick={() => navigate("/")}
        >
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

        {/* BASIC INFORMATION */}

        <h2>Basic Information</h2>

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
          placeholder="Product Description"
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

        {/* PRODUCT CATEGORY */}

        <select
          name="category"
          value={form.category}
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
          value={form.stock}
          onChange={handleChange}
          placeholder="Available Stock"
          min="0"
          required
        />

        {/* MAIN IMAGE */}

        <h2>Product Images</h2>

        <label>Current Main Image</label>

        {currentImage && (
          <img
            src={currentImage}
            alt="Current product"
            style={{
              width: "180px",
              height: "180px",
              objectFit: "contain",
              background: "#f3f0e8",
              margin: "10px 0",
            }}
          />
        )}

        <label>Choose New Main Image (Optional)</label>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={handleMainImageChange}
        />

        {image && (
          <p>Selected image: {image.name}</p>
        )}

        {/* ADDITIONAL IMAGES */}

        <h3>Current Additional Images</h3>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            margin: "15px 0",
          }}
        >
          {currentImages.length > 0 ? (
            currentImages.map((img, index) => (
              <img
                key={index}
                src={img}
                alt={`Current product ${index + 1}`}
                style={{
                  width: "120px",
                  height: "130px",
                  objectFit: "contain",
                  background: "#f3f0e8",
                }}
              />
            ))
          ) : (
            <p>No additional images available.</p>
          )}
        </div>

        <p>
          Uploading new additional images will replace the current gallery.
        </p>

        <label>
          Upload New Additional Images (Maximum 5)
        </label>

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
            gap: "12px",
            margin: "15px 0",
          }}
        >
          {imagePreviews.map((preview, index) => (
            <div
              key={index}
              style={{ position: "relative" }}
            >
              <img
                src={preview}
                alt={`New product ${index + 1}`}
                style={{
                  width: "120px",
                  height: "130px",
                  objectFit: "contain",
                  background: "#f3f0e8",
                }}
              />

              <button
                type="button"
                onClick={() => removeSelectedImage(index)}
                style={{
                  position: "absolute",
                  top: "5px",
                  right: "5px",
                }}
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>

        <p>{images.length} of 5 new images selected.</p>

        {/* AVAILABLE COLOURS */}

        <h2>Available Colours</h2>

        {colors.map((color, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "15px",
              flexWrap: "wrap",
            }}
          >
            <input
              type="text"
              placeholder="Colour Name"
              value={color.name || ""}
              onChange={(e) =>
                handleColorChange(index, "name", e.target.value)
              }
              required
            />

            <input
              type="color"
              value={color.code || "#000000"}
              onChange={(e) =>
                handleColorChange(index, "code", e.target.value)
              }
            />

            <button
              type="button"
              onClick={() => removeColor(index)}
            >
              <X size={16} />
              Remove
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
          value={form.material}
          onChange={handleChange}
          placeholder="Material"
        />

        <input
          type="text"
          name="dimensions"
          value={form.dimensions}
          onChange={handleChange}
          placeholder="Dimensions (e.g. 25 x 18 x 10 cm)"
        />

        <textarea
          value={features}
          onChange={(e) => setFeatures(e.target.value)}
          placeholder="Product Features (one feature per line)"
          rows="5"
        />

        <textarea
          name="careInstructions"
          value={form.careInstructions}
          onChange={handleChange}
          placeholder="Care Instructions"
        />

        {/* PRODUCT COLLECTIONS */}

        <h2>Product Collections</h2>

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

        <button type="submit" disabled={saving}>
          {saving ? "Updating Product..." : "Update Product"}
        </button>

      </form>
    </div>
  );
};

export default EditProduct;
