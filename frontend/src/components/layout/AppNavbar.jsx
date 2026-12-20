import { useState } from "react";
import { NavLink, useLocation } from "react-router";
import { IoClose, IoMenu } from "react-icons/io5";
import tokenService from "../../utils/token.service";
import Dropdown from "../ui/Dropdown";
import FlowerLogo from "../ui/logos/FlowerLogo";
import styles from "./AppNavbar.module.css";
import { useThemeEdition } from "../../app/EditionThemeContext";

function NavItem({ to, end, children }) {
  return (
    <li>
      <NavLink to={to} end={end} className={styles.link}>
        {children}
      </NavLink>
    </li>
  );
}

export default function AppNavbar() {
  const themeEdition = useThemeEdition();
  const user = tokenService.getUser();
  const isStaff = Boolean(user?.roles.includes("staff"));
  const username = [user?.name, user?.surname].filter(Boolean).join(" ");

  const location = useLocation();
  const [menuOpenAtPath, setMenuOpenAtPath] = useState(null);
  const isMenuOpen = menuOpenAtPath === location.pathname;

  const toggleMenu = () => {
    setMenuOpenAtPath(isMenuOpen ? null : location.pathname);
  };

  return (
    <header className={styles.navbar}>
      <NavLink to="/" className={styles.brand}>
        <FlowerLogo className={styles.brandLogo} />
        AppSciArt
      </NavLink>
      {themeEdition && (
        <span className={styles.editionBadge}>{themeEdition.name}</span>
      )}

      <button
        type="button"
        className={styles.menuButton}
        aria-expanded={isMenuOpen}
        aria-controls="main-navigation"
        onClick={toggleMenu}
      >
        {isMenuOpen ? (
          <IoClose aria-hidden="true" />
        ) : (
          <IoMenu aria-hidden="true" />
        )}
        <span className="visually-hidden">Menu</span>
      </button>

      <nav
        id="main-navigation"
        aria-label="Main"
        className={[styles.menu, isMenuOpen ? styles.menuOpen : ""].join(" ")}
      >
        <ul className={styles.links}>
          <NavItem to="/" end>
            Home
          </NavItem>
          <li>
            <Dropdown title="Collections">
              <NavLink to="/seeds">Seeds</NavLink>
              <NavLink to="/flowers">Flowers</NavLink>
              <NavLink to="/fruits">Fruits</NavLink>
            </Dropdown>
          </li>
          <NavItem to="/hackathons">Hackathons</NavItem>
          <NavItem to="/editions">Editions</NavItem>
          {isStaff && (
            <li>
              <Dropdown title="Users">
                <NavLink to="/users/scientists">Scientists</NavLink>
              </Dropdown>
            </li>
          )}
        </ul>

        <ul className={styles.links}>
          <NavItem to="/about-the-hackathon">Our format</NavItem>
          {user ? (
            <NavItem to="/profile">{username}</NavItem>
          ) : (
            <>
              <NavItem to="/signin">Log in</NavItem>
              <NavItem to="/signup">Register</NavItem>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}
