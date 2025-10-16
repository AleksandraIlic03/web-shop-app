const express = require('express');
const router = express.Router();
const ReportDAO = require('../dao/ReportDAO');
const UserDAO = require('../dao/UserDAO');
const ProductDAO = require('../dao/ProductDAO');

const reportDAO = new ReportDAO();
const userDAO = new UserDAO();
const productDAO = new ProductDAO();


// Dobijanje prodavaca od kojih je kupac kupovao
router.get('/sellers-for-report/:buyerId', (req, res) => {
  try {
    const buyerId = req.params.buyerId;
    console.log('=== GET /sellers-for-report za kupca:', buyerId, '===');
    const buyer = userDAO.getUser(buyerId);

    if (!buyer || buyer.role !== 'KUPAC') {
      return res.status(404).json({ error: 'Kupac nije pronađen' });
    }

    // Pronađi sve proizvode gde je buyerId jednak kupcu (uključujući obrisane)
    const allProducts = productDAO.findAllIncludingDeleted().filter(p => 
      String(p.buyerId) === String(buyerId)
    );
    console.log(`Ukupno proizvoda za kupca ${buyerId}:`, allProducts.length);

    // Filtriraj samo prodane proizvode
    const soldProducts = allProducts.filter(p => p.status === 'Prodato');
    console.log('Prodati proizvodi:', soldProducts.map(p => ({
      id: p.id, 
      name: p.name,
      sellerId: p.sellerId,
      status: p.status
    })));

    if (soldProducts.length === 0) {
      console.log('Nema prodatih proizvoda');
      return res.json([]);
    }

    // Dobavi sve postojeće prijave gde je ovaj kupac podneo prijavu (reportedBy='KUPAC')
    const allReports = reportDAO.getAllReports();
    const buyerReports = allReports.filter(r => 
      String(r.buyerId) === String(buyerId) && 
      r.reportedBy === 'KUPAC'
    );
    console.log(`Kupac ima ${buyerReports.length} postojećih prijava`);

    const sellerIds = [...new Set(soldProducts.map(p => p.sellerId))];
    console.log('Jedinstveni prodavci (sellerIds):', sellerIds);

    const sellers = sellerIds.map(sellerId => {
      const seller = userDAO.getUser(sellerId);
      if (!seller) {
        console.log(`Prodavac ${sellerId} ne postoji u bazi`);
        return null;
      }
      
      // Filtriraj proizvode za ovog prodavca
      const sellerProducts = soldProducts.filter(p => String(p.sellerId) === String(sellerId));

      const availableProducts = sellerProducts
        .map(p => {
          // Proveri da li postoji prijava za ovaj proizvod od ovog kupca
          const alreadyReported = buyerReports.some(r => 
            String(r.productId) === String(p.id) && 
            String(r.sellerId) === String(sellerId)
          );

          return {
            id: p.id,
            name: p.name,
            alreadyReported: alreadyReported
          };
        })
        .filter(p => !p.alreadyReported); 

      if (availableProducts.length === 0) {
        console.log(`Prodavac ${sellerId} NEĆE biti prikazan - svi proizvodi su već prijavljeni`);
        return null;
      }

      console.log(`Prodavac ${sellerId} ĆE biti prikazan sa ${availableProducts.length} proizvoda`);

      return {
        id: seller.id,
        name: seller.lastName || seller.firstName || seller.username,
        username: seller.username,
        products: availableProducts
      };
    }).filter(seller => seller !== null);

    console.log(`UKUPNO prodavaca koji će biti vraćeni: ${sellers.length}`);
    sellers.forEach(s => console.log(`  - Prodavac ${s.id} (${s.name}) sa ${s.products.length} proizvoda`));

    res.json(sellers);
  } catch (error) {
    console.error('Greška pri dobijanju prodavaca:', error);
    res.status(500).json({ error: 'Greška na serveru' });
  }
});

