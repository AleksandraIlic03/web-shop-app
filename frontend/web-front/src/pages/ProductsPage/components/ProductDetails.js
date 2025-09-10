export default function ProductDetails({ product, onClose }) {
  if (!product) return null;

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>{product.name}</h2>
        <p><strong>Opis:</strong> {product.description}</p>
        <p><strong>Kategorija:</strong> {product.category}</p>
        <p><strong>Cena:</strong> {product.price}</p>
        <p><strong>Tip prodaje:</strong> {product.saleType}</p>
        <p><strong>Datum objavljivanja:</strong> {product.createdAt}</p>
        <button onClick={onClose}>Zatvori</button>
      </div>
    </div>
  );
}
