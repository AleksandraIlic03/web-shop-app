const fs = require('fs');
const path = require('path');
const Offer = require('../models/Offer');
const Product = require('../models/Product');
const UserDAO = require('./UserDAO');
const OfferDAO = require('./OfferDAO');

class ProductDAO {
  constructor() {
    this.filePath = path.join(__dirname, '../data/products.txt');
    this.products = {};
    this.offerDAO = new OfferDAO();
    this.loadProducts();
  }

  loadProducts() {
    if (!fs.existsSync(this.filePath)) return;
    
    try {
        const lines = fs.readFileSync(this.filePath, 'utf-8').split('\n');
        console.log(`📁 Čitam ${lines.length} linija iz products.txt`);
        
        for (let line of lines) {
            line = line.trim();
            if (!line) continue;
            
            console.log(`📝 Linija: ${line}`);
            
            const parts = line.split(';');
            console.log(`🔧 Broj delova: ${parts.length}`);
            
           
            if (parts.length >= 16){
                const id = parts[0];
                const name = parts[1];
                const image = parts[2];
                const description = parts[3];
                const category = parts[4];
                const price = parseFloat(parts[5]);
                const saleType = parts[6];
                const sellerId = parts[7];
                const datePosted = parts[8];
                const offers = parts[9] || "";
                const status = parts[10];
                const buyerId = parts[11] || null;  
               
                
                console.log(`✅ ${name}: buyerId="${buyerId}", status="${status}"`);
                
                const product = new Product(
                    id,
                    name,
                    image,
                    description,
                    category,
                    price,
                    saleType,
                    sellerId,
                    datePosted,
                    offers,
                    status,
                    buyerId
                );
                
                this.products[id] = product;
            } else {
                console.log(`⚠️ Linija ima samo ${parts.length} delova, treba 17`);
            }
        }
        
        console.log(`📊 Učitano proizvoda: ${Object.keys(this.products).length}`);
        
    } catch (error) {
        console.error('❌ Greška:', error);
    }
  }


  saveProducts() {
    const lines = Object.values(this.products).map(p =>
      [
        p.id, p.name, p.image || "", p.description, p.category, p.price, p.saleType,
        p.sellerId, p.createdAt,
        (p.offers || []).map(o => (typeof o === 'string' ? o : o.id)).join('|'),
        p.status, p.buyerId || "", p.currentBidder || "", 
        p.isAuctionActive, p.rejectionReason || "", p.deleted
      ].join(';')
    );
    fs.writeFileSync(this.filePath, lines.join('\n'));
  }


  save(product) {
    const maxId = Math.max(...Object.keys(this.products).map(x => parseInt(x)), 0);
    product.id = (maxId + 1).toString();
    this.products[product.id] = product;
    this.saveProducts();

    const userDAO = new UserDAO();
    const seller = userDAO.users[product.sellerId];
    if (seller) {
      if (!seller.products) seller.products = [];
      if (!seller.products.includes(product.id)) {
        seller.products.push(product.id);
      }
      userDAO.updateUser(seller.id, seller);
    }

    return product;
  }

  updateProduct(id, product) {
    if (!this.products[id]) return this.save(product);

    const p = this.products[id];
    p.name = product.name;
    p.image = product.image || null;
    p.description = product.description;
    p.category = product.category;
    p.price = product.price;
    p.saleType = product.saleType;
    p.sellerId = product.sellerId;
    p.createdAt = product.createdAt;
    p.buyerId = product.buyerId;
    p.offers = product.offers; 
    p.currentHighestOffer = product.currentHighestOffer
    p.currentBidder = product.currentBidder;
    p.isAuctionActive = product.isAuctionActive;
    p.rejectionReason = product.rejectionReason;
    p.deleted = product.deleted;

    this.saveProducts();

    const userDAO = new UserDAO();
    const seller = userDAO.users[p.sellerId];
    if (seller) {
      if (!seller.products) seller.products = [];
      if (!seller.products.includes(p.id)) seller.products.push(p.id);
      userDAO.updateUser(seller.id, seller);
    }

    return p;
  }

  findAll() {
    return Object.values(this.products);
  }
  
  findProduct(id) {
    return this.products[id] || null;
  }

  deleteProduct(id) {
    const product = this.findProduct(id);
    if (!product) return false;

    product.deleted = true;
    this.saveProducts();
    return true;
  }