// Dobijanje kupaca kojima je prodavac prodao proizvode
router.get('/buyers-for-report/:sellerId', (req, res) => {
  try {
    const sellerId = req.params.sellerId;
    console.log('=== GET /buyers-for-report za prodavca:', sellerId, '===');
    const seller = userDAO.getUser(sellerId);

    if (!seller || seller.role !== 'PRODAVAC') {
      return res.status(404).json({ error: 'Prodavac nije pronađen' });
    }

    // Pronađi sve proizvode koje je prodavac prodao (uključujući obrisane)
    const allProducts = productDAO.findAllIncludingDeleted().filter(p => 
      String(p.sellerId) === String(sellerId)
    );
    console.log(`Ukupno proizvoda za prodavca ${sellerId}:`, allProducts.length);

    // Filtriraj samo prodane proizvode SA buyerId
    const soldProducts = allProducts.filter(p => p.status === 'Prodato' && p.buyerId);
    console.log('Prodati proizvodi:', soldProducts.map(p => ({
      id: p.id, 
      name: p.name, 
      buyerId: p.buyerId,
      status: p.status
    })));

    if (soldProducts.length === 0) {
      console.log('Nema prodatih proizvoda');
      return res.json([]);
    }

    const allReports = reportDAO.getAllReports();
    const sellerReports = allReports.filter(r => 
      String(r.sellerId) === String(sellerId) && 
      r.reportedBy === 'PRODAVAC'
    );
    console.log(`Prodavac ima ${sellerReports.length} postojećih prijava`);

    const buyerIds = [...new Set(soldProducts.map(p => p.buyerId))];
    console.log('Jedinstveni kupci (buyerIds):', buyerIds);

    const buyers = buyerIds.map(buyerId => {
      const buyer = userDAO.getUser(buyerId);
      if (!buyer) {
        console.log(`Kupac ${buyerId} ne postoji u bazi`);
        return null;
      }

      const buyerProducts = soldProducts.filter(p => String(p.buyerId) === String(buyerId));

      const availableProducts = buyerProducts
        .map(p => {
          const alreadyReported = sellerReports.some(r => 
            String(r.productId) === String(p.id) && 
            String(r.buyerId) === String(buyerId)
          );

          return {
            id: p.id,
            name: p.name,
            price: p.price,
            alreadyReported: alreadyReported
          };
        })
        .filter(p => !p.alreadyReported); 

      if (availableProducts.length === 0) {
        console.log(`Kupac ${buyerId} NEĆE biti prikazan - svi proizvodi su već prijavljeni`);
        return null;
      }

      console.log(`Kupac ${buyerId} ĆE biti prikazan sa ${availableProducts.length} proizvoda`);

      return {
        id: buyer.id,
        name: `${buyer.firstName} ${buyer.lastName}`.trim() || buyer.username,
        username: buyer.username,
        products: availableProducts
      };
    }).filter(buyer => buyer !== null);

    console.log(`UKUPNO kupaca koji će biti vraćeni: ${buyers.length}`);
    buyers.forEach(b => console.log(`  - Kupac ${b.id} (${b.name}) sa ${b.products.length} proizvoda`));

    res.json(buyers);
  } catch (error) {
    console.error('Greška pri dobijanju kupaca:', error);
    res.status(500).json({ error: 'Greška na serveru' });
  }
});


// Kreiranje nove prijave (kupac prijavljuje prodavca)
router.post('/reports', (req, res) => {
  try {
    const { buyerId, sellerId, productId, reason, description, images } = req.body;

    // Validacija
    const buyer = userDAO.getUser(buyerId);
    if (!buyer || buyer.role !== 'KUPAC') {
      return res.status(403).json({ error: 'Samo kupci mogu podnositi prijave' });
    }

    const seller = userDAO.getUser(sellerId);
    if (!seller || seller.role !== 'PRODAVAC') {
      return res.status(404).json({ error: 'Prodavac nije pronađen' });
    }

    const purchasedProducts = productDAO.findAllIncludingDeleted().filter(p => 
      String(p.buyerId) === String(buyerId) && 
      String(p.sellerId) === String(sellerId) &&
      p.status === 'Prodato'  // SAMO PRODATO
    );

    if (purchasedProducts.length === 0) {
      return res.status(403).json({ 
        error: 'Ne možete prijaviti ovog prodavca. Možete prijaviti samo prodavce od kojih ste uspešno kupili proizvode.' 
      });
    }

    if (productId) {
      const orderExists = purchasedProducts.some(p => String(p.id) === String(productId));
      if (!orderExists) {
        return res.status(400).json({ 
          error: 'Uneti ID proizvoda ne postoji u vašim uspešnim kupovinama od ovog prodavca' 
        });
      }

      const existingReport = reportDAO.getAllReports().find(r => 
        String(r.buyerId) === String(buyerId) && 
        String(r.productId) === String(productId) &&
        r.reportedBy === 'KUPAC'
      );

      if (existingReport) {
        return res.status(400).json({ 
          error: 'Već ste prijavili ovog prodavca za ovaj proizvod' 
        });
      }
    }

    const reportData = {
      buyerId,
      sellerId,
      productId,
      reason,
      description,
      images,
      reportedBy: 'KUPAC'
    };

    const newReport = reportDAO.createReport(reportData);

    console.log(`Kupac ${buyerId} uspešno prijavio prodavca ${sellerId} za proizvod ${productId}`);

    res.status(201).json({
      message: 'Prijava uspešno podneta',
      report: newReport
    });

  } catch (error) {
    console.error('Greška pri kreiranju prijave:', error);
    res.status(400).json({ error: error.message });
  }
});

