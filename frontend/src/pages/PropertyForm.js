import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

const emptyForm = {
  title: "",
  description: "",
  type: "Apartment",
  price: "",
  location: "",
  city: "",
  bedrooms: 1,
  bathrooms: 1,
  areaSqft: "",
  images: "",
  amenities: "",
};

const PropertyForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.get(`/properties/${id}`).then(({ data }) => {
        setForm({
          ...data,
          images: (data.images || []).join(", "),
          amenities: (data.amenities || []).join(", "),
        });
      });
    }
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      ...form,
      price: Number(form.price),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      areaSqft: form.areaSqft ? Number(form.areaSqft) : undefined,
      images: form.images ? form.images.split(",").map((s) => s.trim()) : [],
      amenities: form.amenities ? form.amenities.split(",").map((s) => s.trim()) : [],
    };

    try {
      if (isEdit) {
        await api.put(`/properties/${id}`, payload);
      } else {
        await api.post("/properties", payload);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong saving the listing.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "700px" }}>
      <h3 className="mb-3">{isEdit ? "Edit Listing" : "Post a New Listing"}</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <form className="card p-4 shadow-sm" onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input className="form-control" name="title" value={form.title} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            className="form-control"
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            required
          />
        </div>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Type</label>
            <select className="form-select" name="type" value={form.type} onChange={handleChange}>
              <option>Apartment</option>
              <option>House</option>
              <option>Villa</option>
              <option>Studio</option>
              <option>PG/Hostel</option>
            </select>
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Price (per month)</label>
            <input
              type="number"
              className="form-control"
              name="price"
              value={form.price}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Location / Area</label>
            <input
              className="form-control"
              name="location"
              value={form.location}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">City</label>
            <input className="form-control" name="city" value={form.city} onChange={handleChange} required />
          </div>
        </div>
        <div className="row">
          <div className="col-md-4 mb-3">
            <label className="form-label">Bedrooms</label>
            <input
              type="number"
              className="form-control"
              name="bedrooms"
              value={form.bedrooms}
              onChange={handleChange}
              min={0}
            />
          </div>
          <div className="col-md-4 mb-3">
            <label className="form-label">Bathrooms</label>
            <input
              type="number"
              className="form-control"
              name="bathrooms"
              value={form.bathrooms}
              onChange={handleChange}
              min={0}
            />
          </div>
          <div className="col-md-4 mb-3">
            <label className="form-label">Area (sqft)</label>
            <input
              type="number"
              className="form-control"
              name="areaSqft"
              value={form.areaSqft}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label">Image URLs (comma-separated)</label>
          <input className="form-control" name="images" value={form.images} onChange={handleChange} />
        </div>
        <div className="mb-3">
          <label className="form-label">Amenities (comma-separated)</label>
          <input className="form-control" name="amenities" value={form.amenities} onChange={handleChange} />
        </div>
        <button className="btn btn-primary w-100" disabled={loading}>
          {loading ? "Saving..." : isEdit ? "Update Listing" : "Submit Listing for Approval"}
        </button>
      </form>
    </div>
  );
};

export default PropertyForm;
