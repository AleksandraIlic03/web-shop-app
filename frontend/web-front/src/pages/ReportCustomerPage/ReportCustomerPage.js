import React, { useState, useEffect } from 'react';
import './ReportCustomerPage.css';

const ReportCustomerModal = ({ isOpen, onClose, buyers }) => {
  const [formData, setFormData] = useState({
    buyerId: '',
    productId: '',
    reason: '',
    description: '',
    images: []
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const reasons = [
    'Kupac nije platio',
    'Kupac nije preuzeo proizvod',
    'Kupac se ne javlja',
    'Lažno interesovanje',
    'Neprikladno ponašanje',
    'Ostalo'
  ];

  // Debug log
  useEffect(() => {
    if (isOpen) {
      console.log('ReportCustomerModal otvoren:', {
        buyers
      });
    }
  }, [isOpen, buyers]);

  useEffect(() => {
    if (!isOpen) {
      setFormData({
        buyerId: '',
        productId: '',
        reason: '',
        description: '',
        images: []
      });
      setErrors({});
      setSubmitSuccess(false);
    }
  }, [isOpen]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.buyerId) {
      newErrors.buyerId = 'Morate izabrati kupca';
    }

    if (!formData.productId) {
      newErrors.productId = 'Morate izabrati proizvod';
    }

    if (!formData.reason) {
      newErrors.reason = 'Morate izabrati razlog prijave';
    }

    if (!formData.description || formData.description.trim().length < 20) {
      newErrors.description = 'Opis mora sadržati najmanje 20 karaktera';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
      // Ako se kupac promeni, resetuj productId
      ...(field === 'buyerId' ? { productId: '' } : {})
    }));
    
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Upload slika
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + formData.images.length > 5) {
      setErrors(prev => ({
        ...prev,
        images: 'Možete dodati maksimalno 5 slika'
      }));
      return;
    }

    const imagePromises = files.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve({
            file,
            preview: URL.createObjectURL(file),
            base64: reader.result
          });
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(imagePromises).then(images => {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...images]
      }));
    });

    if (errors.images) {
      setErrors(prev => ({
        ...prev,
        images: ''
      }));
    }
  };

  // Uklanjanje slike
  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  // Submit forme
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const currentUser = JSON.parse(localStorage.getItem('currentUser'));
      
      // PRODAVAC prijavljuje KUPCA
      const reportData = {
        buyerId: formData.buyerId,           // Odabrani kupac
        sellerId: currentUser.id,             // Trenutni korisnik je prodavac
        productId: formData.productId || null,
        reason: formData.reason,
        description: formData.description,
        images: formData.images.map(img => img.base64)
      };

      console.log('Šaljem prijavu kupca:', reportData);

      // API poziv za prijavu kupca
      const response = await fetch('http://localhost:3000/api/reports/seller', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reportData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Greška pri slanju prijave');
      }

      const result = await response.json();
      console.log('Prijava uspešno poslata:', result);
      
      setSubmitSuccess(true);
      
      // Zatvori modal nakon 2 sekunde
      setTimeout(() => {
        onClose();
      }, 2000);

    } catch (error) {
      console.error('Greška pri slanju prijave:', error);
      setErrors({ submit: error.message || 'Došlo je do greške. Pokušajte ponovo.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Ako modal nije otvoren, ne prikazuj ništa
  if (!isOpen) return null;

  return (
    <div className="report-modal-overlay">
      <div className="report-modal">
        <div className="report-modal-header">
          <h2>Prijavi kupca</h2>
          <button onClick={onClose} className="close-modal-button">×</button>
        </div>

        {submitSuccess ? (
          // Success poruka
          <div className="success-message">
            <div className="success-icon">✓</div>
            <h3>Prijava uspešno podneta!</h3>
            <p>Vaša prijava je poslata administratoru na pregled. Bićete obavešteni o ishodu.</p>
          </div>
        ) : (
          // Forma
          <div className="report-modal-form">
            {errors.submit && (
              <div className="error-alert">
                ⚠️ {errors.submit}
              </div>
            )}

            {/* Poruka ako nema kupaca za prijavljivanje */}
            {(!buyers || buyers.length === 0) && (
              <div className="info-message" style={{
                padding: '15px',
                backgroundColor: '#e3f2fd',
                border: '1px solid #2196f3',
                borderRadius: '4px',
                marginBottom: '20px',
                color: '#1976d2'
              }}>
                ℹ️ Trenutno nemate kupce koje možete prijaviti. Možete prijaviti samo kupce kojima ste prodali proizvode.
              </div>
            )}

            {/* 1. Izbor kupca */}
            <div className="form-group">
              <label>
                Izaberite kupca <span className="required">*</span>
              </label>
              <select
                value={formData.buyerId}
                onChange={(e) => handleInputChange('buyerId', e.target.value)}
                className={errors.buyerId ? 'input-error' : ''}
                disabled={!buyers || buyers.length === 0}
              >
                <option value="">-- Izaberite kupca --</option>
                {buyers && buyers.map(buyer => (
                  <option key={buyer.id} value={buyer.id}>
                    {buyer.name}
                  </option>
                ))}
              </select>
              {errors.buyerId && (
                <span className="error-text">{errors.buyerId}</span>
              )}
            </div>

            {/* 2. ID proizvoda */}
            <div className="form-group">
              <label>
                Izaberite proizvod <span className="required">*</span>
              </label>
              <select
                value={formData.productId}
                onChange={(e) => handleInputChange('productId', e.target.value)}
                className={errors.productId ? 'input-error' : ''}
                disabled={!formData.buyerId}
              >
                <option value="">-- Izaberite proizvod --</option>
                {formData.buyerId && buyers
                  .find(b => b.id === formData.buyerId)
                  ?.products?.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} (ID: {product.id})
                    </option>
                  ))}
              </select>
              {errors.productId && (
                <span className="error-text">{errors.productId}</span>
              )}
              {!formData.buyerId && (
                <p className="help-text">Prvo izaberite kupca</p>
              )}
            </div>

            {/* 3. Razlog prijave */}
            <div className="form-group">
              <label>
                Razlog prijave <span className="required">*</span>
              </label>
              <select
                value={formData.reason}
                onChange={(e) => handleInputChange('reason', e.target.value)}
                className={errors.reason ? 'input-error' : ''}
              >
                <option value="">-- Izaberite razlog --</option>
                {reasons.map(reason => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
              {errors.reason && (
                <span className="error-text">{errors.reason}</span>
              )}
            </div>

            {/* 4. Opis problema */}
            <div className="form-group">
              <label>
                Detaljan opis problema <span className="required">*</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Opišite problem detaljno (minimum 20 karaktera)..."
                rows="5"
                className={errors.description ? 'input-error' : ''}
              />
              <div className="char-count">
                {formData.description.length} / 20 minimum
              </div>
              {errors.description && (
                <span className="error-text">{errors.description}</span>
              )}
            </div>

            {/* 5. Upload slika */}
            <div className="form-group">
              <label>
                Dodajte slike (opciono, maksimalno 5)
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                disabled={formData.images.length >= 5}
              />
              {errors.images && (
                <span className="error-text">{errors.images}</span>
              )}
              
              {/* Preview slika */}
              {formData.images.length > 0 && (
                <div className="image-preview-container">
                  {formData.images.map((image, index) => (
                    <div key={index} className="image-preview">
                      <img src={image.preview} alt={`Preview ${index + 1}`} />
                      <button
                        type="button"
                        className="remove-image-button"
                        onClick={() => removeImage(index)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit dugme */}
            <div className="form-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Odustani
              </button>
              <button
                type="button"
                className="submit-button"
                onClick={handleSubmit}
                disabled={isSubmitting || !buyers || buyers.length === 0}
              >
                {isSubmitting ? 'Slanje...' : 'Podnesi prijavu'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportCustomerModal;