// Kreiranje nove prijave (prodavac prijavljuje kupca)
router.post('/reports/seller', (req, res) => {
  try {
    const { buyerId, sellerId, productId, reason, description, images } = req.body;

    // Validacija
    const seller = userDAO.getUser(sellerId);
    if (!seller || seller.role !== 'PRODAVAC') {
      return res.status(403).json({ error: 'Samo prodavci mogu podnositi prijave' });
    }

    const buyer = userDAO.getUser(buyerId);
    if (!buyer || buyer.role !== 'KUPAC') {
      return res.status(404).json({ error: 'Kupac nije pronađen' });
    }

    // Provera - prodavac mora imati PRODATI proizvod ovom kupcu
    const soldProducts = productDAO.findAllIncludingDeleted().filter(p => 
      String(p.sellerId) === String(sellerId) && 
      String(p.buyerId) === String(buyerId) &&
      p.status === 'Prodato'
    );

    if (soldProducts.length === 0) {
      return res.status(403).json({ 
        error: 'Ne možete prijaviti ovog kupca. Možete prijaviti samo kupce kojima ste uspešno prodali proizvode.' 
      });
    }

    // Ako je productId specificiran, proveri da li taj proizvod postoji u listi prodatih
    if (productId) {
      const orderExists = soldProducts.some(p => String(p.id) === String(productId));
      if (!orderExists) {
        return res.status(400).json({ 
          error: 'Uneti ID proizvoda ne postoji u vašim prodajama ovom kupcu' 
        });
      }

      // Proveri da li već postoji prijava za ovaj proizvod od ovog prodavca
      const existingReport = reportDAO.getAllReports().find(r => 
        String(r.sellerId) === String(sellerId) && 
        String(r.productId) === String(productId) &&
        r.reportedBy === 'PRODAVAC'
      );

      if (existingReport) {
        return res.status(400).json({ 
          error: 'Već ste prijavili ovog kupca za ovaj proizvod' 
        });
      }
    }

    const reportData = {
      buyerId,
      sellerId,
      productId,
      reason,
      description,
      images,
      reportedBy: 'PRODAVAC'
    };

    const newReport = reportDAO.createReport(reportData);

    console.log(`Prodavac ${sellerId} uspešno prijavio kupca ${buyerId} za proizvod ${productId}`);

    res.status(201).json({
      message: 'Prijava uspešno podneta',
      report: newReport
    });

  } catch (error) {
    console.error('Greška pri kreiranju prijave:', error);
    res.status(400).json({ error: error.message });
  }
});

