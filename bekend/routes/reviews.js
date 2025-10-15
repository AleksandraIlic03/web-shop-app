const express = require('express');
const ReviewDAO = require('../dao/ReviewDAO');
const UserDAO = require('../dao/UserDAO');
const Review = require('../models/Review');

const router = express.Router();
const reviewDAO = new ReviewDAO();
const userDAO = new UserDAO();


const authenticateUser = (req, res, next) => {
    try {
        const userData = req.headers['x-user-data'];
        if (!userData) {
            return res.status(401).json({ error: 'Korisničke podatke su potrebni' });
        }
        req.user = JSON.parse(userData);
       
        next();
    } catch (error) {
        console.error('Auth error:', error);
        return res.status(403).json({ error: 'Nevalidni korisnički podaci' });
    }
};

// POST /reviews - Kreiranje recenzije
router.post('/', authenticateUser, (req, res) => {
    try {
       

        const { rating, comment, reviewedUserId, productId, reviewType } = req.body;
        const korisnikDaoRecenziju = req.user.id;

       
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Ocena mora biti između 1 i 5' });
        }

        if (!reviewedUserId || !productId) {
            return res.status(400).json({ error: 'Nedostaju obavezni podaci' });
        }

       
        if (reviewDAO.hasUserReviewedProduct(korisnikDaoRecenziju, productId)) {
            return res.status(400).json({ 
                error: 'Već ste ostavili recenziju za ovaj proizvod' 
            });
        }

       
        let canReview = false;
        const actualReviewType = reviewType || 'PRODAVAC';
        
      
        
        if (actualReviewType === 'PRODAVAC') {
          
            canReview = reviewDAO.canUserReviewSeller(korisnikDaoRecenziju, reviewedUserId, productId);
            console.log('Can buyer review seller?', canReview);
            if (!canReview) {
                return res.status(403).json({ 
                    error: 'Možete oceniti samo prodavce od kojih ste kupili proizvod (status mora biti "Prodato")' 
                });
            }
        } else if (actualReviewType === 'KUPAC') {
           
            canReview = reviewDAO.canSellerReviewBuyer(korisnikDaoRecenziju, reviewedUserId, productId);
            console.log('Can seller review buyer?', canReview);
            if (!canReview) {
                return res.status(403).json({ 
                    error: 'Možete oceniti samo kupce kojima ste prodali proizvod (status mora biti "Prodato")' 
                });
            }
        }

        const review = new Review(
            null,
            rating,
            comment || '',
            korisnikDaoRecenziju,
            reviewedUserId,
            productId,
            actualReviewType
        );

        console.log('Creating review:', review);

        const savedReview = reviewDAO.addReview(review);
        console.log('Saved review:', savedReview);

       
        updateUserAverageRating(reviewedUserId);

        res.status(201).json({ 
            message: 'Recenzija je uspešno kreirana',
            review: savedReview 
        });
    } catch (error) {
        console.error('Error in review creation:', error);
        res.status(500).json({ error: error.message });
    }
});

// GET /reviews/seller/:sellerId - Dobija recenzije za prodavca
router.get('/seller/:sellerId', (req, res) => {
    try {
        const reviews = reviewDAO.getReviewsForUser(req.params.sellerId);
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /reviews/buyer/:buyerId - Dobija sve recenzije koje je ostavio kupac
router.get('/buyer/:buyerId', (req, res) => {
    try {
        const reviews = Object.values(reviewDAO.reviews).filter(review => 
            review.korisnikDaoRecenziju === req.params.buyerId
        );
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /reviews/for-buyer/:buyerId - Dobija recenzije ZA kupca (ocenjivanja od prodavaca)
router.get('/for-buyer/:buyerId', (req, res) => {
    try {
        const reviews = Object.values(reviewDAO.reviews).filter(review => 
            review.ocenjeniKorisnikId === req.params.buyerId && review.tipOcene === 'KUPAC'
        );
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

function updateUserAverageRating(userId) {
    try {
        const reviews = reviewDAO.getReviewsForUser(userId);
        const totalRating = reviews.reduce((sum, review) => sum + review.ocena, 0);
        const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;
        
        if (userDAO.updateUserAverageRating) {
            userDAO.updateUserAverageRating(userId, averageRating, reviews.length);
        }
    } catch (error) {
        console.error('Error updating user rating:', error);
    }
}

module.exports = router;