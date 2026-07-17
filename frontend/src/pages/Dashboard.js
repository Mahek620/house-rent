import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const statusColor = { pending: "warning", approved: "success", rejected: "danger", confirmed: "success", cancelled: "danger" };

const Dashboard = () => {
  const [myProperties, setMyProperties] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [receivedBookings, setReceivedBookings] = useState([]);

  const loadAll = async () => {
    const [props, bookings, received] = await Promise.all([
      api.get("/properties/mine/list"),
      api.get("/bookings/mine"),
      api.get("/bookings/received"),
    ]);
    setMyProperties(props.data);
    setMyBookings(bookings.data);
    setReceivedBookings(received.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this listing?")) return;
    await api.delete(`/properties/${id}`);
    loadAll();
  };

  const handleBookingStatus = async (id, status) => {
    await api.put(`/bookings/${id}/status`, { status });
    loadAll();
  };

  return (
    <div className="container">
      <h2 className="mb-4">My Dashboard</h2>

      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4>My Listings</h4>
          <Link to="/properties/new" className="btn btn-sm btn-primary">
            + Post New Listing
          </Link>
        </div>
        {myProperties.length === 0 ? (
          <p className="text-muted">You haven't posted any listings yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered align-middle">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>City</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {myProperties.map((p) => (
                  <tr key={p._id}>
                    <td>{p.title}</td>
                    <td>{p.city}</td>
                    <td>₹{p.price.toLocaleString()}</td>
                    <td>
                      <span className={`badge bg-${statusColor[p.status]} status-badge`}>{p.status}</span>
                    </td>
                    <td>
                      <Link to={`/properties/${p._id}/edit`} className="btn btn-sm btn-outline-secondary me-2">
                        Edit
                      </Link>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mb-5">
        <h4 className="mb-3">Booking Requests Received</h4>
        {receivedBookings.length === 0 ? (
          <p className="text-muted">No one has requested to book your properties yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered align-middle">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Tenant</th>
                  <th>Move-in Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {receivedBookings.map((b) => (
                  <tr key={b._id}>
                    <td>{b.property?.title}</td>
                    <td>
                      {b.tenant?.name} <br />
                      <small className="text-muted">{b.tenant?.email}</small>
                    </td>
                    <td>{new Date(b.moveInDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge bg-${statusColor[b.status]} status-badge`}>{b.status}</span>
                    </td>
                    <td>
                      {b.status === "pending" && (
                        <>
                          <button
                            className="btn btn-sm btn-success me-2"
                            onClick={() => handleBookingStatus(b._id, "confirmed")}
                          >
                            Confirm
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleBookingStatus(b._id, "cancelled")}
                          >
                            Decline
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h4 className="mb-3">My Booking Requests</h4>
        {myBookings.length === 0 ? (
          <p className="text-muted">You haven't requested any bookings yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered align-middle">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Move-in Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {myBookings.map((b) => (
                  <tr key={b._id}>
                    <td>{b.property?.title}</td>
                    <td>{new Date(b.moveInDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge bg-${statusColor[b.status]} status-badge`}>{b.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
