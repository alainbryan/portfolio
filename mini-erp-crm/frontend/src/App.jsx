import React, { useEffect, useRef, useState } from "react";
import { getItems, createItem, login } from "./api";

export default function App() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");

  const [password, setPassword] = useState("");
  const [isLogged, setIsLogged] = useState(!!localStorage.getItem("token"));

  // message + type pour annoncer correctement
  const [msg, setMsg] = useState({ text: "", type: "info" }); // type: info|success|error
  const [isLoading, setIsLoading] = useState(false);

  // refs pour gérer le focus
  const messageRef = useRef(null);
  const nameInputRef = useRef(null);
  const passwordInputRef = useRef(null);

  async function load() {
    const data = await getItems();
    setItems(data);
  }

  useEffect(() => {
    load();
  }, []);

  function setMessage(text, type = "info") {
    setMsg({ text, type });
    // On met le focus sur le message si erreur (utile lecteur écran + clavier)
    if (type === "error") {
      // petit timeout pour laisser React rendre le message
      setTimeout(() => messageRef.current?.focus(), 0);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setMessage("");
    setIsLoading(true);

    try {
      await login(password);
      setIsLogged(true);
      setPassword("");
      setMessage("Connecté ✅", "success");

      // Focus directement sur le champ "Nom" après login
      setTimeout(() => nameInputRef.current?.focus(), 0);
    } catch (err) {
      setMessage(err.message || "Connexion impossible", "error");
      setTimeout(() => passwordInputRef.current?.focus(), 0);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    setMessage("");
    setIsLoading(true);

    try {
      await createItem(name);
      setName("");
      await load();
      setMessage("Ajouté ✅", "success");

      // Focus revient sur l’input "Nom" pour enchaîner au clavier
      setTimeout(() => nameInputRef.current?.focus(), 0);
    } catch (err) {
      setMessage(err.message || "Impossible d’ajouter", "error");
      setTimeout(() => nameInputRef.current?.focus(), 0);
    } finally {
      setIsLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setIsLogged(false);
    setMessage("Déconnecté ✅", "success");

    // Focus sur le champ password quand on revient au login
    setTimeout(() => passwordInputRef.current?.focus(), 0);
  }

  // Pour donner une couleur/état accessible sans dépendre uniquement de la couleur
  const messageRole = msg.type === "error" ? "alert" : "status";
  const ariaLive = msg.type === "error" ? "assertive" : "polite";

 return (
  <div className="app-container">
  <main id="contenu" className="card">
    <a href="#contenu" className="skip-link">
      Aller au contenu principal
    </a>
      <header>
        <h1>Mini ERP CRM</h1>
        <p id="app-desc">
          Gestion très simple de matériels : liste + ajout. Version accessible (clavier & lecteur d’écran).
        </p>
      </header>

      {/* Zone messages: annoncée au lecteur d’écran */}
      {msg.text ? (
  <p
    ref={messageRef}
    tabIndex={-1}
    role={messageRole}
    aria-live={ariaLive}
    style={{
      padding: 12,
      borderRadius: 8,
      marginTop: 12,
      background:
        msg.type === "error"
          ? "#ffe5e5"
          : msg.type === "success"
          ? "#e6ffe6"
          : "#f2f2f2",
      border:
        msg.type === "error"
          ? "2px solid #cc0000"
          : msg.type === "success"
          ? "2px solid #008000"
          : "1px solid #ccc",
    }}
  >
    {msg.text}
  </p>
) : null}


      <section aria-labelledby="auth-title" style={{ marginTop: 16 }}>
        {!isLogged ? (
          <>
            <h2 id="auth-title">Connexion</h2>

            <form onSubmit={handleLogin} aria-describedby="login-help">
              <p id="login-help">
                Entrer le mot de passe admin pour obtenir le droit d’ajouter des matériels.
              </p>

              <div style={{ marginTop: 8 }}>
                <label htmlFor="password">Mot de passe</label>
                <br />
                <input
                  ref={passwordInputRef}
                  id="password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  aria-required="true"
                  autoComplete="current-password"
                />
              </div>

              <div style={{ marginTop: 12 }}>
                <button type="submit" disabled={isLoading}>
                  {isLoading ? "Connexion..." : "Se connecter"}
                </button>
              </div>
            </form>
          </>
        ) : (
          <>
            <h2 id="auth-title">Ajout</h2>

            <button type="button" onClick={handleLogout}>
              Se déconnecter
            </button>

            <form onSubmit={handleCreate} aria-describedby="create-help" style={{ marginTop: 12 }}>
              <p id="create-help">
                Champ obligatoire. Exemple : PC-018. Caractères autorisés : lettres, chiffres, espace, tiret, underscore.
              </p>

              <div style={{ marginTop: 8 }}>
                <label htmlFor="name">Nom du matériel</label>
                <br />
                <input
                  ref={nameInputRef}
                  id="name"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  aria-required="true"
                  minLength={2}
                  maxLength={100}
                  autoComplete="off"
                />
              </div>

              <div style={{ marginTop: 12 }}>
                <button type="submit" disabled={isLoading}>
                  {isLoading ? "Ajout..." : "Ajouter"}
                </button>
              </div>
            </form>
          </>
        )}
      </section>

      <section aria-labelledby="list-title" style={{ marginTop: 24 }}>
        <h2 id="list-title">Liste des matériels</h2>
        <p aria-live="polite">
          {items.length} élément{items.length > 1 ? "s" : ""}
        </p>

        {items.length === 0 ? (
          <p>Aucun matériel pour le moment.</p>
        ) : (
          <ul>
            {items.map((it) => (
              <li key={it.id}>
                <strong>{it.name}</strong>{" "}
                <span style={{ opacity: 0.8 }}>
                  (id {it.id})
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
    </div>
  );
}






