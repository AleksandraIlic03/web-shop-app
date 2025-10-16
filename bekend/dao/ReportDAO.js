const fs = require('fs');
const path = require('path');
const Report = require('../models/Report');

function ensureDirectoryExists(directory) {
  if (!fs.existsSync(directory)){
    fs.mkdirSync(directory, { recursive: true });
  }
}

class ReportDAO {
  constructor() {
    this.filePath = path.join(__dirname, '../data/reports.txt');
    this.imagesDir = path.join(__dirname, '../data/reportImages');
    this.reports = {};
    
    ensureDirectoryExists(this.imagesDir);
    ensureDirectoryExists(path.join(__dirname, '../data'));
    
    this.loadReports();
  }

  loadReports() {
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, '');
      return;
    }

    const lines = fs.readFileSync(this.filePath, 'utf-8').split('\n');
    
    for (let line of lines) {
      line = line.trim();
      if (!line) continue;

      try {
        const report = Report.fromFileFormat(line);
        if (report) {
          this.reports[report.id] = report;
        }
      } catch (error) {
        console.error('Greška pri učitavanju prijave:', error);
      }
    }
  }

  saveReports() {
    const lines = Object.values(this.reports).map(report => 
      report.toFileFormat()
    );
    
    try {
      fs.writeFileSync(this.filePath, lines.join('\n'));
    } catch (error) {
      console.error('Greška pri čuvanju prijava:', error);
      throw new Error('Greška pri čuvanju prijava');
    }
  }


  saveReportImage(reportId, imageData, index) {
    if (!imageData || !imageData.startsWith('data:image')) {
      return null;
    }

    try {
      const matches = imageData.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        return null;
      }

      const base64Data = matches[2];
      const imageBuffer = Buffer.from(base64Data, 'base64');
      
      const imageName = `report_${reportId}_${index}_${Date.now()}.jpg`;
      const imagePath = path.join(this.imagesDir, imageName);
      
      fs.writeFileSync(imagePath, imageBuffer);
      
      return `data/reportImages/${imageName}`;
    } catch (error) {
      console.error('Greška pri čuvanju slike:', error);
      return null;
    }
  }

  getNextId() {
    const ids = Object.keys(this.reports).map(id => parseInt(id));
    return ids.length > 0 ? Math.max(...ids) + 1 : 1;
  }

  createReport(reportData) {
    // Validacija
    Report.validateReport(reportData);

    const nextId = this.getNextId().toString();
    
    // Čuvanje slika ako postoje
    const savedImages = [];
    if (reportData.images && Array.isArray(reportData.images)) {
      reportData.images.forEach((imageData, index) => {
        if (imageData.startsWith('data:image')) {
          const savedPath = this.saveReportImage(nextId, imageData, index);
          if (savedPath) {
            savedImages.push(savedPath);
          }
        }
      });
    }

    const newReport = new Report(
      nextId,
      reportData.buyerId,
      reportData.sellerId,
      reportData.productId,
      reportData.reason,
      reportData.description,
      'na_cekanju',
      new Date().toISOString(),
      null,
      null,
      null,
      savedImages,
      reportData.reportedBy 
    );

    this.reports[nextId] = newReport;
    this.saveReports();

    return newReport;
  }

  getReport(id) {
    return this.reports[id] || null;
  }

  getAllReports() {
    return Object.values(this.reports);
  }

  getReportsByBuyer(buyerId) {
    return Object.values(this.reports).filter(report => 
      report.buyerId === buyerId
    );
  }

  getReportsBySeller(sellerId) {
    return Object.values(this.reports).filter(report => 
      report.sellerId === sellerId
    );
  }

  getReportsByStatus(status) {
    return Object.values(this.reports).filter(report => 
      report.status === status
    );
  }

  updateReportStatus(id, status, adminId, adminNote) {
    const report = this.reports[id];
    if (!report) {
      throw new Error('Prijava nije pronađena');
    }

    const validStatuses = ['na_cekanju', 'u_obradi', 'reseno', 'odbijeno'];
    if (!validStatuses.includes(status)) {
      throw new Error('Nevažeći status');
    }

    report.status = status;
    report.dateProcessed = new Date().toISOString();
    
    if (adminId) {
      report.adminId = adminId;
    }
    
    if (adminNote) {
      report.adminNote = adminNote;
    }

    this.saveReports();
    return report;
  }

  deleteReport(id) {
    if (!this.reports[id]) {
      return false;
    }

    const report = this.reports[id];
    if (report.images && report.images.length > 0) {
      report.images.forEach(imagePath => {
        const fullPath = path.join(__dirname, '..', imagePath);
        if (fs.existsSync(fullPath)) {
          try {
            fs.unlinkSync(fullPath);
          } catch (error) {
            console.error('Greška pri brisanju slike:', error);
          }
        }
      });
    }

    delete this.reports[id];
    this.saveReports();
    return true;
  }

  getSellerReportStats(sellerId) {
    const sellerReports = this.getReportsBySeller(sellerId);
    
    return {
      total: sellerReports.length,
      pending: sellerReports.filter(r => r.status === 'na_cekanju').length,
      processing: sellerReports.filter(r => r.status === 'u_obradi').length,
      resolved: sellerReports.filter(r => r.status === 'reseno').length,
      rejected: sellerReports.filter(r => r.status === 'odbijeno').length
    };
  }
}

module.exports = ReportDAO;