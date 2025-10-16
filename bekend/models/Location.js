class Location {
  constructor(latitude, longitude, address, city, postalCode) {
    this.latitude = latitude;
    this.longitude = longitude;
    this.address = address;
    this.city = city;
    this.postalCode = postalCode;
  }

  // Validacija lokacije
  isValid() {
    return (
      this.latitude !== null && 
      this.latitude !== undefined &&
      this.longitude !== null && 
      this.longitude !== undefined &&
      !isNaN(this.latitude) && 
      !isNaN(this.longitude) &&
      this.latitude >= -90 && 
      this.latitude <= 90 &&
      this.longitude >= -180 && 
      this.longitude <= 180
    );
  }

  toFileFormat() {
    return `${this.latitude || ""}|${this.longitude || ""}|${this.address || ""}|${this.city || ""}|${this.postalCode || ""}`;
  }

  static fromFileFormat(locationString) {
    if (!locationString || locationString.trim() === "") {
      return null;
    }

    const parts = locationString.split('|');
    
    if (parts.length < 5) {
      return null;
    }

    const latitude = parts[0] ? parseFloat(parts[0]) : null;
    const longitude = parts[1] ? parseFloat(parts[1]) : null;
    const address = parts[2] || null;
    const city = parts[3] || null;
    const postalCode = parts[4] || null;

    return new Location(latitude, longitude, address, city, postalCode);
  }

  toJSON() {
    return {
      latitude: this.latitude,
      longitude: this.longitude,
      address: this.address,
      city: this.city,
      postalCode: this.postalCode
    };
  }

  static fromObject(obj) {
    if (!obj) return null;

    return new Location(
      obj.latitude,
      obj.longitude,
      obj.address,
      obj.city,
      obj.postalCode
    );
  }

  // Formatiraj adresu za prikaz
  getFullAddress() {
    const parts = [];
    
    if (this.address) parts.push(this.address);
    if (this.city) parts.push(this.city);
    if (this.postalCode) parts.push(this.postalCode);

    return parts.length > 0 ? parts.join(', ') : 'Nepoznata lokacija';
  }

  getCoordinatesString() {
    if (!this.isValid()) return 'Nepoznate koordinate';
    return `${this.latitude.toFixed(6)}, ${this.longitude.toFixed(6)}`;
  }

  equals(otherLocation, tolerance = 0.0001) {
    if (!(otherLocation instanceof Location)) return false;

    return (
      Math.abs(this.latitude - otherLocation.latitude) < tolerance &&
      Math.abs(this.longitude - otherLocation.longitude) < tolerance
    );
  }

  distanceTo(otherLocation) {
    if (!(otherLocation instanceof Location)) return null;
    if (!this.isValid() || !otherLocation.isValid()) return null;

    const R = 6371; 
    const dLat = this.toRadians(otherLocation.latitude - this.latitude);
    const dLon = this.toRadians(otherLocation.longitude - this.longitude);

    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(this.latitude)) * 
      Math.cos(this.toRadians(otherLocation.latitude)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; 

    return distance;
  }

  toRadians(degrees) {
    return degrees * (Math.PI / 180);
  }

  toString() {
    return `Location(${this.getCoordinatesString()}) - ${this.getFullAddress()}`;
  }
}

module.exports = Location;
