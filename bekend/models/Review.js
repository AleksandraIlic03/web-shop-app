class Review {
    constructor(id, ocena, komentar, korisnikDaoRecenziju, korisnikDobioRecenziju, proizvodId, tipRecenzije) {
        this.id = id;
        this.ocena = ocena;
        this.komentar = komentar;
        this.datumRecenzije = new Date().toISOString();
        this.korisnikDaoRecenziju = korisnikDaoRecenziju;
        this.korisnikDobioRecenziju = korisnikDobioRecenziju;
        this.proizvodId = proizvodId;
        this.tipRecenzije = tipRecenzije; 
    }
}

module.exports = Review;