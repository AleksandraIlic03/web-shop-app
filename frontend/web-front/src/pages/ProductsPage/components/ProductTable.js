import { useNavigate } from "react-router-dom";
import "./ProductTable.css";

export default function ProductTable({ products, onEdit, onDelete }) {
  const navigate = useNavigate();

  if (products.length === 0) return <div>Nema proizvoda za prikaz</div>;

  return (
    <table id="tabela">
      <thead>
        <tr>
          <th></th>
          <th>Naziv</th>
          <th>Cena</th>
          <th>Akcije</th>
        </tr>
      </thead>
      <tbody>
        {products.map((p) => (
          <tr key={p.id}>
            <td>{p.id}</td>
            <td>{p.name}</td>
            <td>{p.price}</td>
            <td>
              <button onClick={() => onEdit(p)}>Izmeni</button>
              <button onClick={() => onDelete(p.id)}>Obriši</button>
              <button onClick={() => navigate(`/details/${p.id}`)}>Detalji</button> 
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
