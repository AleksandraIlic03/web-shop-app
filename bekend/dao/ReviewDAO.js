const fs = require('fs');
const path = require('path');
const Review = require('../models/Review');

class ReviewDAO {
    constructor() {
        this.filePath = path.join(__dirname, '../data/reviews.txt');
        this.reviews = {};
        this.loadReviews();
    }

    loadReviews() {
        if (!fs.existsSync(this.filePath)) {
            return;
        }
        
        try {
            const lines = fs.readFileSync(this.filePath, 'utf-8').split('\n');
            
            for (let line of lines) {
                line = line.trim();
                if (!line) continue;
                
                try {
                    const parts = line.split(';');
                    if (parts.length >= 8) {
                        const id = parts[0];
                        const ocena = parseInt(parts[1]);
                        const komentar = parts[2] || '';
                        const datumRecenzije = parts[3];
                        const korisnikDaoRecenziju = parts[4];
                        const korisnikDobioRecenziju = parts[5];
                        const proizvodId = parts[6];
                        const tipRecenzije = parts[7];
                        
                        const review = new Review(
                            id,
                            ocena,
                            komentar,
                            korisnikDaoRecenziju,
                            korisnikDobioRecenziju,
                            proizvodId,
                            tipRecenzije
                        );
                        review.datumRecenzije = datumRecenzije;
                        
                        this.reviews[id] = review;
                    } else {
                        console.warn(`⚠️ Linija sa ID ${parts[0]} nema dovoljno delova (${parts.length}/8)`);
                    }
                } catch (lineError) {
                    console.error(`❌ Greška pri parsiranju linije: "${line}"`, lineError.message);
                }
            }
            console.log(`✅ Učitano ${Object.keys(this.reviews).length} recenzija`);
        } catch (error) {
            console.error('❌ Greška pri učitavanju recenzija:', error.message);
            console.error('Stack:', error.stack);
        }
    }

    saveReviews() {
        try {
            const lines = Object.values(this.reviews).map(review => {
                return [
                    review.id,
                    review.ocena,
                    review.komentar || '',
                    review.datumRecenzije,
                    review.korisnikDaoRecenziju,
                    review.korisnikDobioRecenziju,
                    review.proizvodId,
                    review.tipRecenzije
                ].join(';');
            });
            
            fs.writeFileSync(this.filePath, lines.join('\n'));
        } catch (error) {
            console.error('Error saving reviews:', error);
        }
    }

    getNextId() {
        const ids = Object.keys(this.reviews).map(id => parseInt(id));
        return ids.length > 0 ? Math.max(...ids) + 1 : 1;
    }

    addReview(review) {
        const id = this.getNextId();
        review.id = id.toString();
        this.reviews[id] = review;
        this.saveReviews();
        return review;
    }

    getReviewsForUser(userId) {
        return Object.values(this.reviews).filter(review => 
            review.korisnikDobioRecenziju === userId
        );
    }

    hasUserReviewedProduct(buyerId, productId) {
        return Object.values(this.reviews).some(review => 
            review.korisnikDaoRecenziju === buyerId && 
            review.proizvodId === productId
        );
    }

    canUserReviewSeller(buyerId, sellerId, productId) {
        const ProductDAO = require('./ProductDAO');
        const productDAO = new ProductDAO();
        const product = productDAO.findProduct(productId);
        
      
        if (this.hasUserReviewedProduct(buyerId, productId)) {
            return false;
        }
        
        return product && 
               product.status === 'Prodato' && 
               product.buyerId === buyerId && 
               product.sellerId === sellerId;
    }

    canSellerReviewBuyer(sellerId, buyerId, productId) {
        const ProductDAO = require('./ProductDAO');
        const productDAO = new ProductDAO();
        const product = productDAO.findProduct(productId);
        
        console.log('=== canSellerReviewBuyer ===');
        console.log('sellerId:', sellerId, 'type:', typeof sellerId);
        console.log('buyerId:', buyerId, 'type:', typeof buyerId);
        console.log('productId:', productId, 'type:', typeof productId);
        console.log('product:', product);
        
        if (product) {
            console.log('product.sellerId:', product.sellerId, 'type:', typeof product.sellerId);
            console.log('product.buyerId:', product.buyerId, 'type:', typeof product.buyerId);
            console.log('product.status:', product.status);
            console.log('sellerId === product.sellerId:', sellerId === product.sellerId);
            console.log('buyerId === product.buyerId:', buyerId === product.buyerId);
        }
        
       
        if (this.hasUserReviewedProduct(sellerId, productId)) {
            console.log('Seller already reviewed this product');
            return false;
        }
        
        const result = product && 
               product.status === 'Prodato' && 
               product.buyerId === buyerId && 
               product.sellerId === sellerId;
        
        console.log('canSellerReviewBuyer result:', result);
        return result;
    }
}

module.exports = ReviewDAO;