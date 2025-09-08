package dao;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.util.Collection;
import java.util.HashMap;
import java.util.StringTokenizer;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import beans.Product;

public class ProductDAO {
	
	private HashMap<String, Product> products = new HashMap<String, Product>();
	
	public ProductDAO() {
	}

	public ProductDAO(String contextPath) {
		loadProducts(contextPath);
	}

	public Collection<Product> findAll() {
		return products.values();
	}

	public Product findProduct(String id) {
		return products.containsKey(id) ? products.get(id) : null;
	}
	
	public Product updateProduct(String id, Product product) {
		Product p = products.containsKey(id) ? products.get(id) : null;
		if (p == null) {
			return save(product);
		} else {
			p.setName(product.getName());
			p.setDescription(product.getDescription());
			p.setCategory(product.getCategory());
			p.setPrice(product.getPrice());
			p.setSaleType(product.getSaleType());
		}
		return p;
	}
	
	public boolean deleteProduct(String id) {
	    return products.remove(id) != null;
	}

	public Product save(Product product) {
	    Integer maxId = -1;
	    for (String id : products.keySet()) {
	        int idNum = Integer.parseInt(id);
	        if (idNum > maxId) {
	            maxId = idNum;
	        }
	    }
	    maxId++;
	    product.setId(maxId.toString());

	    //  automatski datum
	    if (product.getCreatedAt() == null) {
	        product.setCreatedAt(java.time.LocalDateTime.now()
	            .format(java.time.format.DateTimeFormatter.ofPattern("dd.MM.yyyy")));
	    }


	    products.put(product.getId(), product);
	    return product;
	}


	private void loadProducts(String contextPath) {
		BufferedReader in = null;
		try {
			File file = new File(contextPath + "/products.txt");
			in = new BufferedReader(new FileReader(file));
			String line;
			while ((line = in.readLine()) != null) {
				line = line.trim();
				if (line.equals("") || line.startsWith("#"))
					continue;
				StringTokenizer st = new StringTokenizer(line, ";");
				if (st.countTokens() < 6)
					continue; // preskoci ako nije dovoljno tokena
				String id = st.nextToken().trim();
				String name = st.nextToken().trim();
				String description = st.nextToken().trim();
				String category = st.nextToken().trim();
				double price = Double.parseDouble(st.nextToken().trim());
				String saleType = st.nextToken().trim();
				
				String createdAt = st.hasMoreTokens() ? st.nextToken().trim() : java.time.Instant.now().toString();
				Product p = new Product(id, name, description, category, price, saleType);
				products.put(id, p);
			}
		} catch (Exception e) {
			e.printStackTrace();
		} finally {
			if (in != null) {
				try { in.close(); } catch (Exception e) {}
			}
		}
	}
}