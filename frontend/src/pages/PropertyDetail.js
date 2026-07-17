import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const PropertyDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [moveInDate, setMoveInDate] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const { data } = await api.get(`/properties/${id}`);
        setProperty(data);
      } catch (err) {
        setStatus({ type: "danger", text: "Property not found." });
      }
    };
    fetchProperty();
  }, [id]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      await api.post("/bookings", { propertyId: id, moveInDate, message });
      setStatus({ type: "success", text: "Booking request sent to the owner!" });
      setMoveInDate("");
      setMessage("");
    } catch (err) {
      setStatus({ type: "danger", text: err.response?.data?.message || "Booking failed." });
    }
  };

  if (!property) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <div className="row g-4">
        <div className="col-md-7">
          <img
            src={property.images?.[0] || "https://via.placeholder.com/700x400?text=No+Image"}
            alt={property.title}
            className="img-fluid rounded shadow-sm mb-3"
          />
          <h2>{property.title}</h2>
          <p className="text-muted">
            {property.location}, {property.city}
          </p>
          <p>{property.description}</p>
          <ul className="list-inline">
            <li className="list-inline-item badge bg-secondary">{property.type}</li>
            <li className="list-inline-item badge bg-secondary">{property.bedrooms} Bed</li>
            <li className="list-inline-item badge bg-secondary">{property.bathrooms} Bath</li>
            {property.areaSqft && (
              <li className="list-inline-item badge bg-secondary">{property.areaSqft} sqft</li>
            )}
          </ul>
          {property.amenities?.length > 0 && (
            <>
              <h5 className="mt-3">Amenities</h5>
              <ul>
                {property.amenities.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="col-md-5">
          <div className="card shadow-sm p-3">
            <h4>₹{property.price.toLocaleString()} / month</h4>
            <p className="text-muted">
              Listed by {property.owner?.name} ({property.owner?.email})
            </p>

            {status.text && <div className={`alert alert-${status.type}`}>{status.text}</div>}

            <form onSubmit={handleBooking}>
              <div className="mb-3">
                <label className="form-label">Preferred Move-in Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={moveInDate}
                  onChange={(e) => setMoveInDate(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Message to Owner</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell the owner a bit about yourself..."
                />
              </div>
              <button className="btn btn-primary w-100" type="submit">
                Request to Book
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;
