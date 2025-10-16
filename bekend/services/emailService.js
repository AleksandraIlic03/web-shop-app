const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    console.log('   Inicijalizacija EmailService...');
    console.log('   EMAIL_USER:', process.env.EMAIL_USER ? 'Pronađen' : 'Nije pronađen');
    console.log('   EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? 'Pronađen' : 'Nije pronađen');
    
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASSWORD || 'your-app-password'
      }
    });
    
    console.log('EmailService inicijalizovan');
  }

  // Provera da li je email validan
  isValidEmail(email) {
    if (!email) return false;
    return true; // Dozvoljavamo sve email adrese
  }

  // Email za kupca kada kupi proizvod (fiksna cena)
  async sendPurchaseConfirmation(buyerEmail, buyerName, productName, price) {
    
    if (!this.isValidEmail(buyerEmail)) {
      return;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'webshop@example.com',
      to: buyerEmail,
      subject: 'Potvrda kupovine - WebShop',
      html: `
        <h2>Uspešna kupovina!</h2>
        <p>Poštovani/a ${buyerName},</p>
        <p>Uspešno ste kupili proizvod: <strong>${productName}</strong></p>
        <p>Cena: <strong>${price} RSD</strong></p>
        <p>Hvala vam na poverenju!</p>
        <br>
        <p>S poštovanjem,<br>WebShop Tim</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('❌ Greška pri slanju email-a kupcu:', error.message);
    }
  }

  // Email za prodavca kada proda proizvod (fiksna cena)
  async sendSaleNotification(sellerEmail, sellerName, productName, price, buyerName) {
    
    if (!this.isValidEmail(sellerEmail)) {
      return;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'webshop@example.com',
      to: sellerEmail,
      subject: 'Proizvod je prodat - WebShop',
      html: `
        <h2>Čestitamo, prodali ste proizvod!</h2>
        <p>Poštovani/a ${sellerName},</p>
        <p>Vaš proizvod <strong>${productName}</strong> je uspešno prodat!</p>
        <p>Cena: <strong>${price} RSD</strong></p>
        <p>Kupac: <strong>${buyerName}</strong></p>
        <br>
        <p>S poštovanjem,<br>WebShop Tim</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending sale notification email:', error);
    }
  }

  // Email za prodavca kada neko ponudi veću cenu na aukciji
  async sendNewBidNotification(sellerEmail, sellerName, productName, newPrice, bidderName) {
    
    if (!this.isValidEmail(sellerEmail)) {
      return;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'webshop@example.com',
      to: sellerEmail,
      subject: 'Nova ponuda na aukciji - WebShop',
      html: `
        <h2>Nova ponuda na vašoj aukciji!</h2>
        <p>Poštovani/a ${sellerName},</p>
        <p>Korisnik <strong>${bidderName}</strong> je ponudio veću cenu za vaš proizvod:</p>
        <p>Proizvod: <strong>${productName}</strong></p>
        <p>Nova ponuda: <strong>${newPrice} RSD</strong></p>
        <br>
        <p>Pratite aukciju na platformi!</p>
        <p>S poštovanjem,<br>WebShop Tim</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending new bid notification email:', error);
    }
  }

  // Email za prodavca kada kupac klikne "Kupi" (fiksna cena - čeka odobrenje)
  async sendPendingPurchaseNotification(sellerEmail, sellerName, productName, price, buyerName) {
    
    if (!this.isValidEmail(sellerEmail)) {
      return;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'webshop@example.com',
      to: sellerEmail,
      subject: 'Nova kupovina na čekanju - WebShop',
      html: `
        <h2>Nova kupovina čeka vaše odobrenje!</h2>
        <p>Poštovani/a ${sellerName},</p>
        <p>Kupac <strong>${buyerName}</strong> želi da kupi vaš proizvod:</p>
        <p>Proizvod: <strong>${productName}</strong></p>
        <p>Cena: <strong>${price} RSD</strong></p>
        <br>
        <p>Molimo vas da potvrdite ili odbijete kupovinu na platformi.</p>
        <p>S poštovanjem,<br>WebShop Tim</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending pending purchase notification email:', error);
    }
  }

  // Email za kupca kada završi aukciju kao pobednik
  async sendAuctionWinnerNotification(winnerEmail, winnerName, productName, finalPrice) {
    
    if (!this.isValidEmail(winnerEmail)) {
      return;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'webshop@example.com',
      to: winnerEmail,
      subject: 'Čestitamo, pobedili ste na aukciji! - WebShop',
      html: `
        <h2>Pobeda na aukciji!</h2>
        <p>Poštovani/a ${winnerName},</p>
        <p>Čestitamo! Pobedili ste na aukciji za proizvod: <strong>${productName}</strong></p>
        <p>Završna cena: <strong>${finalPrice} RSD</strong></p>
        <br>
        <p>Hvala vam na učešću!</p>
        <p>S poštovanjem,<br>WebShop Tim</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending auction winner notification email:', error);
    }
  }

  // Email za prodavca kada se aukcija završi
  async sendAuctionEndNotification(sellerEmail, sellerName, productName, finalPrice, winnerName) {
    
    if (!this.isValidEmail(sellerEmail)) {
      return;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'webshop@example.com',
      to: sellerEmail,
      subject: 'Aukcija je završena - WebShop',
      html: `
        <h2>Vaša aukcija je završena!</h2>
        <p>Poštovani/a ${sellerName},</p>
        <p>Aukcija za proizvod <strong>${productName}</strong> je uspešno završena.</p>
        <p>Završna cena: <strong>${finalPrice} RSD</strong></p>
        <p>Pobednik: <strong>${winnerName}</strong></p>
        <br>
        <p>S poštovanjem,<br>WebShop Tim</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending auction end notification email:', error);
    }
  }

  // Email za učesnike aukcije koji nisu pobedili
  async sendAuctionParticipantNotification(participantEmail, participantName, productName, finalPrice, winnerName) {
    
    if (!this.isValidEmail(participantEmail)) {
      return;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'webshop@example.com',
      to: participantEmail,
      subject: 'Aukcija je završena - WebShop',
      html: `
        <h2>Aukcija je završena</h2>
        <p>Poštovani/a ${participantName},</p>
        <p>Hvala vam što ste učestvovali u aukciji za proizvod: <strong>${productName}</strong></p>
        <p>Završna cena: <strong>${finalPrice} RSD</strong></p>
        <p>Pobednik aukcije: <strong>${winnerName}</strong></p>
        <br>
        <p>Nadamo se da ćete učestvovati u našim budućim aukcijama!</p>
        <p>S poštovanjem,<br>WebShop Tim</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending auction participant notification email:', error);
    }
  }

  // Email za prijavljenog korisnika kada admin prihvati prijavu (korisnik se blokira)
  async sendReportAcceptedNotification(reportedUserEmail, reportedUserName, reason, reporterName) {
    console.log(`📧 sendReportAcceptedNotification pozvan - reported user: ${reportedUserEmail}`);
    
    if (!this.isValidEmail(reportedUserEmail)) {
      return;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'webshop@example.com',
      to: reportedUserEmail,
      subject: 'Vaš nalog je blokiran - WebShop',
      html: `
        <h2>Obaveštenje o blokiranju naloga</h2>
        <p>Poštovani/a ${reportedUserName},</p>
        <p>Vaš nalog je blokiran zbog sledeće prijave:</p>
        <p><strong>Razlog:</strong> ${reason}</p>
        <p><strong>Prijavio/la:</strong> ${reporterName}</p>
        <br>
        <p>Vaši proizvodi su uklonjeni sa platforme.</p>
        <p>Za više informacija, molimo kontaktirajte podršku.</p>
        <p>S poštovanjem,<br>WebShop Tim</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending report accepted notification email:', error);
    }
  }

  // Email za korisnika koji je podneo prijavu - prijava prihvaćena
  async sendReportApprovedNotification(reporterEmail, reporterName, reportedUserName, reason) {
    
    if (!this.isValidEmail(reporterEmail)) {
      console.log(`   ⚠️ Email adresa nije validna ili je test adresa - preskačem slanje`);
      return;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'webshop@example.com',
      to: reporterEmail,
      subject: 'Vaša prijava je prihvaćena - WebShop',
      html: `
        <h2>Prijava prihvaćena</h2>
        <p>Poštovani/a ${reporterName},</p>
        <p>Vaša prijava protiv korisnika <strong>${reportedUserName}</strong> je prihvaćena.</p>
        <p><strong>Razlog prijave:</strong> ${reason}</p>
        <br>
        <p>Korisnik je blokiran i njegovi proizvodi su uklonjeni.</p>
        <p>Hvala vam što pomažete da naša platforma bude bezbedna.</p>
        <p>S poštovanjem,<br>WebShop Tim</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending report approved notification email:', error);
    }
  }

  // Email za korisnika koji je podneo prijavu - prijava odbijena
  async sendReportRejectedNotification(reporterEmail, reporterName, reportedUserName, reason, rejectionReason) {
    
    if (!this.isValidEmail(reporterEmail)) {
      return;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'webshop@example.com',
      to: reporterEmail,
      subject: 'Vaša prijava je odbijena - WebShop',
      html: `
        <h2>Prijava odbijena</h2>
        <p>Poštovani/a ${reporterName},</p>
        <p>Vaša prijava protiv korisnika <strong>${reportedUserName}</strong> je odbijena.</p>
        <p><strong>Razlog prijave:</strong> ${reason}</p>
        <p><strong>Razlog odbijanja:</strong> ${rejectionReason}</p>
        <br>
        <p>Ako smatrate da je došlo do greške, molimo kontaktirajte podršku.</p>
        <p>S poštovanjem,<br>WebShop Tim</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending report rejected notification email:', error);
    }
  }
}

module.exports = new EmailService();
