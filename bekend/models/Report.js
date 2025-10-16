class Report {
    constructor(
      id,
      buyerId,
      sellerId,
      productId,
      reason,
      description,
      status,
      dateSubmitted,
      dateProcessed,
      adminId,
      adminNote,
      images,
      reportedBy  // "KUPAC" ili "PRODAVAC" - ko je podneo prijavu
    ) {
      this.id = id;
      this.buyerId = buyerId;
      this.sellerId = sellerId;
      this.productId = productId || null;
      this.reason = reason;
      this.description = description;
      this.status = status || 'na_cekanju'; // na_cekanju, u_obradi, reseno, odbijeno
      this.dateSubmitted = dateSubmitted || new Date().toISOString();
      this.dateProcessed = dateProcessed || null;
      this.adminId = adminId || null;
      this.adminNote = adminNote || null;
      this.images = images || [];
      this.reportedBy = reportedBy || 'KUPAC'; // Default: kupac prijavljuje prodavca
    }
  
    static validateReport(data) {
      if (!data.buyerId) {
        throw new Error("ID kupca je obavezan");
      }
      if (!data.sellerId) {
        throw new Error("ID prodavca je obavezan");
      }
      if (!data.reason) {
        throw new Error("Razlog prijave je obavezan");
      }
      if (!data.description || data.description.trim().length < 20) {
        throw new Error("Opis mora sadržati najmanje 20 karaktera");
      }
    }
  
    toFileFormat() {
      return [
        this.id,
        this.buyerId,
        this.sellerId,
        this.productId || "",
        this.reason,
        this.description.replace(/;/g, ',').replace(/\n/g, ' '),
        this.status,
        this.dateSubmitted,
        this.dateProcessed || "",
        this.adminId || "",
        this.adminNote ? this.adminNote.replace(/;/g, ',').replace(/\n/g, ' ') : "",
        this.images.join('|'),
        this.reportedBy || "KUPAC"
      ].join(';');
    }
  
    static fromFileFormat(line) {
      const parts = line.split(';');
      if (parts.length < 12) return null;
  
      return new Report(
        parts[0],  // id
        parts[1],  // buyerId
        parts[2],  // sellerId
        parts[3] || null,  // productId
        parts[4],  // reason
        parts[5],  // description
        parts[6],  // status
        parts[7],  // dateSubmitted
        parts[8] || null,  // dateProcessed
        parts[9] || null,  // adminId
        parts[10] || null, // adminNote
        parts[11] ? parts[11].split('|') : [],  // images
        parts[12] || "KUPAC"  // reportedBy
      );
    }
  }
  
  module.exports = Report;