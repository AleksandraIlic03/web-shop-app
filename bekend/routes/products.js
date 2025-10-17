const express = require('express');
const router = express.Router();
const ProductDAO = require('../dao/ProductDAO');
const Product = require('../models/Product');
const Location = require('../models/Location');
const dao = new ProductDAO();

router.get('/', (req, res) => {
  dao.loadProducts();
  const allProducts = dao.findAll();
  
  const deletedCount = Object.values(dao.products).filter(p => p.deleted).length;
  
  res.json(allProducts);
});

// Debug endpoint: return all products including logically deleted
router.get('/debug', (req, res) => {
  try {
    const all = dao.findAllIncludingDeleted();
    res.json(all);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/requests', (req, res) => {
  dao.loadProducts();
  res.json(dao.findAllByStatus("Obrada"));
});

// GET /products/seller/:sellerId/sold?includeDeleted=true
router.get('/seller/:sellerId/sold', (req, res) => {
  try {
    const includeDeleted = req.query.includeDeleted === 'true';
    const all = dao.findAllIncludingDeleted();
    const sellerId = req.params.sellerId;
    const sold = all.filter(p => p.sellerId === sellerId && (p.status || '').toString().trim().toLowerCase() === 'prodato');
    const result = includeDeleted ? sold : sold.filter(p => !p.deleted);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// Odobri zahtev
router.post('/:id/approve', (req, res) => {
  const product = dao.approveProduct(req.params.id);
  if (!product) {
    return res.status(400).json({ 
      message: "Proizvod nije pronađen ili nije u statusu 'Obrada'" 
    });
  }
  res.json(product);
});

// Odbij zahtev
router.post('/:id/reject', (req, res) => {
  const { reason } = req.body;
  
  if (!reason || !reason.trim()) {
    return res.status(400).json({ 
      message: "Razlog odbijanja je obavezan" 
    });
  }
  
  const product = dao.rejectProduct(req.params.id, reason);
  if (!product) {
    return res.status(400).json({ 
      message: "Proizvod nije pronađen ili nije u statusu 'Obrada'" 
    });
  }
  res.json(product);
  });

  router.get('/:id', (req, res) => {
    dao.loadProducts();
    const product = dao.findProduct(req.params.id);
    
    if (product && product.deleted) {
      return res.status(404).json({ message: "Proizvod nije pronađen" });
    }
    
    res.json(product || {});
  });

  router.post('/', (req, res) => {
    try {
      
      let location = null;
      if (req.body.location) {
        if (typeof req.body.location === 'object') {
          location = Location.fromObject(req.body.location);
        } else if (typeof req.body.location === 'string') {
          location = Location.fromFileFormat(req.body.location);
        }
      }
      
      const p = new Product(
        null,
        req.body.name,
        req.body.image || null,
        req.body.description,
        req.body.category,
        req.body.price,
        req.body.saleType,
        req.body.sellerId,
        null, // createdAt
        [], // offers
        "Na prodaju", // status
        null, // buyerId
        null, // currentBidder
        true, // isAuctionActive
        null, // rejectionReason
        false, // alreadyReported
        location, // Location objekat
        false // deleted
      );
      
      const savedProduct = dao.save(p);
      res.json(savedProduct);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  });

router.put('/:id', (req, res) => {
  try {
    
    const existingProduct = dao.findProduct(req.params.id);
    if (!existingProduct) {
      return res.status(404).json({ message: "Proizvod nije pronađen" });
    }
    
    // Validacija: Ako je aukcija i ima ponuda, ne dozvoli izmenu
    if (existingProduct.saleType === "AUKCIJA" && 
        existingProduct.offers && 
        existingProduct.offers.length > 0) {
      return res.status(400).json({ 
        message: "Proizvod sa aukcijom se može izmeniti samo ako nema nijedne ponude" 
      });
    }
    
    // Kreiranje Location objekta ako postoji
    let location = null;
    if (req.body.location) {
      if (typeof req.body.location === 'object') {
        location = Location.fromObject(req.body.location);
      } else if (typeof req.body.location === 'string') {
        location = Location.fromFileFormat(req.body.location);
      }
    }

    // Kreiraj novi Product sa svim podacima
    const p = new Product(
      req.params.id,
      req.body.name,
      req.body.image || null,
      req.body.description,
      req.body.category,
      req.body.price,
      req.body.saleType,
      req.body.sellerId,
      req.body.createdAt || null,
      req.body.offers || [],
      req.body.status || "Na prodaju",
      req.body.buyerId || null,
      req.body.currentBidder || null,
      req.body.isAuctionActive !== undefined ? req.body.isAuctionActive : true,
      req.body.rejectionReason || null,
      req.body.alreadyReported || false,
      location,
      req.body.deleted || false
    );
    
    const updatedProduct = dao.updateProduct(req.params.id, p);
    res.json(updatedProduct);
    } catch (err) {
      console.error("Error updating product:", err);
      res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', (req, res) => {
  res.json({ success: dao.deleteProduct(req.params.id) });
});

router.post('/:id/buy', (req, res) => {
  const { userId } = req.body; 
  const product = dao.buyProduct(req.params.id, userId);
  if (!product) return res.status(400).json({ message: "Proizvod nije dostupan za kupovinu" });
  res.json(product);
});


router.get('/:id/offers', (req, res) => {
  dao.loadProducts();
  const product = dao.findProduct(req.params.id);
  if (!product) return res.status(404).json([]);
  res.json(product.offers);
});


router.post('/:id/endAuction', (req, res) => {
  const { id } = req.params;
  try {
    const product = dao.endAuction(id);
    if (!product) {
      return res.status(404).json({ message: "Proizvod nije pronađen ili aukcija nije aktivna" });
    }
    res.json({ message: "Aukcija završena", product });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/:id/auction', (req, res) => {
  const { buyerId, price } = req.body;
 
  
  try {
    const product = dao.bidProduct(req.params.id, buyerId, Number(price));
    if (!product) {
      return res.status(400).json({ message: "Ponuda nije validna ili aukcija nije aktivna" });
    }
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


router.post("/:id/cancelPurchase", (req, res) => {
  const { id } = req.params;

  try {
    const product = dao.cancelPurchase(id);

    if (!product) {
      return res.status(404).json({ message: "Proizvod nije pronađen." });
    }

    return res.json(product);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

module.exports = router;
