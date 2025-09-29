const express = require('express');
const router = express.Router();
const OfferDAO = require('../dao/OfferDAO');
const offerDAO = new OfferDAO();

// Dodavanje ponude na aukciji
router.post('/:productId', (req, res) => {
  const { buyerId, price } = req.body;
  const offer = offerDAO.addOffer(req.params.productId, buyerId, Number(price));

  if (!offer) return res.status(400).json({ message: "Ponuda1 nije validna ili aukcija nije aktivna" });
  res.json(offer);
});

// Dohvati sve ponude za proizvod
router.get('/:productId', (req, res) => {
  const offers = offerDAO.getOffers(req.params.productId);
  res.json(offers);
});

module.exports = router;
