import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const ReportItem = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Electronics',
    locationFoundOrLost: '',
    dateFoundOrLost: new Date().toISOString().split('T')[0],
    type: 'Lost'
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => data.append(key, formData[key]));
      if (image) {
        data.append('image', image);
      }

      await api.post('/items', data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      navigate('/');
    } catch (err) {
      setError('Failed to report item. ' + (err.response?.data || ''));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="card">
        <div className="card-header">
          <h2>Report an Item</h2>
        </div>
        <div className="card-body">
          {error && <div className="badge badge-lost mb-3 w-full" style={{ padding: '0.75rem', fontSize: '1rem' }}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="flex gap-3 mb-3">
              <div className="form-group w-full">
                <label className="form-label">Type</label>
                <select 
                  className="form-control"
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value})}
                >
                  <option value="Lost">I lost something</option>
                  <option value="Found">I found something</option>
                </select>
              </div>
              <div className="form-group w-full">
                <label className="form-label">Category</label>
                <select 
                  className="form-control"
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Books">Books/Stationery</option>
                  <option value="Clothing">Clothing/Accessories</option>
                  <option value="Wallet/ID">Wallet/ID Cards</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Title</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Blue iPhone 13"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                rows="4"
                placeholder="Provide details that can help identify the item..."
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                required
              />
            </div>

            <div className="flex gap-3 mb-3">
              <div className="form-group w-full">
                <label className="form-label">Location (Found or Lost)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Library 2nd Floor"
                  value={formData.locationFoundOrLost}
                  onChange={e => setFormData({...formData, locationFoundOrLost: e.target.value})}
                  required
                />
              </div>
              <div className="form-group w-full">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={formData.dateFoundOrLost}
                  onChange={e => setFormData({...formData, dateFoundOrLost: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Upload Image (Optional)</label>
              <input
                type="file"
                className="form-control"
                accept="image/*"
                onChange={e => setImage(e.target.files[0])}
              />
            </div>

            <button type="submit" className="btn btn-primary w-full mt-3" disabled={loading}>
              {loading ? 'Submitting...' : 'Report Item'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReportItem;
