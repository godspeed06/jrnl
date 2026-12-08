import { Link } from "../router.jsx";

const NAV = [
  { to: "/", label: "Field Book" },
  { to: "/hikes", label: "My hikes" },
  { to: "/broadcasts", label: "Broadcasts" },
];

export default function Header({ user, path, onSignOut }) {
  return (
    <header className="site-header">
      <Link className="brand" to="/">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="26" height="26">
            <path d="M4 24l7.5-11 4.8 6.4 3.2-4L28 24z" fill="currentColor" />
          </svg>
        </span>
        <span className="brand-name">Trail Journal</span>
      </Link>

      <nav className="site-nav" aria-label="Pages">
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={path === item.to ? "nav-link is-active" : "nav-link"}
            aria-current={path === item.to ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {user ? (
        <div className="user-chip">
          <Avatar user={user} />
          <span className="user-name">{user.name}</span>
          <button type="button" className="link-button" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      ) : (
        <Link className="header-hint" to="/hikes">
          Sign in to add a hike
        </Link>
      )}
    </header>
  );
}

export function Avatar({ user, size = 32 }) {
  const initials = (user.name || "?")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  if (user.picture) {
    return (
      <img
        className="avatar"
        src={user.picture}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <span className="avatar avatar-fallback" style={{ width: size, height: size }}>
      {initials}
    </span>
  );
}
