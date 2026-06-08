import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const Home = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', category: '', status: '' });

  useEffect(() => {
    fetchItems();
  }, [filters]);

  const fetchItems = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.type) params.append('type', filters.type);
      if (filters.category) params.append('category', filters.category);
      if (filters.status) params.append('status', filters.status);

      const response = await api.get(`/items?${params.toString()}`);
      setItems(response.data);
    } catch (error) {
      console.error('Failed to fetch items:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="page-title">Lost & Found Items</h1>
      </div>

      <div className="card mb-4">
        <div className="card-body flex gap-3">
          <select className="form-control" onChange={e => setFilters({...filters, type: e.target.value})}>
            <option value="">All Types</option>
            <option value="Lost">Lost Items</option>
            <option value="Found">Found Items</option>
          </select>
          <select className="form-control" onChange={e => setFilters({...filters, status: e.target.value})}>
            <option value="">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Claimed">Claimed</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center mt-4">Loading items...</div>
      ) : items.length === 0 ? (
        <div className="card card-body text-center mt-4 text-muted">
          No items found matching the criteria.
        </div>
      ) : (
        <div className="items-grid">
          {items.map(item => (
            <div key={item.id} className="card">
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.title} className="item-image" />
              ) : (
                <div className="item-image flex items-center justify-center bg-gray-200 text-muted" style={{ backgroundColor: '#e9ecef' }}>
                  No Image Available
                </div>
              )}
              <div className="card-body">
                <div className="flex justify-between items-center mb-2">
                  <span className={`badge badge-${item.type.toLowerCase()}`}>{item.type}</span>
                  <span className={`badge badge-${item.status.toLowerCase()}`}>{item.status}</span>
                </div>
                <h3 className="section-title mb-1">{item.title}</h3>
                <p className="text-muted mb-2 text-sm">{item.category} &bull; {new Date(item.dateFoundOrLost).toLocaleDateString()}</p>
                <p className="mb-3" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.description}</p>
                <Link to={`/items/${item.id}`} className="btn btn-secondary w-full">View Details</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