// Dobijanje svih prijava kupca
router.get('/reports/buyer/:buyerId', (req, res) => {
    try {
      const buyerId = req.params.buyerId;
      const reports = reportDAO.getReportsByBuyer(buyerId);
  
      // Dodaj informacije o prodavcu za svaku prijavu
      const reportsWithDetails = reports.map(report => {
        const seller = userDAO.getUser(report.sellerId);
        return {
          ...report,
          sellerName: seller ? `${seller.firstName} ${seller.lastName}`.trim() || seller.username : 'Nepoznat prodavac'
        };
      });
  
      res.json(reportsWithDetails);
    } catch (error) {
      console.error('Greška pri dobijanju prijava:', error);
      res.status(500).json({ error: 'Greška na serveru' });
    }
  });
  
  // 4. Dobijanje detalja pojedinačne prijave
  router.get('/reports/:id', (req, res) => {
    try {
      const report = reportDAO.getReport(req.params.id);
      
      if (!report) {
        return res.status(404).json({ error: 'Prijava nije pronađena' });
      }
  
      // Dodaj informacije o kupcu i prodavcu
      const buyer = userDAO.getUser(report.buyerId);
      const seller = userDAO.getUser(report.sellerId);
      const admin = report.adminId ? userDAO.getUser(report.adminId) : null;
  
      const reportWithDetails = {
        ...report,
        buyerName: buyer ? `${buyer.firstName} ${buyer.lastName}`.trim() || buyer.username : 'Nepoznat kupac',
        sellerName: seller ? `${seller.firstName} ${seller.lastName}`.trim() || seller.username : 'Nepoznat prodavac',
        adminName: admin ? `${admin.firstName} ${admin.lastName}`.trim() || admin.username : null
      };
  
      res.json(reportWithDetails);
    } catch (error) {
      console.error('Greška pri dobijanju prijave:', error);
      res.status(500).json({ error: 'Greška na serveru' });
    }
  });
  
  
  // Dobijanje prijava protiv prodavca
  router.get('/reports/seller/:sellerId', (req, res) => {
    try {
      const sellerId = req.params.sellerId;
      const reports = reportDAO.getReportsBySeller(sellerId);
  
      const reportsWithDetails = reports.map(report => {
        const buyer = userDAO.getUser(report.buyerId);
        return {
          ...report,
          buyerName: buyer ? `${buyer.firstName} ${buyer.lastName}`.trim() || buyer.username : 'Nepoznat kupac'
        };
      });
  
      res.json(reportsWithDetails);
    } catch (error) {
      console.error('Greška pri dobijanju prijava:', error);
      res.status(500).json({ error: 'Greška na serveru' });
    }
  });
  
  // Statistika prijava za prodavca
  router.get('/reports/seller/:sellerId/stats', (req, res) => {
    try {
      const sellerId = req.params.sellerId;
      const stats = reportDAO.getSellerReportStats(sellerId);
      res.json(stats);
    } catch (error) {
      console.error('Greška pri dobijanju statistike:', error);
      res.status(500).json({ error: 'Greška na serveru' });
    }
  });
  
  
  // Dobijanje svih prijava (sa filterima)
  router.get('/admin/reports', (req, res) => {
    try {
      const { status, sellerId, buyerId } = req.query;
      
      let reports = reportDAO.getAllReports();
  
      // Filtriranje
      if (status) {
        reports = reports.filter(r => r.status === status);
      }
      if (sellerId) {
        reports = reports.filter(r => r.sellerId === sellerId);
      }
      if (buyerId) {
        reports = reports.filter(r => r.buyerId === buyerId);
      }
  
      // Dodaj detalje o kupcima i prodavcima
      const reportsWithDetails = reports.map(report => {
        const buyer = userDAO.getUser(report.buyerId);
        const seller = userDAO.getUser(report.sellerId);
        return {
          ...report,
          buyerName: buyer ? `${buyer.firstName} ${buyer.lastName}`.trim() || buyer.username : 'Nepoznat kupac',
          sellerName: seller ? `${seller.firstName} ${seller.lastName}`.trim() || seller.username : 'Nepoznat prodavac'
        };
      });
  
      // Sortiraj po datumu (najnovije prvo)
      reportsWithDetails.sort((a, b) => 
        new Date(b.dateSubmitted) - new Date(a.dateSubmitted)
      );
  
      res.json(reportsWithDetails);
    } catch (error) {
      console.error('Greška pri dobijanju prijava:', error);
      res.status(500).json({ error: 'Greška na serveru' });
    }
  });
  
  // Ažuriranje statusa prijave 
  router.patch('/admin/reports/:id', (req, res) => {
    try {
      const { id } = req.params;
      const { status, adminNote } = req.body;
      const adminId = req.body.adminId; 
  
      const updatedReport = reportDAO.updateReportStatus(id, status, adminId, adminNote);
  
      res.json({
        message: 'Status prijave uspešno ažuriran',
        report: updatedReport
      });
    } catch (error) {
      console.error('Greška pri ažuriranju prijave:', error);
      res.status(400).json({ error: error.message });
    }
  });
  
  // Brisanje prijave
  router.delete('/admin/reports/:id', (req, res) => {
    try {
      const { id } = req.params;
      const success = reportDAO.deleteReport(id);
  
      if (success) {
        res.json({ message: 'Prijava uspešno obrisana' });
      } else {
        res.status(404).json({ error: 'Prijava nije pronađena' });
      }
    } catch (error) {
      console.error('Greška pri brisanju prijave:', error);
      res.status(500).json({ error: 'Greška na serveru' });
    }
  });
  
  router.get('/admin/reports/statistics/all', (req, res) => {
    try {
      const allReports = reportDAO.getAllReports();
      
      const stats = {
        total: allReports.length,
        byStatus: {
          na_cekanju: allReports.filter(r => r.status === 'na_cekanju').length,
          u_obradi: allReports.filter(r => r.status === 'u_obradi').length,
          reseno: allReports.filter(r => r.status === 'reseno').length,
          odbijeno: allReports.filter(r => r.status === 'odbijeno').length
        },
        byReason: {}
      };
  
      allReports.forEach(report => {
        stats.byReason[report.reason] = (stats.byReason[report.reason] || 0) + 1;
      });
  
      res.json(stats);
    } catch (error) {
      console.error('Greška pri dobijanju statistike:', error);
      res.status(500).json({ error: 'Greška na serveru' });
    }
  });
  
  module.exports = router;