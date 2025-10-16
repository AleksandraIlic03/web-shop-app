import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";
import { fromLonLat } from "ol/proj";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import { Vector as VectorLayer } from "ol/layer";
import { Vector as VectorSource } from "ol/source";
import { Style, Icon } from "ol/style";
import "ol/ol.css";
import "./ProductDetailsPage.css";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [seller, setSeller] = useState(null);
  const [offer, setOffer] = useState("");
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || { role: "GUEST" };
  
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerLayerRef = useRef(null);

  // funkcija za učitavanje proizvoda i prodavca
  const loadProduct = useCallback(async () => {
    try {
      const res = await axios.get(`http://localhost:3000/products/${id}`);
      setProduct(res.data);
      
      
      if (res.data.sellerId) {
        const sellerRes = await axios.get(`http://localhost:3000/user/${res.data.sellerId}`);
        setSeller(sellerRes.data);
      }
    } catch {
      alert("Greška pri učitavanju proizvoda");
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  // Inicijalizacija mape kada se proizvod učita
  useEffect(() => {
    if (!product || !product.location || !mapRef.current) return;

    // Ako mapa već postoji, ne kreiraj ponovo
    if (mapInstanceRef.current) return;

    const { latitude, longitude } = product.location;

    // Kreiraj marker
    const marker = new Feature({
      geometry: new Point(fromLonLat([longitude, latitude]))
    });

    marker.setStyle(
      new Style({
        image: new Icon({
          src: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
          scale: 0.05,
          anchor: [0.5, 1]
        })
      })
    );

    const vectorSource = new VectorSource({
      features: [marker]
    });

    const markerLayer = new VectorLayer({
      source: vectorSource
    });

    markerLayerRef.current = markerLayer;

    // Kreiraj mapu
    const map = new Map({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new OSM()
        }),
        markerLayer
      ],
      view: new View({
        center: fromLonLat([longitude, latitude]),
        zoom: 15
      })
    });

    mapInstanceRef.current = map;

    // Cleanup
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setTarget(null);
        mapInstanceRef.current = null;
      }
    };
  }, [product]);

  const handleDelete = () => {
    axios.delete(`http://localhost:3000/products/${id}`)
      .then(() => {
        alert("Proizvod uspešno obrisan");
        navigate("/products", { replace: true });
      })
      .catch(() => alert("Greška pri brisanju proizvoda"));
  };

  const handleBuy = async () => {
    if (!currentUser || currentUser.role !== "KUPAC") {
      return alert("Samo kupac može da kupi proizvod");
    }

    try {
      if (product.saleType === "FIKSNA") {
        await axios.post(`http://localhost:3000/products/${product.id}/buy`, { userId: currentUser.id });
        alert("Kupovina uspešna!");
      } else if (product.saleType === "AUKCIJA") {
        const currentHighest = product.currentHighestOffer || product.price;

        if (!offer || Number(offer) <= currentHighest) {
          return alert("Ponuda mora biti veća od trenutne najviše ponude");
        }

        await axios.post(`http://localhost:3000/products/${product.id}/auction`, {
          buyerId: currentUser.id,
          price: Number(offer)
        });

        alert("Ponuda uspešno poslata!");
        setOffer("");

       
        await loadProduct();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Greška pri kupovini");
    }
  };

  if (!product) return <div>Učitavanje...</div>;

  return (
    <div id="product-details-page">
      <div className="details-header">
        <h1>{product.name}</h1>
        <div className="status-badge">{product.status}</div>
      </div>

      {/* Slika proizvoda */}
      {product.image && (
        <div className="product-image-container">
          <img 
            src={`http://localhost:3000${product.image}`} 
            alt={product.name}
            className="product-image"
          />
        </div>
      )}

      {/* Osnovne informacije */}
      <div className="details-section">
        <h2>Osnovne informacije</h2>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Opis:</span>
            <span className="info-value">{product.description}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Kategorija:</span>
            <span className="info-value">{product.category}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Cena:</span>
            <span className="info-value price">{product.price} RSD</span>
          </div>
          <div className="info-item">
            <span className="info-label">Tip prodaje:</span>
            <span className="info-value">{product.saleType}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Datum objavljivanja:</span>
            <span className="info-value">{product.createdAt}</span>
          </div>
          {product.saleType === "AUKCIJA" && (
            <>
              <div className="info-item">
                <span className="info-label">Trenutna najviša ponuda:</span>
                <span className="info-value price">{product.currentHighestOffer || product.price} RSD</span>
              </div>
              <div className="info-item">
                <span className="info-label">Aukcija aktivna:</span>
                <span className="info-value">{product.isAuctionActive ? "Da" : "Ne"}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Informacije o prodavcu */}
      {seller && (
        <div className="details-section seller-section">
          <h2>Informacije o prodavcu</h2>
          <div className="seller-info">
            <p>
              <strong>👤 Prodavac:</strong> {seller.firstName} {seller.lastName} 
              {seller.averageRating > 0 ? (
                <span className="seller-rating">
                  ⭐ {seller.averageRating.toFixed(1)}/5 ({seller.reviewCount} {seller.reviewCount === 1 ? 'recenzija' : 'recenzija'})
                </span>
              ) : (
                <span className="seller-rating"> (nema recenzija)</span>
              )}
            </p>
            <button 
              className="view-seller-profile-btn"
              onClick={() => navigate(`/seller-profile/${seller.id}`)}
            >
              📊 Pogledaj sve recenzije
            </button>
          </div>
        </div>
      )}

      {/* Lokacija sa mapom */}
      {product.location && (
        <div className="details-section location-section">
          <h2>Lokacija proizvoda</h2>
          <div className="location-details">
            <div className="location-info">
              <p><strong>📍 Adresa:</strong> {product.location.address || "N/A"}</p>
              <p><strong>🏙️ Grad:</strong> {product.location.city || "N/A"}</p>
              <p><strong>📮 Poštanski broj:</strong> {product.location.postalCode || "N/A"}</p>
              <p><strong>🌍 Koordinate:</strong> {product.location.latitude?.toFixed(6)}, {product.location.longitude?.toFixed(6)}</p>
            </div>
            <div ref={mapRef} className="product-map"></div>
          </div>
        </div>
      )}

      {/* Dugmići za akcije */}
      <div className="button-group">
        {currentUser?.role === "PRODAVAC" && (
          <>
            <button className="edit-button" onClick={() => navigate(`/edit/${product.id}`)}>
              ✏️ Izmeni
            </button>
            <button className="delete-button" onClick={handleDelete}>
              🗑️ Obriši
            </button>
          </>
        )}
        <button className="back-button" onClick={() => navigate(-1)}>
          ← Nazad
        </button>
      </div>

      {/* Sekcija za kupovinu */}
      {currentUser?.role === "KUPAC" && product.status === "Na prodaju" && (
        <div className="purchase-section">
          {product.saleType === "AUKCIJA" && (
            <div className="auction-section">
              <label>Unesi ponudu (veću od {product.currentHighestOffer || product.price} RSD):</label>
              <input
                type="number"
                value={offer}
                onChange={(e) => setOffer(e.target.value)}
                placeholder="Unesite iznos..."
              />
            </div>
          )}
          <button className="buy-button" onClick={handleBuy}>
            {product.saleType === "FIKSNA" ? "💳 Kupi odmah" : "🔨 Ponudi"}
          </button>
        </div>
      )}

      <div className="back-button-container">
        <button className="back-button" onClick={() => navigate(-1)}>Nazad</button>
      </div>
    </div>
  );
}
