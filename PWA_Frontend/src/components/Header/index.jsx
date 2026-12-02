import { useContext, useEffect, useState } from "react";
import { Navbar, NavbarBrand } from "reactstrap";
import styles from "./styles.module.scss";
import logo from "./logo.png";
import { UsersContext } from "../../contexts/UsersProvider";
import { me, logout } from "../../services/api/auth";
import { notifyAuthChange } from "../../services/api/config";

const Header = () => {
  const { countUsers } = useContext(UsersContext);
  // null = sem login; array = scopes do utilizador com login
  const [roles, setRoles] = useState(null);

  useEffect(() => {
    let active = true;
    const check = () => {
      me()
        .then((r) => active && setRoles(r.auth ? r.decoded || [] : null))
        .catch(() => active && setRoles(null));
    };

    check();
    window.addEventListener("auth-changed", check);
    return () => {
      active = false;
      window.removeEventListener("auth-changed", check);
    };
  }, []);

  const handleLogout = (event) => {
    event.preventDefault();
    logout().finally(() => {
      setRoles(null);
      notifyAuthChange();
      window.location.href = "/";
    });
  };

  const area = roles && roles.includes("admin") ? "/admin" : "/user";

  return (
    <div className={styles.header}>
      <div className={styles.logo}>
        <img className={styles.img} src={logo} alt="Logo" />
        <h1>PWA</h1>
      </div>
      {countUsers !== 0 && (
        <div className={styles.counts}>Users: {countUsers}</div>
      )}
      <Navbar pills={true} container={false} className={styles.navBar}>
        {roles ? (
          <>
            <NavbarBrand className={styles.link} href={area}>
              {roles.includes("admin") ? "Admin" : "My Area"}
            </NavbarBrand>
            <NavbarBrand href="/" onClick={handleLogout}>
              Logout
            </NavbarBrand>
          </>
        ) : (
          <>
            <NavbarBrand className={styles.link} href="/">
              Login
            </NavbarBrand>
            <NavbarBrand href="/register">Register</NavbarBrand>
          </>
        )}
      </Navbar>
    </div>
  );
};

export default Header;
