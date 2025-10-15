import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './RateSellerPage.css';

export default function RateSellerPage() {
  const { productId, sellerId } = useParams();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [product, setProduct] = useState(null);
  const [seller, setSeller] = useState(null);
  const navigate = useNavigate();

  const loadProductAndSeller = useCallback(async () => {
    try {
      const productResponse = await fetch(`http://localhost:3000/products/${productId}`);
      const productData = await productResponse.json();
      setProduct(productData);

      const sellerResponse = await fetch(`http://localhost:3000/user/${sellerId}`);
      const sellerData = await sellerResponse.json();
      setSeller(sellerData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }, [productId, sellerId]);

  useEffect(() => {
    loadProductAndSeller();
  }, [loadProductAndSeller]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const currentUser = JSON.parse(localStorage.getItem("currentUser"));
      
      const response = await fetch('http://localhost:3000/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-data': JSON.stringify(currentUser)
        },
        body: JSON.stringify({
          rating: parseInt(rating),
          comment: comment,
          reviewedUserId: sellerId,
          productId: productId
        })
      });

      if (response.ok) {
        alert('Recenzija je uspešno poslata!');
        navigate('/purchases');
      } else {
        const errorData = await response.json();
        alert('Greška: ' + errorData.error);
      }
    } catch (error) {
      alert('Greška: ' + error.message);
    }
  };

  if (!product || !seller) {
    return <div>Učitava se...</div>;
  }

  return (
    <div className="rate-seller-page">
      <div className="rate-seller-container">
        <h2>Oceni prodavca</h2>
        
        <div className="product-info">
          <h3>Proizvod: {product.name}</h3>
          <p>Cena: {product.price} RSD</p>
        </div>

        <div className="seller-info">
          <h3>Prodavac: {seller.firstName} {seller.lastName}</h3>
          <p>Email: {seller.email}</p>
        </div>

        <form onSubmit={handleSubmit} className="rating-form">
          <div className="form-group">
            <label htmlFor="rating">Ocena (1-5):</label>
            <select 
              id="rating"
              value={rating} 
              onChange={(e) => setRating(e.target.value)}
              required
            >
              <option value={5}>5 - Odličan</option>
              <option value={4}>4 - Vrlo dobar</option>
              <option value={3}>3 - Dobar</option>
              <option value={2}>2 - Loš</option>
              <option value={1}>1 - Vrlo loš</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="comment">Komentar:</label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              placeholder="Unesite vaš komentar..."
            />
          </div>

          <div className="button-group">
            <button type="submit" className="submit-btn">
              Posalji recenziju
            </button>
            <button 
              type="button" 
              className="cancel-btn"
              onClick={() => navigate('/purchases')}
            >
              Otkaži
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}