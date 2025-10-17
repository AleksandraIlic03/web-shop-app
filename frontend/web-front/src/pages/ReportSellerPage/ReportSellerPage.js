import React, { useState, useEffect } from 'react';
import './ReportSellerPage.css';

const ReportSellerModal = ({ isOpen, onClose, sellers, buyers, reportType = 'seller' }) => {
  const usersToReport = reportType === 'seller' ? sellers : buyers;
  
  useEffect(() => {
    if (isOpen) {
      console.log('ReportSellerModal otvoren:', {
        reportType,
        sellers,
        buyers,
        usersToReport
      });
    }
  }, [isOpen, reportType, sellers, buyers, usersToReport]);
  
  const [formData, setFormData] = useState({
    sellerId: '',
    productId: '',
    reason: '',
    description: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const reasonsForSeller = [
    'Nisam dobio proizvod',
    'Proizvod je oštećen',
    'Proizvod ne odgovara opisu',
    'Prodavac ne odgovara na poruke',
    'Lažno oglašavanje',
    'Ostalo'
  ];

  const reasonsForBuyer = [
    'Kupac nije platio',
    'Kupac nije preuzeo proizvod',
    'Kupac se ne javlja',
    'Lažno interesovanje',
    'Neprikladno ponašanje',
    'Ostalo'
  ];

  const reasons = reportType === 'seller' ? reasonsForSeller : reasonsForBuyer;

  useEffect(() => {
    if (!isOpen) {
      setFormData({
        sellerId: '',
        productId: '',
        reason: '',
        description: '',
      });
      setErrors({});
      setSubmitSuccess(false);
    }
  }, [isOpen]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.sellerId) {
      newErrors.sellerId = reportType === 'seller' 
        ? 'Morate izabrati prodavca' 
        : 'Morate izabrati kupca';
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
      ...(field === 'sellerId' ? { productId: '' } : {})
    }));
    
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };


  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const currentUser = JSON.parse(localStorage.getItem('currentUser'));
      
      let reportData;
      
      if (reportType === 'seller') {
        reportData = {
          buyerId: currentUser.id,             
          sellerId: formData.sellerId,          
          productId: formData.productId || null,
          reason: formData.reason,
          description: formData.description
        };
      } else {
        reportData = {
          buyerId: formData.sellerId,           
          sellerId: currentUser.id,              
          productId: formData.productId || null,
          reason: formData.reason,
          description: formData.description
        };
      }

      console.log('Šaljem prijavu:', { reportType, reportData });

      const apiEndpoint = reportType === 'seller' 
        ? 'http://localhost:3000/api/reports'
        : 'http://localhost:3000/api/reports/seller';

      const response = await fetch(apiEndpoint, {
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

  if (!isOpen) return null;

  const modalTitle = reportType === 'seller' ? 'Prijavi prodavca' : 'Prijavi kupca';
  const selectUserLabel = reportType === 'seller' ? 'Izaberite prodavca' : 'Izaberite kupca';
  const selectUserPlaceholder = reportType === 'seller' ? '-- Izaberite prodavca --' : '-- Izaberite kupca --';

  return (
    <div className="report-modal-overlay">
      <div className="report-modal report-seller">
        <div className="report-modal-header">
          <h2>{modalTitle}</h2>
          <button onClick={onClose} className="close-modal-button">×</button>
        </div>

        {submitSuccess ? (
          <div className="success-message">
            <div className="success-icon">✓</div>
            <h3>Prijava uspešno podneta!</h3>
            <p>Vaša prijava je poslata administratoru na pregled. Bićete obavešteni o ishodu.</p>
          </div>
        ) : (
          
          <div className="report-modal-form">
            {errors.submit && (
              <div className="error-alert">
                ⚠️ {errors.submit}
              </div>
            )}

            {(!usersToReport || usersToReport.length === 0) && (
              <div className="info-message" style={{
                padding: '15px',
                backgroundColor: '#e3f2fd',
                border: '1px solid #2196f3',
                borderRadius: '4px',
                marginBottom: '20px',
                color: '#1976d2'
              }}>
                ℹ️ {reportType === 'seller' 
                  ? 'Trenutno nemate prodavaca koje možete prijaviti. Možete prijaviti samo prodavce od kojih ste kupili proizvode.' 
                  : 'Trenutno nemate kupce koje možete prijaviti. Možete prijaviti samo kupce kojima ste prodali proizvode.'}
              </div>
            )}

            <div className="form-group">
              <label>
                {selectUserLabel} <span className="required">*</span>
              </label>
              <select
                value={formData.sellerId}
                onChange={(e) => handleInputChange('sellerId', e.target.value)}
                className={errors.sellerId ? 'input-error' : ''}
                disabled={!usersToReport || usersToReport.length === 0}
              >
                <option value="">{selectUserPlaceholder}</option>
                {usersToReport && usersToReport.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
              {errors.sellerId && (
                <span className="error-text">{errors.sellerId}</span>
              )}
            </div>

            <div className="form-group">
              <label>
                Izaberite proizvod <span className="required">*</span>
              </label>
              <select
                value={formData.productId}
                onChange={(e) => handleInputChange('productId', e.target.value)}
                className={errors.productId ? 'input-error' : ''}
                disabled={!formData.sellerId}
              >
                <option value="">-- Izaberite proizvod --</option>
                {formData.sellerId && usersToReport
                  .find(u => u.id === formData.sellerId)
                  ?.products?.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
              </select>
              {errors.productId && (
                <span className="error-text">{errors.productId}</span>
              )}
              {!formData.sellerId && (
                <p className="help-text">
                  {reportType === 'seller' ? 'Prvo izaberite prodavca' : 'Prvo izaberite kupca'}
                </p>
              )}
            </div>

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

            <div className="form-group">
              <label>
                Detaljan opis problema <span className="required">*</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Opišite detaljno problem koji ste imali sa ovim prodavcem (minimum 20 karaktera)..."
                className={errors.description ? 'input-error' : ''}
                rows={5}
              />
              <div className="char-count">
                {formData.description.length} karaktera
              </div>
              {errors.description && (
                <span className="error-text">{errors.description}</span>
              )}
            </div>



            <div className="button-group">
              <button
                type="button"
                onClick={onClose}
                className="cancel-button"
                disabled={isSubmitting}
              >
                Otkaži
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="submit-button"
                disabled={isSubmitting}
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

export default ReportSellerModal;