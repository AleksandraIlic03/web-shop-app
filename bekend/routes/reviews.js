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
        console.log('Authenticated user:', req.user);
        next();
    } catch (error) {
        console.error('Auth error:', error);
        return res.status(403).json({ error: 'Nevalidni korisnički podaci' });
    }
};

// POST /reviews - Kreiranje recenzije
router.post('/', authenticateUser, (req, res) => {
    try {
        console.log('=== REVIEW REQUEST ===');
        console.log('Body:', req.body);
        console.log('User:', req.user);

        const { rating, comment, reviewedUserId, productId } = req.body;
        const korisnikDaoRecenziju = req.user.id;

        // Validacija
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Ocena mora biti između 1 i 5' });
        }

        if (!reviewedUserId || !productId) {
            return res.status(400).json({ error: 'Nedostaju obavezni podaci' });
        }

        const review = new Review(
            null,
            rating,
            comment || '',
            korisnikDaoRecenziju,
            reviewedUserId,
            productId,
            'PRODAVAC'
        );

        console.log('Creating review:', review);

        const savedReview = reviewDAO.addReview(review);
        console.log('Saved review:', savedReview);

        // Ažurira prosečnu ocenu
        updateSellerAverageRating(reviewedUserId);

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
        console.log(`📖 GET /reviews/seller/${req.params.sellerId}`);
        const reviews = reviewDAO.getReviewsForUser(req.params.sellerId);
        console.log(`   → Pronađeno ${reviews.length} recenzija`);
        res.json(reviews);
    } catch (error) {
        console.error('❌ Greška pri učitavanju recenzija za prodavca:', error);
        res.status(500).json({ error: error.message });
    }
});

// GET /reviews/buyer/:buyerId - Dobija recenzije koje je kupac dao
router.get('/buyer/:buyerId', (req, res) => {
    try {
        console.log(`📖 GET /reviews/buyer/${req.params.buyerId}`);
        const allReviews = Object.values(reviewDAO.reviews);
        const buyerReviews = allReviews.filter(
            review => review.korisnikDaoRecenziju === req.params.buyerId
        );
        console.log(`   → Pronađeno ${buyerReviews.length} recenzija koje je kupac dao`);
        res.json(buyerReviews);
    } catch (error) {
        console.error('❌ Greška pri učitavanju recenzija kupca:', error);
        res.status(500).json({ error: error.message });
    }
});

// GET /reviews/for-buyer/:buyerId - Dobija recenzije koje je kupac dobio
router.get('/for-buyer/:buyerId', (req, res) => {
    try {
        console.log(`📖 GET /reviews/for-buyer/${req.params.buyerId}`);
        const allReviews = Object.values(reviewDAO.reviews);
        const receivedReviews = allReviews.filter(
            review => review.korisnikDobioRecenziju === req.params.buyerId
        );
        console.log(`   → Pronađeno ${receivedReviews.length} recenzija koje je kupac dobio`);
        res.json(receivedReviews);
    } catch (error) {
        console.error('❌ Greška pri učitavanju primljenih recenzija:', error);
        res.status(500).json({ error: error.message });
    }
});

function updateSellerAverageRating(sellerId) {
    try {
        const reviews = reviewDAO.getReviewsForUser(sellerId);
        const totalRating = reviews.reduce((sum, review) => sum + review.ocena, 0);
        const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;
        
        if (userDAO.updateUserAverageRating) {
            userDAO.updateUserAverageRating(sellerId, averageRating, reviews.length);
        }
    } catch (error) {
        console.error('Error updating seller rating:', error);
    }
}

// GET /reviews - Dobija SVE recenzije (za administratora)
router.get('/', (req, res) => {
    try {
        console.log('📖 GET /reviews (sve recenzije)');
        const allReviews = Object.values(reviewDAO.reviews);
        console.log(`   → Vraćam ${allReviews.length} recenzija`);
        res.json(allReviews);
    } catch (error) {
        console.error('❌ Greška pri učitavanju svih recenzija:', error);
        res.status(500).json({ error: error.message });
    }
});

// PUT /reviews/:id - Ažuriranje recenzije (za administratora)
router.put('/:id', (req, res) => {
    try {
        const { ocena, komentar } = req.body;
        const reviewId = parseInt(req.params.id);

        const review = reviewDAO.reviews[reviewId];
        if (!review) {
            return res.status(404).json({ error: 'Recenzija nije pronađena' });
        }

        // Validacija
        if (ocena && (ocena < 1 || ocena > 5)) {
            return res.status(400).json({ error: 'Ocena mora biti između 1 i 5' });
        }

        // Ažuriranje
        if (ocena !== undefined) review.ocena = ocena;
        if (komentar !== undefined) review.komentar = komentar;

        reviewDAO.saveReviews();

        // Ažuriranje prosečne ocene korisnika
        updateSellerAverageRating(review.korisnikDobioRecenziju);

        res.json({ 
            message: 'Recenzija je uspešno ažurirana',
            review: review 
        });
    } catch (error) {
        console.error('Error updating review:', error);
        res.status(500).json({ error: error.message });
    }
});

// DELETE /reviews/:id - Brisanje recenzije (za administratora)
router.delete('/:id', (req, res) => {
    try {
        const reviewId = parseInt(req.params.id);
        const review = reviewDAO.reviews[reviewId];
        
        if (!review) {
            return res.status(404).json({ error: 'Recenzija nije pronađena' });
        }

        const userId = review.korisnikDobioRecenziju;
        
        delete reviewDAO.reviews[reviewId];
        reviewDAO.saveReviews();

        // Ažuriranje prosečne ocene korisnika
        updateSellerAverageRating(userId);

        res.json({ message: 'Recenzija je uspešno obrisana' });
    } catch (error) {
        console.error('Error deleting review:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;