  buyProduct(id, userId) {
    const product = this.findProduct(id);
    if (!product || product.status !== "Na prodaju") return null;

    product.status = "Obrada";
    product.buyerId = userId;
    this.saveProducts();

    const userDAO = new UserDAO();

    const seller = userDAO.users[product.sellerId];
    if (seller && seller.products) {
      seller.products = seller.products.filter(pid => pid !== product.id);
      userDAO.updateUser(seller.id, seller);
    }

    const buyer = userDAO.users[product.buyerId];
    if (buyer) {
      if (!buyer.products) buyer.products = [];
      if (!buyer.products.includes(product.id)) {
        buyer.products.push(product.id);
      }
      userDAO.updateUser(buyer.id, buyer);
    }

    return product;
  }

  bidProduct(productId, buyerId, price) {
    const product = this.findProduct(productId);
    if (!product || product.saleType !== "AUKCIJA") return null;
    if (!product.isAuctionActive) return null;

    try {
      const offer = this.offerDAO.addOffer(buyerId, price);
      if (!product.offers) product.offers = [];
        product.offers.push(offer);

     
      if (!product.price || price > product.price) {
        product.price = price;
        product.currentBidder = buyerId;
        product.currentHighestOffer = price;
      }

      this.saveProducts();
      
      return product;
    } catch (err) {
      console.error(err.message);
      return null;
    }
  }


  getProductOffers(productId) {
    const product = this.findProduct(productId);
    if (!product) return [];
    return product.offers.map(id => this.offerDAO.getOffer(id)).filter(o => o);
  }

  approveProduct(id) {
    const product = this.findProduct(id);
    if (!product || product.status !== "Obrada") return null;
    product.status = "Prodato";
    product.deleted = true;
    this.saveProducts();
    return product;
  }

  rejectProduct(id, reason) {
    const product = this.findProduct(id);
    if (!product || product.status !== "Obrada") return null;
    product.status = "Odbijeno";
    product.rejectionReason = reason;

    const oldBuyerId = product.buyerId;

    product.buyerId = null;
    product.currentBidder = null;

    this.updateProduct(product.id, product);

    const userDAO = new UserDAO();

    const seller = userDAO.users[product.sellerId];
    if (seller) {
      if (!seller.products) seller.products = [];
      if (!seller.products.includes(product.id)) {
        seller.products.push(product.id);
      }
      userDAO.updateUser(seller.id, seller);
    }

    const buyer = userDAO.users[oldBuyerId];
    if (buyer && buyer.products) {
      buyer.products = buyer.products.filter(pid => pid !== product.id);
      userDAO.updateUser(buyer.id, buyer);
    }

      this.saveProducts();
      return product;
  }

  cancelPurchase(id, userId) {
    const product = this.findProduct(id);
    if (!product || product.status !== "Obrada" || product.buyerId !== userId) return null;
    product.status = "Na prodaju";
    product.buyerId = null;
    product.currentBidder = null;
    this.saveProducts();
    return product;
  }
  

  findAllByStatus(status) {
    return Object.values(this.products).filter(p => p.status === status);
  }

 
  endAuction(id) {
    const product = this.findProduct(id);
    if (!product) {
      throw new Error("Proizvod nije pronađen");
    }

    product.isAuctionActive = false;
    product.status = "Obrada"; 
    product.buyerId = product.currentBidder;
    

    this.saveProducts();

    const userDAO = new UserDAO();

    const seller = userDAO.users[product.sellerId];
    if (seller && seller.products) {
      seller.products = seller.products.filter(pid => pid !== product.id);
      userDAO.updateUser(seller.id, seller);
    }

    const buyer = userDAO.users[product.buyerId];
    if (buyer) {
      if (!buyer.products) buyer.products = [];
      if (!buyer.products.includes(product.id)) {
        buyer.products.push(product.id);
      }
      userDAO.updateUser(buyer.id, buyer);
    }

  return product;
}

cancelPurchase(id) {
  const product = this.findProduct(id);

  if (!product) return null;

  if (product.status !== "Obrada") {
    throw new Error("Proizvod nije u statusu 'Obrada'.");
  }

  const oldBuyerId = product.buyerId;

  product.status = "Na prodaju";
  product.buyerId = null;
  product.currentBidder = null;
  product.isAuctionActive = true;

  this.updateProduct(product.id, product);

  const userDAO = new UserDAO();

  const seller = userDAO.users[product.sellerId];
  if (seller) {
    if (!seller.products) seller.products = [];
    if (!seller.products.includes(product.id)) {
      seller.products.push(product.id);
    }
    userDAO.updateUser(seller.id, seller);
  }

  const buyer = userDAO.users[oldBuyerId];
  if (buyer && buyer.products) {
    buyer.products = buyer.products.filter(pid => pid !== product.id);
    userDAO.updateUser(buyer.id, buyer);
  }

  return product;
}
  
  

  
}

module.exports = ProductDAO;