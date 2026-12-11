import { Link } from "react-router";
import { button } from "./styles.js";

/**
 * One button look for three kinds of element:
 *   <Button to="/quote">      → a router link (another page on this site)
 *   <Button href="tel:…">     → a plain link (phone, email, other sites)
 *   <Button onClick={…}>      → a real <button> (actions, form submit)
 */
export default function Button({ to, href, variant, size, full, className = "", children, ...rest }) {
  const classes = `${button({ variant, size, full })} ${className}`.trim();
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  );
}
