import { useEffect, useRef, useState } from "react";

const GIS_SRC = "https://accounts.google.com/gsi/client";

function loadGoogleScript() {
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GIS_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("unavailable")));
      return;
    }
    const script = document.createElement("script");
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("unavailable"));
    document.head.appendChild(script);
  });
}

/**
 * Renders Google's official "Sign in with Google" button. The button hands us
 * an ID token, which the API verifies before creating a session.
 */
export default function GoogleSignIn({ clientId, onCredential }) {
  const holder = useRef(null);
  const [status, setStatus] = useState(clientId ? "loading" : "unconfigured");

  useEffect(() => {
    if (!clientId) {
      setStatus("unconfigured");
      return;
    }

    let cancelled = false;
    loadGoogleScript()
      .then(() => {
        if (cancelled || !holder.current) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (response?.credential) onCredential(response.credential);
          },
        });
        window.google.accounts.id.renderButton(holder.current, {
          theme: "filled_black",
          size: "large",
          shape: "pill",
          text: "continue_with",
          logo_alignment: "left",
          width: 280,
        });
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("unavailable");
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, onCredential]);

  return (
    <div className="google-signin">
      <div ref={holder} className="google-button" />
      {status === "unavailable" ? (
        <p className="form-note">
          Google sign-in couldn&apos;t load. Check your connection and reload.
        </p>
      ) : null}
      {status === "unconfigured" ? (
        <p className="form-note">
          Google sign-in isn&apos;t configured yet — add a client ID to enable it.
        </p>
      ) : null}
    </div>
  );
}
