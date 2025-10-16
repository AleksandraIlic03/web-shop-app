const fs = require('fs');
const path = require('path');
const Offer = require('../models/Offer');
const Product = require('../models/Product');
const Location = require('../models/Location');
const UserDAO = require('./UserDAO');
const OfferDAO = require('./OfferDAO');
const emailService = require('../services/emailService');

class ProductDAO {
  constructor() {
    this.filePath = path.join(__dirname, '../data/products.txt');
    this.products = {};
    this.offerDAO = new OfferDAO();
    this.userDAO = new UserDAO();
    this.loadProducts();
  }

  loadProducts() {
    if (!fs.existsSync(this.filePath)) return;
    
    try {
        const lines = fs.readFileSync(this.filePath, 'utf-8').split('\n');
     
        
        for (let line of lines) {
            line = line.trim();
            if (!line) continue;
            
            const parts = line.split(';');
          
            if (parts.length >= 12){
                const id = parts[0];
                const name = parts[1];
                const image = parts[2];
                const description = parts[3];
                const category = parts[4];
                const price = parseFloat(parts[5]);
                const saleType = parts[6];
                const sellerId = parts[7];
                const datePosted = parts[8];
                const offersString = parts[9] || "";
                const status = parts[10];
                const buyerId = parts[11] || null;
                const currentBidder = parts[12] || null;
                const isAuctionActive = parts[13] === 'true';
                const rejectionReason = parts[14] || null;
                const deleted = parts[15] === 'true';
                const alreadyReported = parts[16] === 'true';
                const location = parts[17] || null;
                
               
                const offerIds = offersString ? offersString.split('|').filter(id => id.trim()) : [];
                const offers = offerIds
                  .map(oid => this.offerDAO.getOffer(oid))
                  .filter(o => o);
                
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
                    buyerId,
                    currentBidder,
                    isAuctionActive,
                    rejectionReason,
                    alreadyReported,  
                    location,         
                    deleted          
                );
                
                this.products[id] = product;
            }
        }
        
        const totalProducts = Object.keys(this.products).length;
        const deletedProducts = Object.values(this.products).filter(p => p.deleted).length;
        console.log(`📦 ProductDAO.loadProducts() - Učitano ${totalProducts} proizvoda (${deletedProducts} obrisanih)`);
        
    } catch (error) {
        console.error('❌ Greška pri učitavanju proizvoda:', error);
    }
  }


  saveProducts() {
   
    const existingLines = fs.existsSync(this.filePath) 
      ? fs.readFileSync(this.filePath, 'utf-8').split('\n')
      : [];
    
   
    const deletedProducts = existingLines.filter(line => {
      if (!line.trim()) return false;
      const parts = line.split(';');
      const id = parts[0];
      const deleted = parts[15];
     
      return deleted === 'true' && !this.products[id];
    });
    
   
    const activeLines = Object.values(this.products).map(p => {
   
      let locationString = "";
      if (p.location instanceof Location) {
        locationString = p.location.toFileFormat();
      }
      
      return [
        p.id, p.name, p.image || "", p.description, p.category, p.price, p.saleType,
        p.sellerId, p.createdAt,
        (p.offers || []).map(o => (typeof o === 'string' ? o : o.id)).join('|'),
        p.status, p.buyerId || "", p.currentBidder || "", 
        p.isAuctionActive, p.rejectionReason || "", p.deleted, p.alreadyReported || false,
        locationString
      ].join(';');
    });
    
   
    const allLines = [...activeLines, ...deletedProducts];
    fs.writeFileSync(this.filePath, allLines.join('\n'));
  }

  findAllIncludingDeleted() {
   
    const lines = fs.readFileSync(this.filePath, 'utf-8').split('\n');
    const allProducts = [];

    for (let line of lines) {
      line = line.trim();
      if (!line) continue;

      const [
        id, name, image, description, category, price, saleType, sellerId,
        createdAt, offersString, status, buyerId, currentBidder,
        isAuctionActive, rejectionReason, deleted, alreadyReported, location
      ] = line.split(';');

      const offerIds = offersString ? offersString.split('|') : [];
      const offers = offerIds
        .map(oid => this.offerDAO.getOffer(oid))
        .filter(o => o); 

      const product = new Product(
        id, name, image, description, category, Number(price), saleType, sellerId,
        createdAt, offers, status, buyerId, currentBidder,
        isAuctionActive === 'true', rejectionReason, deleted === 'true',
        alreadyReported === 'true', location || null
      );

      product.currentBidder = currentBidder || null;
      allProducts.push(product);
    }

    return allProducts;
  }

  setAlreadyReported(productId, value) {
    console.log(`setAlreadyReported POZVAN: productId=${productId}, value=${value}`);
    
    const lines = fs.readFileSync(this.filePath, 'utf-8').split('\n');
    console.log(`Učitano ${lines.length} linija iz fajla`);
    
    const updatedLines = lines.map((line, index) => {
      if (!line.trim()) return line;
      
      const parts = line.split(';');
      if (parts[0] === String(productId)) {
        console.log(`Pronađena linija ${index} za proizvod ${productId}`);
        console.log(`Stara vrednost alreadyReported: ${parts[16]}`);
    
        parts[16] = value ? 'true' : 'false';
        console.log(`Nova vrednost alreadyReported: ${parts[16]}`);
        const updatedLine = parts.join(';');
        console.log(`Ažurirana linija: ${updatedLine}`);
        return updatedLine;
      }
      return line;
    });
    
    fs.writeFileSync(this.filePath, updatedLines.join('\n'));
    console.log(`Fajl sačuvan. Proizvod ${productId} postavljen na ${value}`);
    
 
    const verifyLines = fs.readFileSync(this.filePath, 'utf-8').split('\n');
    const verifyLine = verifyLines.find(line => line.startsWith(productId + ';'));
    console.log(`Verifikacija - linija proizvoda ${productId} u fajlu:`, verifyLine);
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
    p.alreadyReported = product.alreadyReported;
    p.status = product.status || "Na prodaju";
    p.location = product.location || null;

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
    // Ne prikazuj obrisane proizvode
    return Object.values(this.products).filter(p => !p.deleted);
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
    const buyer = userDAO.users[product.buyerId];

    if (seller && seller.products) {
      seller.products = seller.products.filter(pid => pid !== product.id);
      userDAO.updateUser(seller.id, seller);
    }

    if (buyer) {
      if (!buyer.products) buyer.products = [];
      if (!buyer.products.includes(product.id)) {
        buyer.products.push(product.id);
      }
      userDAO.updateUser(buyer.id, buyer);
    }

    // Slanje email obaveštenja prodavcu o novoj kupovini na čekanju
    if (seller && seller.email && buyer) {
      emailService.sendPendingPurchaseNotification(
        seller.email,
        `${seller.firstName} ${seller.lastName}`,
        product.name,
        product.price,
        `${buyer.firstName} ${buyer.lastName}`
      );
    } else {
      console.log('   ⚠️ Seller email nije pronađen');
    }


    return product;
  }

  bidProduct(productId, buyerId, price) {
    
    const product = this.findProduct(productId);
    
    if (!product) {
      throw new Error("Proizvod nije pronađen");
    }
    
    if (product.saleType !== "AUKCIJA") {
      throw new Error("Proizvod nije na aukciji");
    }
    
    if (!product.isAuctionActive) {
      throw new Error("Aukcija nije aktivna");
    }

    // Validacija: nova ponuda mora biti veća od trenutne najviše
    const currentHighest = product.currentHighestOffer || product.price || 0;
    
    if (price <= currentHighest) {
      throw new Error(`Ponuda mora biti veća od trenutne najviše ponude (${currentHighest} RSD)`);
    }


    const buyer = this.userDAO.getUser(buyerId);
    const buyerName = buyer ? `${buyer.firstName} ${buyer.lastName}`.trim() || buyer.username : 'Nepoznat';
    
    const offer = this.offerDAO.addOffer(buyerId, price, buyerName);
    if (!product.offers) product.offers = [];
    product.offers.push(offer);

    product.price = price;
    product.currentBidder = buyerId;
    product.currentHighestOffer = price;

    this.saveProducts();
    

    // Slanje email obaveštenja prodavcu o novoj ponudi
    const seller = this.userDAO.getUser(product.sellerId);
    if (seller && seller.email && buyer) {
      emailService.sendNewBidNotification(
        seller.email,
        `${seller.firstName} ${seller.lastName}`,
        product.name,
        price,
        buyerName
      );
    } else {
      console.log('   ⚠️ Seller email nije pronađen');
    }

    return product;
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

    // Slanje email obaveštenja nakon odobrenja kupovine
    const userDAO = new UserDAO();
    const buyer = userDAO.users[product.buyerId];
    const seller = userDAO.users[product.sellerId];

    
    if (buyer && buyer.email) {
      emailService.sendPurchaseConfirmation(
        buyer.email,
        `${buyer.firstName} ${buyer.lastName}`,
        product.name,
        product.price
      );
    } else {
      console.log('   ⚠️ Buyer email nije pronađen');
    }

    if (seller && seller.email && buyer) {
      emailService.sendSaleNotification(
        seller.email,
        `${seller.firstName} ${seller.lastName}`,
        product.name,
        product.price,
        `${buyer.firstName} ${buyer.lastName}`
      );
    } else {
      console.log('   ⚠️ Seller email nije pronađen');
    }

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
    // Ne prikazuj obrisane proizvode
    return Object.values(this.products).filter(p => p.status === status && !p.deleted);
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
    const buyer = userDAO.users[product.buyerId];

    if (seller && seller.products) {
      seller.products = seller.products.filter(pid => pid !== product.id);
      userDAO.updateUser(seller.id, seller);
    }

    if (buyer) {
      if (!buyer.products) buyer.products = [];
      if (!buyer.products.includes(product.id)) {
        buyer.products.push(product.id);
      }
      userDAO.updateUser(buyer.id, buyer);
    }

    // Slanje email obaveštenja kada se aukcija završi    
    // Email pobedniku aukcije
    if (buyer && buyer.email) {
      emailService.sendAuctionWinnerNotification(
        buyer.email,
        `${buyer.firstName} ${buyer.lastName}`,
        product.name,
        product.price
      );
    } else {
      console.log('   ⚠️ Buyer email nije pronađen');
    }

    // Email prodavcu
    if (seller && seller.email && buyer) {
      emailService.sendAuctionEndNotification(
        seller.email,
        `${seller.firstName} ${seller.lastName}`,
        product.name,
        product.price,
        `${buyer.firstName} ${buyer.lastName}`
      );
    } else {
      console.log('   ⚠️ Seller email nije pronađen');
    }

    // Email svim učesnicima koji nisu pobedili
    if (product.offers && product.offers.length > 0) {
      
      const uniqueBidders = new Set();
      
      product.offers.forEach((offer, index) => {
        
        if (offer && String(offer.buyerId) !== String(product.buyerId)) {
          uniqueBidders.add(offer.buyerId);
        } else if (offer) {
        }
      });

      
      if (uniqueBidders.size > 0) {
        uniqueBidders.forEach(bidderId => {
          const participant = userDAO.users[bidderId];
          if (participant && participant.email) {
            emailService.sendAuctionParticipantNotification(
              participant.email,
              `${participant.firstName} ${participant.lastName}`,
              product.name,
              product.price,
              `${buyer.firstName} ${buyer.lastName}`
            );
          }
        });
      } else {
        console.log('   ℹ️ Svi učesnici su pobednici ili nema drugih učesnika');
      }
    } else {
      console.log('   ⚠️ Nema dodatnih učesnika u aukciji');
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