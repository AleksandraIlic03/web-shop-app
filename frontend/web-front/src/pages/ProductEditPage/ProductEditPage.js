import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./ProductEditPage.css";

// OpenLayers imports
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import { fromLonLat, toLonLat } from 'ol/proj';
import { Feature } from 'ol';
import { Point } from 'ol/geom';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { Style, Icon } from 'ol/style';
import 'ol/ol.css';

export default function ProductEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerLayerRef = useRef(null);

  // Učitaj proizvod i kategorije
  useEffect(() => {
    fetchProduct();
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Inicijalizuj mapu nakon što se proizvod učita
  useEffect(() => {
    if (selectedProduct && selectedProduct.location) {
      initializeMap();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProduct]);

  // Učitavanje proizvoda
  const fetchProduct = async () => {
    try {
      const response = await axios.get(`http://localhost:3000/products/${id}`);
      const product = response.data;
      
      // Postavi sliku za preview ako postoji
      if (product.image) {
        setImagePreview(`http://localhost:3000${product.image}`);
      }
      
      setSelectedProduct(product);
    } catch (err) {
      console.error(err);
      alert("Greška pri učitavanju proizvoda");
      navigate("/products");
    }
  };

  // Učitavanje kategorija
  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:3000/api/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Greška pri učitavanju kategorija:', error);
    }
  };

  // Inicijalizacija mape
  const initializeMap = () => {
    if (!mapRef.current || mapInstanceRef.current) return;
    if (!selectedProduct || !selectedProduct.location) return;

    const markerSource = new VectorSource();
    const markerLayer = new VectorLayer({
      source: markerSource,
      style: new Style({
        image: new Icon({
          anchor: [0.5, 1],
          src: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
          scale: 0.05
        })
      })
    });
    markerLayerRef.current = markerLayer;

    // Postavi početni centar na postojeću lokaciju
    const initialCenter = selectedProduct.location 
      ? fromLonLat([selectedProduct.location.longitude, selectedProduct.location.latitude])
      : fromLonLat([20.4489, 44.7866]); // Beograd kao fallback

    const map = new Map({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new OSM()
        }),
        markerLayer
      ],
      view: new View({
        center: initialCenter,
        zoom: 15
      })
    });

    // Postavi postojeći marker ako postoji lokacija
    if (selectedProduct.location) {
      const marker = new Feature({
        geometry: new Point(initialCenter)
      });
      markerSource.addFeature(marker);
    }

    mapInstanceRef.current = map;

    // Event listener za klik na mapu
    map.on('click', async (event) => {
      const coords = toLonLat(event.coordinate);
      const longitude = coords[0];
      const latitude = coords[1];

      // Postavi marker
      markerSource.clear();
      const marker = new Feature({
        geometry: new Point(event.coordinate)
      });
      markerSource.addFeature(marker);

      // Reverse geocoding
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`
        );
        const data = await response.json();
        
        const address = data.address;
        setSelectedProduct(prev => ({
          ...prev,
          location: {
            latitude: latitude,
            longitude: longitude,
            address: `${address.road || address.neighbourhood || ''} ${address.house_number || ''}`.trim() || 'N/A',
            city: address.city || address.town || address.village || 'N/A',
            postalCode: address.postcode || 'N/A'
          }
        }));
      } catch (error) {
        console.error('Greška pri reverse geocoding:', error);
        setSelectedProduct(prev => ({
          ...prev,
          location: {
            latitude: latitude,
            longitude: longitude,
            address: 'N/A',
            city: 'N/A',
            postalCode: 'N/A'
          }
        }));
      }
    });
  };

  // Handle promena kategorije
  const handleCategoryChange = (e) => {
    const value = e.target.value;
    if (value === "__ADD_NEW__") {
      setShowNewCategoryInput(true);
      setSelectedProduct(prev => ({ ...prev, category: "" }));
    } else {
      setShowNewCategoryInput(false);
      setSelectedProduct(prev => ({ ...prev, category: value }));
    }
  };

  // Dodavanje nove kategorije
  const handleAddNewCategory = async () => {
    if (!newCategoryName.trim()) {
      alert("Unesite naziv kategorije");
      return;
    }

    try {
      const response = await axios.post('http://localhost:3000/api/categories', {
        name: newCategoryName.trim()
      });

      alert('Kategorija uspešno dodata!');
      setCategories(prev => [...prev, response.data.category]);
      setSelectedProduct(prev => ({ ...prev, category: response.data.category.name }));
      setShowNewCategoryInput(false);
      setNewCategoryName("");
    } catch (error) {
      console.error('Greška pri dodavanju kategorije:', error);
      alert(error.response?.data?.error || 'Greška pri dodavanju kategorije');
    }
  };

  // Handle promene slike
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert("Molimo izaberite sliku");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Slika ne sme biti veća od 5MB");
      return;
    }

    setSelectedImage(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Uklanjanje slike
  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setSelectedProduct(prev => ({ ...prev, image: null }));
    const fileInput = document.getElementById('image-input');
    if (fileInput) fileInput.value = '';
  };

  // Submit forma
  const handleSubmit = async () => {
    // Validacija: Aukcija sa ponudama ne može da se izmeni
    if (selectedProduct.saleType === "AUKCIJA" && 
        selectedProduct.offers && 
        selectedProduct.offers.length > 0) {
      alert("Proizvod sa aukcijom se može izmeniti samo ako nema nijedne ponude!");
      return;
    }

    if (!selectedProduct.name.trim() ||
        !selectedProduct.description.trim() ||
        !selectedProduct.category.trim() ||
        !selectedProduct.price) {
      alert("Sva polja su obavezna!");
      return;
    }

    const priceNumber = Number(selectedProduct.price);
    if (isNaN(priceNumber) || priceNumber <= 0) {
      alert("Cena mora biti veći broj od 0");
      return;
    }

    setUploading(true);

    try {
      let imageUrl = selectedProduct.image;

      // Upload nove slike ako je izabrana
      if (selectedImage) {
        const formData = new FormData();
        formData.append('image', selectedImage);

        const uploadResponse = await axios.post(
          "http://localhost:3000/api/upload-image", 
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          }
        );

        imageUrl = uploadResponse.data.image;
      }

      // Ažuriraj proizvod
      const productToUpdate = {
        ...selectedProduct,
        price: priceNumber,
        image: imageUrl
      };

      await axios.put(`http://localhost:3000/products/${id}`, productToUpdate);

      alert("Proizvod uspešno izmenjen");
      navigate("/products", { replace: true });
    } catch (err) {
      console.error(err);
      alert("Greška pri izmeni proizvoda: " + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
  };

  if (!selectedProduct) return <div className="loading">Učitavanje...</div>;

  // Provera da li proizvod ima ponude (aukcija)
  const hasOffers = selectedProduct.saleType === "AUKCIJA" && 
                    selectedProduct.offers && 
                    selectedProduct.offers.length > 0;

  return (
    <div id="product-edit-page">
      <h1>Izmeni proizvod</h1>
      
      {/* Upozorenje ako ima ponude */}
      {hasOffers && (
        <div className="auction-warning">
          ⚠️ Ovaj proizvod ima {selectedProduct.offers.length} ponud{selectedProduct.offers.length === 1 ? 'u' : 'e/a'}. 
          Izmena nije moguća dok postoje ponude.
        </div>
      )}
      
      <div className="product-form">
        {/* Naziv */}
        <div className="form-group">
          <label>Naziv proizvoda *</label>
          <input
            type="text"
            value={selectedProduct.name}
            onChange={(e) => setSelectedProduct(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Unesite naziv proizvoda"
            disabled={uploading || hasOffers}
          />
        </div>

        {/* Opis */}
        <div className="form-group">
          <label>Opis *</label>
          <textarea
            value={selectedProduct.description}
            onChange={(e) => setSelectedProduct(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Unesite opis proizvoda"
            rows="4"
            disabled={uploading || hasOffers}
          />
        </div>

        {/* Kategorija */}
        <div className="form-group">
          <label>Kategorija *</label>
          <select
            value={selectedProduct.category}
            onChange={handleCategoryChange}
            disabled={uploading || hasOffers}
          >
            <option value="">Izaberite kategoriju</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.name}>{cat.name}</option>
            ))}
            <option value="__ADD_NEW__">+ Dodaj novu kategoriju</option>
          </select>

          {showNewCategoryInput && (
            <div className="new-category-input">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Naziv nove kategorije"
                disabled={uploading || hasOffers}
              />
              <button onClick={handleAddNewCategory} disabled={uploading || hasOffers}>
                Dodaj
              </button>
              <button onClick={() => {
                setShowNewCategoryInput(false);
                setNewCategoryName("");
              }} disabled={uploading || hasOffers}>
                Odustani
              </button>
            </div>
          )}
        </div>

        {/* Cena */}
        <div className="form-group">
          <label>Cena (RSD) *</label>
          <input
            type="number"
            value={selectedProduct.price}
            onChange={(e) => setSelectedProduct(prev => ({ ...prev, price: e.target.value }))}
            placeholder="Unesite cenu"
            min="1"
            disabled={uploading || hasOffers}
          />
        </div>

        {/* Tip prodaje */}
        <div className="form-group">
          <label>Tip prodaje *</label>
          <select
            value={selectedProduct.saleType}
            onChange={(e) => setSelectedProduct(prev => ({ ...prev, saleType: e.target.value }))}
            disabled={uploading || hasOffers}
          >
            <option value="FIKSNA">Fiksna cena</option>
            <option value="AUKCIJA">Aukcija</option>
          </select>
        </div>

        {/* Slika */}
        <div className="form-group image-upload-section">
          <label>Slika proizvoda</label>
          
          {!imagePreview ? (
            <button 
              type="button" 
              className="add-image-button"
              onClick={() => document.getElementById('image-input').click()}
              disabled={uploading || hasOffers}
            >
              Dodaj sliku
            </button>
          ) : (
            <div className="image-preview-container">
              <img src={imagePreview} alt="Preview" className="image-preview" />
              <button
                type="button"
                className="remove-image-button"
                onClick={handleRemoveImage}
                disabled={uploading || hasOffers}
                title="Ukloni sliku"
              >
                ×
              </button>
            </div>
          )}
          
          <input
            id="image-input"
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleImageChange}
          />
          
          <p className="image-info">
            {selectedImage 
              ? `Nova slika: ${selectedImage.name}` 
              : imagePreview 
                ? 'Postojeća slika' 
                : 'Nijedna slika nije izabrana'}
          </p>
        </div>

        {/* Mapa za lokaciju */}
        <div className="form-group map-section">
          <label>Lokacija {selectedProduct.location ? '' : '*'}</label>
          <p className="map-instruction">
            {selectedProduct.location 
              ? 'Kliknite na mapu da promenite lokaciju proizvoda.'
              : 'Kliknite na mapu da dodate lokaciju proizvoda.'}
          </p>
          <div 
            ref={mapRef} 
            className="map-container"
            style={{ width: '100%', height: '400px' }}
          />
          {selectedProduct.location && (
            <div className="location-details">
              <h4>Trenutna lokacija:</h4>
              <p><strong>Adresa:</strong> {selectedProduct.location.address}</p>
              <p><strong>Grad:</strong> {selectedProduct.location.city}</p>
              <p><strong>Poštanski broj:</strong> {selectedProduct.location.postalCode}</p>
              <p><strong>Koordinate:</strong> {selectedProduct.location.latitude?.toFixed(6)}, {selectedProduct.location.longitude?.toFixed(6)}</p>
            </div>
          )}
        </div>

        {/* Dugmići */}
        <div className="form-actions">
          <button 
            className="submit-button" 
            onClick={handleSubmit}
            disabled={uploading || hasOffers}
            title={hasOffers ? "Izmena nije moguća dok postoje ponude" : ""}
          >
            {uploading ? "Ažuriranje..." : "Sačuvaj izmene"}
          </button>
          
          <button 
            className="back-button" 
            onClick={() => navigate(-1)}
            disabled={uploading}
          >
            Nazad
          </button>
        </div>
      </div>
      
      {uploading && <div className="loading-overlay">Ažuriranje...</div>}
    </div>
  );
}
