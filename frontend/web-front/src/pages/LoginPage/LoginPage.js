import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./LoginPage.css";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [role, setRole] = useState("buyer");

  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const [usernameTimer, setUsernameTimer] = useState(null);
  const [emailTimer, setEmailTimer] = useState(null);
  const [phoneTimer, setPhoneTimer] = useState(null);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Korisničko ime i lozinka su obavezni");
      return;
    }

    try {
      const res = await axios.post("http://localhost:3000/user/login", {
        username,
        password,
      });

      const user = res.data;
      localStorage.setItem("currentUser", JSON.stringify(user));

      if (user.role === "ADMINISTRATOR") {
        navigate("/admin");
      } else {
        navigate("/products");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Neispravno korisničko ime ili lozinka");
    }
  };

  const handleUsernameChange = (e) => {
    const value = e.target.value;
    setUsername(value);

    if (usernameTimer) clearTimeout(usernameTimer);

    if (!value) {
      setUsernameError("");
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await axios.get(`http://localhost:3000/user/check-username/${encodeURIComponent(value)}`);
        if (res.data.exists) {
          setUsernameError("Korisničko ime već postoji");
        } else {
          setUsernameError("");
        }
      } catch (err) {
      }
    }, 500);

    setUsernameTimer(timer);
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);

    if (emailTimer) clearTimeout(emailTimer);

    if (!value) {
      setEmailError("");
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await axios.get(`http://localhost:3000/user/check-email/${encodeURIComponent(value)}`);
        if (res.data.exists) {
          setEmailError("Email adresa već postoji");
        } else {
          setEmailError("");
        }
      } catch (err) {
      }
    }, 500);

    setEmailTimer(timer);
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    setPhoneNumber(value);

    if (phoneTimer) clearTimeout(phoneTimer);

    if (!value) {
      setPhoneError("");
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await axios.get(`http://localhost:3000/user/check-phone/${encodeURIComponent(value)}`);
        if (res.data.exists) {
          setPhoneError("Broj telefona već postoji");
        } else {
          setPhoneError("");
        }
      } catch (err) {
      }
    }, 500);

    setPhoneTimer(timer);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!username || !password || !email || !firstName || !lastName || !phoneNumber) {
      setError("Sva polja su obavezna");
      return;
    }

    if (password !== confirmPassword) {
      setError("Lozinke se ne podudaraju");
      return;
    }

    if (usernameError || emailError || phoneError) {
      setError("Molimo ispravite greške u formularu");
      return;
    }

    try {
      await axios.post("http://localhost:3000/user/register", {
        username,
        password,
        email,
        firstName,
        lastName,
        phoneNumber,
        role,
      });

      setIsLogin(true);
      setError("");
      resetForm();
      setError("Uspešno ste se registrovali. Molimo prijavite se.");
    } catch (err) {
      setError(err.response?.data?.message || "Došlo je do greške prilikom registracije");
    }
  };

  const resetForm = () => {
    setUsername("");
    setPassword("");
    setEmail("");
    setConfirmPassword("");
    setFirstName("");
    setLastName("");
    setPhoneNumber("");
    setRole("buyer");
    setUsernameError("");
    setEmailError("");
    setPhoneError("");
  };

  const toggleForm = () => {
    setIsLogin(!isLogin);
    setError("");
    resetForm();
  };

  useEffect(() => {
    return () => {
      if (usernameTimer) clearTimeout(usernameTimer);
      if (emailTimer) clearTimeout(emailTimer);
      if (phoneTimer) clearTimeout(phoneTimer);
    };
  }, [usernameTimer, emailTimer, phoneTimer]);

  return (
    <div className="login-page">
      <div className={`login-container ${isLogin ? "" : "register-container"}`}>
        <h1>{isLogin ? "Prijava" : "Registracija"}</h1>

        {isLogin ? (
          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label>Korisničko ime:</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Unesite korisničko ime"
              />
            </div>
            <div className="form-group">
              <label>Lozinka:</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Unesite lozinku"
              />
            </div>
            {error && <div className="error">{error}</div>}
            <button type="submit" className="login-button">Prijavi se</button>
            <div className="register-prompt">
              Nemate nalog? <button type="button" onClick={toggleForm} className="toggle-button">Registruj se</button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="register-form">
            <div className="form-row">
              <div className="form-group form-group-role">
                <label>Uloga:</label>
                <div className="role-selection">
                  <label>
                    <input
                      type="radio"
                      name="role"
                      value="buyer"
                      checked={role === "buyer"}
                      onChange={() => setRole("buyer")}
                    />
                    Kupac
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="role"
                      value="seller"
                      checked={role === "seller"}
                      onChange={() => setRole("seller")}
                    />
                    Prodavac
                  </label>
                </div>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Ime:</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Ime"
                />
              </div>

              <div className="form-group">
                <label>Prezime:</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Prezime"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Korisničko ime:</label>
                <input
                  type="text"
                  value={username}
                  onChange={handleUsernameChange}
                  placeholder="Korisničko ime"
                  className={usernameError ? "input-error" : ""}
                />
                {usernameError && <div className="field-error">{usernameError}</div>}
              </div>

              <div className="form-group">
                <label>Broj telefona:</label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={handlePhoneChange}
                  placeholder="Telefon"
                />
                {phoneError && <div className="field-error">{phoneError}</div>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Lozinka:</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Lozinka"
                />
              </div>

              <div className="form-group">
                <label>Potvrdi lozinku:</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Potvrda lozinke"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group form-group-email">
                <label>Email:</label>
                <input
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  placeholder="Email adresa"
                  className={emailError ? "input-error" : ""}
                />
                {emailError && <div className="field-error">{emailError}</div>}
              </div>
            </div>

            {error && <div className="error">{error}</div>}

            <div className="button-group">
              <button type="submit" className="register-button">Registruj se</button>
              <div className="login-prompt">
                Već imate nalog? <button type="button" onClick={toggleForm} className="toggle-button">Prijavi se</button>
              </div>
            </div>
          </form>
        )}

        <button 
          className="back-button"
          onClick={() => navigate("/")}
        >
          Nazad
        </button>
      </div>
    </div>
  );
}