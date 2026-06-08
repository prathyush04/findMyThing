import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import api from '../utils/api';
import ChatWindow from '../components/ChatWindow';

const ItemDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [claimMessage, setClaimMessage] = useState('');
  const [proofImage, setProofImage] = useState(null);
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  const [claimStatus, setClaimStatus] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);
  
  const [myClaims, setMyClaims] = useState([]);

  useEffect(() => {
    fetchItem();
    if (user) {
      fetchMyClaims();
    }
  }, [id, user]);

  const fetchItem = async () => {
    try {
      const response = await api.get(`/items/${id}`);
      setItem(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyClaims = async () => {
    try {
      const response = await api.get('/claims/my');
      setMyClaims(response.data.filter(c => c.itemId === parseInt(id)));
    } catch (error) {
      console.error('Failed to fetch user claims', error);
    }
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    setSubmittingClaim(true);
    try {
      const data = new FormData();
      data.append('itemId', id);
      data.append('message', claimMessage);
      data.append('fullName', fullName);
      data.append('phoneNumber', phoneNumber);
      data.append('email', email);
      data.append('address', address);

      if (proofImage) {
        data.append('proofImage', proofImage);
      }

      await api.post('/claims', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setClaimStatus('Claim submitted successfully! The admin will review it soon.');
      fetchMyClaims(); // Refresh to hide the form
    } catch (err) {
      setClaimStatus('Failed to submit claim. ' + (err.response?.data || ''));
    } finally {
      setSubmittingClaim(false);
    }
  };

  const handleMarkAsReturned = async () => {
    try {
      await api.put(`/items/${id}/returned`);
      fetchItem(); // refresh to show Returned status
    } catch (err) {
      alert('Failed to mark item as returned. ' + (err.response?.data || ''));
    }
  };

  if (loading) return <div className="text-center mt-4">Loading...</div>;
  if (!item) return <div className="text-center mt-4">Item not found.</div>;

  const pendingClaim = myClaims.find(c => c.status === 'Pending');
  const rejectedClaim = myClaims.find(c => c.status === 'Rejected');
  const approvedClaim = myClaims.find(c => c.status === 'Approved');
  
  const isFounder = user?.username === item.username;
  const isHandoverPhase = item.status === 'Pending Handover';
  const isReturned = item.status === 'Returned';
  
  // Show chat if we are in handover phase AND we are founder or the approved claimer.
  const showChat = isHandoverPhase && (isFounder || approvedClaim);

  // Can show claim form if user isn't founder and they don't already have a claim
  const canShowClaimForm = !isFounder && !pendingClaim && !approvedClaim;

  return (
    <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
      <div className="card" style={{ flex: '2', minWidth: '300px' }}>
        {item.imageUrl && (
          <img src={item.imageUrl} alt={item.title} className="img-fluid" style={{ width: '100%', maxHeight: '400px', objectFit: 'cover' }} />
        )}
        <div className="card-body">
          <div className="flex justify-between items-center mb-3">
            <span className={`badge badge-${item.type.toLowerCase()}`}>{item.type}</span>
            <span className={`badge badge-${item.status === 'Open' ? 'open' : item.status === 'Pending Handover' ? 'success' : 'lost'}`}>
              {item.status}
            </span>
          </div>
          <h1 className="page-title mb-2">{item.title}</h1>
          <p className="text-muted mb-4">Posted by {item.username} on {new Date(item.createdAt).toLocaleDateString()}</p>
          
          <div className="mb-4">
            <h3 className="section-title">Description</h3>
            <p>{item.description}</p>
          </div>

          <div className="flex gap-4">
            <div>
              <strong>Category:</strong> <br/><span className="text-muted">{item.category}</span>
            </div>
            <div>
              <strong>Location:</strong> <br/><span className="text-muted">{item.locationFoundOrLost}</span>
            </div>
            <div>
              <strong>Date:</strong> <br/><span className="text-muted">{new Date(item.dateFoundOrLost).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ flex: '1', minWidth: '300px', alignSelf: 'flex-start' }}>
        
        {/* Founder Handover Controls */}
        {isFounder && isHandoverPhase && (
          <div className="card mb-4" style={{ border: '2px solid var(--success-color)' }}>
            <div className="card-body text-center">
              <h3 className="section-title text-success">Handover in Progress</h3>
              <p className="text-sm mb-3">
                Use the chat below to coordinate. Once the physical handover is complete, click the button below to close this case.
              </p>
              <button className="btn btn-success w-full" onClick={handleMarkAsReturned}>
                {item.type === 'Lost' ? 'I Got It Back' : 'I Gave It Back'}
              </button>
            </div>
          </div>
        )}

        {/* Won Dispute Message (if item was already Returned) */}
        {approvedClaim?.wonDispute && isReturned && !isFounder && (
          <div className="card mb-4" style={{ border: '2px solid var(--primary-color)' }}>
            <div className="card-body">
              <h3 className="section-title text-primary">You won the dispute!</h3>
              <p className="text-sm mb-3">
                Since this item was previously claimed and returned by mistake, the Admin is securely handling the retrieval of your item from the previous claimer. The Admin will contact you soon!
              </p>
            </div>
          </div>
        )}

        {showChat ? (
          <ChatWindow itemId={item.id} currentUsername={user?.username} />
        ) : canShowClaimForm && (
          <div className="card">
            <div className="card-header">
              <h3>{item.type === 'Lost' ? 'Did you find this?' : 'Claim this Item'}</h3>
            </div>
            <div className="card-body">
              {(isHandoverPhase || isReturned) && (
                <div className="badge badge-danger w-full mb-3" style={{ padding: '1rem', fontSize: '0.9rem', whiteSpace: 'normal', textAlign: 'left', background: '#ffebee', color: '#c62828' }}>
                  <strong>Warning:</strong> This item has already been claimed by someone else. Only submit a claim if you are the true owner and wish to dispute the current claim.
                </div>
              )}

              {claimStatus ? (
                <div className="badge badge-success w-full mb-3" style={{ padding: '1rem', fontSize: '1rem', whiteSpace: 'normal', textAlign: 'left' }}>
                  {claimStatus}
                </div>
              ) : (
                <form onSubmit={handleClaimSubmit}>
                  {rejectedClaim && (
                    <div className="badge badge-lost w-full mb-4" style={{ padding: '1rem', fontSize: '0.9rem', whiteSpace: 'normal', textAlign: 'left' }}>
                      <strong>Your previous claim was rejected:</strong> {rejectedClaim.adminFeedback}
                      <br/><br/>You may re-apply below with better proof.
                    </div>
                  )}

                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-control" value={fullName} onChange={e => setFullName(e.target.value)} required />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input type="text" className="form-control" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} required />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Hostel / Residence Address</label>
                    <input type="text" className="form-control" value={address} onChange={e => setAddress(e.target.value)} required />
                  </div>

                  <div className="form-group mt-3">
                    <label className="form-label">Message & Specific Details</label>
                    <textarea className="form-control" rows="3" placeholder="Describe specific details..." value={claimMessage} onChange={e => setClaimMessage(e.target.value)} required />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Proof (Image/Receipt)</label>
                    <input type="file" className="form-control" accept="image/*" onChange={e => setProofImage(e.target.files[0])} required />
                  </div>

                  <button type="submit" className="btn btn-primary w-full mt-2" disabled={submittingClaim}>
                    {submittingClaim 
                      ? 'Submitting...' 
                      : (isHandoverPhase || isReturned) 
                        ? 'Submit Dispute' 
                        : (item.type === 'Lost' ? 'Submit Discovery' : 'Submit Claim')}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {pendingClaim && (
          <div className="card mt-3">
            <div className="card-body">
               <div className="badge badge-open w-full" style={{ padding: '1rem', fontSize: '1rem', whiteSpace: 'normal', textAlign: 'left' }}>
                  You have a pending claim for this item. Please wait for an admin to review it.
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ItemDetails;
