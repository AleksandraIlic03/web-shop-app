import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./ProfileUpdatePage.css";

export default function ProfileUpdatePage() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    birthDate: "",
    about: "",
    profileImage: "",
  });
  
  const [secureData, setSecureData] = useState({
    currentPassword: "",
    newUsername: "",
    newEmail: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [showSecureFields, setShowSecureFields] = useState(false);

 
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user) {
      navigate("/login");
      return;
    }
    
    setCurrentUser(user);
    
  
    const fetchUserData = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/user/${user.id}`);
        const userData = response.data;
        
        setFormData({
          firstName: userData.firstName || "",
          lastName: userData.lastName || "",
          phoneNumber: userData.phoneNumber || "",
          birthDate: userData.birthDate || "",
          about: userData.about || "",
          profileImage: userData.profileImage || "",
        });
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    
    fetchUserData();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSecureInputChange = (e) => {
    const { name, value } = e.target;
    setSecureData({
      ...secureData,
      [name]: value,
    });
  };

 
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
     
        const maxWidth = 800;
        const maxHeight = 800;
        
        let width = img.width;
        let height = img.height;
        
    
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        
       
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        
       
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        
      
        const compressedImage = canvas.toDataURL("image/jpeg", 0.7);
        
        
       
        setFormData({
          ...formData,
          profileImage: compressedImage,
        });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleBasicInfoUpdate = async (e) => {
    e.preventDefault();
    setErrors({});
    setSuccessMessage("");
    
  
    const validateBasicInfo = () => {
      const errors = {};
      
      if (formData.phoneNumber && !/^\d{6,15}$/.test(formData.phoneNumber.replace(/\s/g, ''))) {
        errors.phoneNumber = "Broj telefona mora sadržati između 6 i 15 cifara";
      }
      
      if (formData.birthDate) {
        const birthDate = new Date(formData.birthDate);
        const today = new Date();
        if (birthDate > today) {
          errors.birthDate = "Datum rođenja ne može biti u budućnosti";
        }
      }
      
      return errors;
    };

    const validationErrors = validateBasicInfo();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    try {
     
      const dataToSend = {...formData};
      if (dataToSend.birthDate) {
        const date = new Date(dataToSend.birthDate);
        dataToSend.birthDate = date.toISOString().split('T')[0];
      }
      
    
      if (dataToSend.profileImage && dataToSend.profileImage.length > 1000000) {
       
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement("canvas");
         
          const scale = 0.7;
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          
        
          const moreCompressedImage = canvas.toDataURL("image/jpeg", 0.5);
          
          dataToSend.profileImage = moreCompressedImage;
          
          try {
            const response = await axios.put(`http://localhost:3000/user/${currentUser.id}/basic`, dataToSend);
            
            const updatedUser = {...currentUser, ...response.data};
            localStorage.setItem("currentUser", JSON.stringify(updatedUser));
            setCurrentUser(updatedUser);
            
            setSuccessMessage("Osnovni podaci su uspešno ažurirani");
            
            setTimeout(() => {
              setSuccessMessage("");
            }, 3000);
          } catch (innerError) {
            handleUpdateError(innerError);
          }
        };
        img.src = dataToSend.profileImage;
        return; 
      }
      
      const response = await axios.put(`http://localhost:3000/user/${currentUser.id}/basic`, dataToSend);
      
     
      const updatedUser = {...currentUser, ...response.data};
      localStorage.setItem("currentUser", JSON.stringify(updatedUser));
      setCurrentUser(updatedUser);
      
      setSuccessMessage("Osnovni podaci su uspešno ažurirani");
      
     
      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
    } catch (error) {
      handleUpdateError(error);
    }
  };

  const handleUpdateError = (error) => {
    console.error("Error updating user data:", error);
    
    const errorMessage = 
      error.response?.data?.message || 
      `HTTP greška: ${error.response?.status}` || 
      error.message || 
      "Došlo je do greške prilikom ažuriranja podataka";
    
    setErrors({
      general: errorMessage
    });
  };

  const handleSecureInfoUpdate = async (e) => {
    e.preventDefault();
    setErrors({});
    setSuccessMessage("");
    
   
    if (secureData.newPassword && secureData.newPassword !== secureData.confirmNewPassword) {
      setErrors({ confirmPassword: "Lozinke se ne podudaraju" });
      return;
    }
    
   
    if (!secureData.currentPassword) {
      setErrors({ currentPassword: "Trenutna lozinka je obavezna" });
      return;
    }
    
  
    if (!secureData.newUsername && !secureData.newEmail && !secureData.newPassword) {
      setErrors({ general: "Unesite barem jedno polje koje želite da promenite" });
      return;
    }
    
    try {
      const response = await axios.put(`http://localhost:3000/user/${currentUser.id}/secure`, secureData);
      
      
      const updatedUser = {...currentUser, ...response.data};
      localStorage.setItem("currentUser", JSON.stringify(updatedUser));
      setCurrentUser(updatedUser);
      
      setSuccessMessage("Podaci su uspešno ažurirani");
      setSecureData({
        currentPassword: "",
        newUsername: "",
        newEmail: "",
        newPassword: "",
        confirmNewPassword: "",
      });
      setShowSecureFields(false);
      
    
      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
    } catch (error) {
      console.error("Error updating secure data:", error);
      
      const errorMessage = 
        error.response?.data?.message || 
        `HTTP greška: ${error.response?.status}` || 
        error.message || 
        "Došlo je do greške prilikom ažuriranja podataka";
      
      setErrors({
        general: errorMessage
      });
    }
  };

  return (
    <div className="page-container">
      <div className="profile-update-container">
        <div className="page-header">
          <h1>Ažuriranje profila</h1>
        </div>

        {successMessage && <div className="success-message">{successMessage}</div>}
        {errors.general && <div className="error-message">{errors.general}</div>}

        <div className="content-wrapper">
          <div className="profile-sidebar">
            <div className="profile-image-section">
              <div className="profile-image-container">
                {formData.profileImage ? (
                  <img src={formData.profileImage} alt="Profile" className="profile-image" />
                ) : (
                  <div className="profile-image-placeholder">
                    <span>{currentUser?.firstName?.[0] || currentUser?.username?.[0] || "U"}</span>
                  </div>
                )}
              </div>
              <label className="image-upload-button">
                Promeni sliku
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  style={{ display: 'none' }}
                />
              </label>
              {errors.profileImage && <div className="error-message">{errors.profileImage}</div>}
            </div>
            
            <div className="navigation-buttons">
              <button className="action-button back-button" onClick={() => navigate("/products")}>
                Nazad na proizvode
              </button>
            </div>
          </div>

          <div className="profile-forms">
            <form className="basic-info-form" onSubmit={handleBasicInfoUpdate}>
              <h2>Osnovni podaci</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Ime:</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="form-group">
                  <label>Prezime:</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Broj telefona:</label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                  />
                  {errors.phoneNumber && <div className="field-error">{errors.phoneNumber}</div>}
                </div>
                
                <div className="form-group">
                  <label>Datum rođenja:</label>
                  <input
                    type="date"
                    name="birthDate"
                    value={formData.birthDate}
                    onChange={handleInputChange}
                  />
                  {errors.birthDate && <div className="field-error">{errors.birthDate}</div>}
                </div>
              </div>
              
              <div className="form-group">
                <label>O meni:</label>
                <textarea
                  name="about"
                  value={formData.about}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Napišite nešto o sebi..."
                />
              </div>
              
              <div className="form-actions">
                <button type="submit" className="update-button">Sačuvaj promene</button>
              </div>
            </form>
            
            <div className="secure-info-section">
              <h2>Promeni osetljive podatke</h2>
              
              <button 
                type="button" 
                className="toggle-secure-button"
                onClick={() => setShowSecureFields(!showSecureFields)}
              >
                {showSecureFields ? "Sakrij" : "Prikaži polja"}
              </button>
              
              {showSecureFields && (
                <form className="secure-info-form" onSubmit={handleSecureInfoUpdate}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Trenutno korisničko ime:</label>
                      <input
                        type="text"
                        value={currentUser?.username || ""}
                        disabled
                      />
                    </div>

                    <div className="form-group">
                      <label>Trenutni email:</label>
                      <input
                        type="email"
                        value={currentUser?.email || ""}
                        disabled
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group full-width">
                      <label>Trenutna lozinka: *</label>
                      <input
                        type="password"
                        name="currentPassword"
                        value={secureData.currentPassword}
                        onChange={handleSecureInputChange}
                      />
                      {errors.currentPassword && <div className="field-error">{errors.currentPassword}</div>}
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Novo korisničko ime:</label>
                      <input
                        type="text"
                        name="newUsername"
                        value={secureData.newUsername}
                        onChange={handleSecureInputChange}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Nova email adresa:</label>
                      <input
                        type="email"
                        name="newEmail"
                        value={secureData.newEmail}
                        onChange={handleSecureInputChange}
                      />
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Nova lozinka:</label>
                      <input
                        type="password"
                        name="newPassword"
                        value={secureData.newPassword}
                        onChange={handleSecureInputChange}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Potvrda nove lozinke:</label>
                      <input
                        type="password"
                        name="confirmNewPassword"
                        value={secureData.confirmNewPassword}
                        onChange={handleSecureInputChange}
                      />
                      {errors.confirmPassword && <div className="field-error">{errors.confirmPassword}</div>}
                    </div>
                  </div>
                  
                  <div className="form-actions">
                    <button type="submit" className="update-button secure-button">Ažuriraj podatke</button>
                  </div>
                  <p className="secure-note">* Obavezno polje za promenu osetljivih podataka</p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}