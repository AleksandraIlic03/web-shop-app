import React, { useState } from 'react';
import './RateSellerModal.css';

const RateSellerModal = ({ isOpen, onClose, seller, product, onSubmit }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [hoveredRating, setHoveredRating] = useState(0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            alert('Molimo vas da date ocenu');
            return;
        }

        try {
            await onSubmit({
                ocena: rating,
                komentar: comment,
                korisnikDobioRecenziju: seller.id,
                proizvodId: product.id
            });
            
            setRating(0);
            setComment('');
            onClose();
        } catch (error) {
            alert('Greška prilikom slanja recenzije');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Ocenite prodavca: {seller.ime} {seller.prezime}</h2>
                
                <form onSubmit={handleSubmit}>
                    <div className="rating-section">
                        <label>Ocena:</label>
                        <div className="stars">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                    key={star}
                                    className={`star ${star <= (hoveredRating || rating) ? 'filled' : ''}`}
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoveredRating(star)}
                                    onMouseLeave={() => setHoveredRating(0)}
                                >
                                    ★
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="comment-section">
                        <label>Komentar:</label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Ostavite komentar o vašem iskustvu..."
                            rows={4}
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="button" onClick={onClose}>Otkaži</button>
                        <button type="submit">Pošalji recenziju</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RateSellerModal;