import { useState } from "react";
import "./PendingProductContainer.css"; 

export default function PendingProductContainer({ products, onApprove, onReject }) {
  const [rejectMap, setRejectMap] = useState({});
  const [rejectReason, setRejectReason] = useState({});

  const toggleRejectInput = (id) => {
    setRejectMap(prev => ({ ...prev, [id]: !prev[id] }));
    if (rejectMap[id]) setRejectReason(prev => ({ ...prev, [id]: '' }));
  };

  const handleReasonChange = (id, value) => {
    setRejectReason(prev => ({ ...prev, [id]: value }));
  };

  const handleRejectWithReason = (product, reason) => {
    if (!reason?.trim()) return;
    onReject({ ...product, reason: reason.trim() });
    setRejectMap(prev => ({ ...prev, [product.id]: false }));
    setRejectReason(prev => ({ ...prev, [product.id]: '' }));
  };

  if (!products || products.length === 0) return <p className="ppc-no-products">Nema proizvoda u obradi.</p>;

  console.log("Products in container:", products);

  return (
    <div className="ppc-container">
      {products.map(p => (
        <div key={p.id} className="ppc-card">
          <div className="ppc-header">
            <h3>{p.name}</h3>
            <span className="ppc-price">{p.price} RSD</span>
          </div>

          <div className="ppc-content">
            <div className="ppc-details-grid">
              <p><strong>Kategorija:</strong></p>
              <p>{p.category}</p>
              <p><strong>Kreirano:</strong></p>
              <p>{p.createdAt}</p>
            </div>

            <div className="ppc-actions">
              <button className="ppc-approve-btn" onClick={() => onApprove(p)}>✅ Odobri</button>
              <button className="ppc-reject-toggle-btn" onClick={() => toggleRejectInput(p.id)}>❌ Odbij {rejectMap[p.id] ? '▲' : '▼'}</button>
            </div>
          </div>

          {rejectMap[p.id] && (
            <div className="ppc-reject-reason">
              <input
                type="text"
                placeholder="Unesite razlog odbijanja (obavezno)"
                value={rejectReason[p.id] || ''}
                onChange={(e) => handleReasonChange(p.id, e.target.value)}
                onKeyDown={(e) => { if(e.key==="Enter") handleRejectWithReason(p, rejectReason[p.id]) }}
              />
              <button className="ppc-confirm-reject-btn" onClick={() => handleRejectWithReason(p, rejectReason[p.id])} disabled={!rejectReason[p.id]?.trim()}>Potvrdi</button>
              <button className="ppc-cancel-btn" onClick={() => toggleRejectInput(p.id)}>Odustani</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
