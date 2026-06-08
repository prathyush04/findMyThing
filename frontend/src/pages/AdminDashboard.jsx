import { useState, useEffect } from 'react';
import api from '../utils/api';

const AdminDashboard = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    try {
      const response = await api.get('/claims');
      setClaims(response.data);
    } catch (error) {
      console.error('Failed to fetch claims:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus, feedback = '') => {
    try {
      await api.put(`/claims/${id}/status`, { status: newStatus, adminFeedback: feedback });
      fetchClaims();
    } catch (error) {
      console.error('Failed to update status', error);
      alert('Failed to update claim status.');
    }
  };

  if (loading) return <div className="text-center mt-4">Loading claims...</div>;

  return (
    <div>
      <h1 className="page-title">Admin Dashboard</h1>
      <h2 className="section-title mb-3">Pending Claim Requests</h2>

      {claims.length === 0 ? (
        <div className="card card-body text-center text-muted">No claim requests found.</div>
      ) : (
        <div className="flex" style={{ flexDirection: 'column', gap: '1rem' }}>
          {claims.map(claim => (
            <div key={claim.id} className="card">
              <div className="card-body flex gap-4" style={{ flexWrap: 'wrap' }}>
                <div style={{ flex: '1', minWidth: '200px' }}>
                  <img src={claim.proofUrl} alt="Proof" className="img-fluid" style={{ borderRadius: '8px', maxHeight: '200px', objectFit: 'cover' }} />
                </div>
                <div style={{ flex: '3', minWidth: '300px' }}>
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="section-title" style={{ marginBottom: 0 }}>
                      Item: {claim.itemTitle}
                      <span className={`badge badge-${claim.itemType?.toLowerCase()} ml-2`} style={{ marginLeft: '10px' }}>
                        {claim.itemType === 'Lost' ? 'DISCOVERY' : 'CLAIM'}
                      </span>
                      {(claim.itemStatus === 'Pending Handover' || claim.itemStatus === 'Returned') && (
                        <span className="badge badge-danger ml-2" style={{ marginLeft: '10px' }}>DISPUTE</span>
                      )}
                    </h3>
                    <span className={`badge badge-${claim.status === 'Pending' ? 'open' : claim.status === 'Approved' ? 'success' : 'lost'}`}>
                      {claim.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted mb-3">
                    {claim.itemType === 'Lost' ? 'Found by' : 'Claimed by'} <strong>{claim.requesterName}</strong> on {new Date(claim.createdAt).toLocaleDateString()}
                  </p>
                  
                  <div style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem' }}>
                    <strong>Contact Details:</strong>
                    <ul style={{ listStyleType: 'none', padding: 0, margin: '0.5rem 0 0 0' }}>
                      <li><strong>Name:</strong> {claim.fullName}</li>
                      <li><strong>Phone:</strong> {claim.phoneNumber}</li>
                      <li><strong>Email:</strong> {claim.email}</li>
                      <li><strong>Address:</strong> {claim.address}</li>
                    </ul>
                  </div>

                  <p className="mb-4"><strong>Message:</strong> {claim.message}</p>
                  
                  {claim.status === 'Pending' && (
                    <div className="mt-3">
                      <div className="form-group mb-2">
                        <textarea 
                          id={`feedback-${claim.id}`}
                          className="form-control" 
                          placeholder="Rejection reason (optional)" 
                          rows="2"
                        ></textarea>
                      </div>
                      <div className="flex gap-2">
                        <button className="btn btn-success" onClick={() => handleStatusUpdate(claim.id, 'Approved')}>Approve Claim</button>
                        <button className="btn btn-danger" onClick={() => {
                          const feedback = document.getElementById(`feedback-${claim.id}`).value;
                          handleStatusUpdate(claim.id, 'Rejected', feedback);
                        }}>Reject Claim</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
