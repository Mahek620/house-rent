import React, { useEffect, useState } from "react";
import api from "../api/axios";

const statusColor = { pending: "warning", approved: "success", rejected: "danger" };

const AdminDashboard = () => {
  const [properties, setProperties] = useState([]);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    const { data } = await api.get("/properties/admin/all");
    setProperties(data);
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatus = async (id, status) => {
    await api.put(`/properties/${id}/status`, { status });
    load();
  };

  const visible = filter === "all" ? properties : properties.filter((p) => p.status === filter);

  return (
    <div className="container">
      <h2 className="mb-4">Admin: Listing Moderation</h2>

      <div className="btn-group mb-3">
        {["all", "pending", "approved", "rejected"].map((f) => (
          <button
            key={f}
            className={`btn btn-sm ${filter === f ? "btn-dark" : "btn-outline-dark"}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="text-muted">No listings in this category.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered align-middle">
            <thead>
              <tr>
                <th>Title</th>
                <th>Owner</th>
                <th>City</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p._id}>
                  <td>{p.title}</td>
                  <td>
                    {p.owner?.name} <br />
                    <small className="text-muted">{p.owner?.email}</small>
                  </td>
                  <td>{p.city}</td>
                  <td>₹{p.price.toLocaleString()}</td>
                  <td>
                    <span className={`badge bg-${statusColor[p.status]} status-badge`}>{p.status}</span>
                  </td>
                  <td>
                    {p.status !== "approved" && (
                      <button
                        className="btn btn-sm btn-success me-2"
                        onClick={() => handleStatus(p._id, "approved")}
                      >
                        Approve
                      </button>
                    )}
                    {p.status !== "rejected" && (
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleStatus(p._id, "rejected")}
                      >
                        Reject
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
