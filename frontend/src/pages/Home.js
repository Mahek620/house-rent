import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const Home = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    keyword: "",
    city: "",
    type: "",
    minPrice: "",
    maxPrice: "",
    bedrooms: "",
  });

  const fetchProperties = async (params = {}) => {
    setLoading(true);
    try {
      const cleaned = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== "" && v !== null)
      );
      const { data } = await api.get("/properties", { params: cleaned });
      setProperties(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProperties(filters);
  };

  const handleReset = () => {
    const empty = { keyword: "", city: "", type: "", minPrice: "", maxPrice: "", bedrooms: "" };
    setFilters(empty);
    fetchProperties(empty);
  };

  return (
    <div className="container">
      <h2 className="mb-4">Find Your Next Home</h2>

      <form className="card p-3 mb-4 shadow-sm" onSubmit={handleSearch}>
        <div className="row g-2">
          <div className="col-md-3">
            <input
              className="form-control"
              placeholder="Search keyword / area"
              name="keyword"
              value={filters.keyword}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-2">
            <input
              className="form-control"
              placeholder="City"
              name="city"
              value={filters.city}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-2">
            <select className="form-select" name="type" value={filters.type} onChange={handleChange}>
              <option value="">Any Type</option>
              <option>Apartment</option>
              <option>House</option>
              <option>Villa</option>
              <option>Studio</option>
              <option>PG/Hostel</option>
            </select>
          </div>
          <div className="col-md-2">
            <input
              type="number"
              className="form-control"
              placeholder="Min Price"
              name="minPrice"
              value={filters.minPrice}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-2">
            <input
              type="number"
              className="form-control"
              placeholder="Max Price"
              name="maxPrice"
              value={filters.maxPrice}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-1 d-grid">
            <button className="btn btn-primary" type="submit">
              Search
            </button>
          </div>
        </div>
        <div className="mt-2">
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleReset}>
            Reset filters
          </button>
        </div>
      </form>

      {loading ? (
        <p>Loading properties...</p>
      ) : properties.length === 0 ? (
        <div className="alert alert-info">No properties match your search yet.</div>
      ) : (
        <div className="row g-4">
          {properties.map((p) => (
            <div className="col-md-4" key={p._id}>
              <div className="card h-100 shadow-sm property-card">
                <img
                  src={p.images?.[0] || "https://via.placeholder.com/400x200?text=No+Image"}
                  className="card-img-top"
                  alt={p.title}
                />
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{p.title}</h5>
                  <p className="text-muted mb-1">
                    {p.location}, {p.city}
                  </p>
                  <p className="mb-2">
                    <strong>₹{p.price.toLocaleString()}</strong> / month &middot; {p.bedrooms} BHK
                  </p>
                  <Link to={`/properties/${p._id}`} className="btn btn-outline-primary mt-auto">
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
