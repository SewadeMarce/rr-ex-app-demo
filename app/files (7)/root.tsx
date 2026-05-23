import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

// Le root.tsx est le layout racine (équivalent de l'ancien root.tsx de Remix)
export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
        <Meta />
        <Links />
        <style>{globalStyles}</style>
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

// Composant racine — rend l'<Outlet /> qui affiche la route active
export default function App() {
  return <Outlet />;
}

// ---- Styles globaux ----
const globalStyles = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #f5f0e8;
    --surface: #fffdf7;
    --ink: #1a1208;
    --ink-muted: #6b5e3e;
    --accent: #c8521a;
    --accent-light: #f4e4d4;
    --success: #2d6a4f;
    --success-light: #d8f3dc;
    --border: #e0d5be;
    --shadow: 0 2px 12px rgba(26,18,8,0.08);
    --shadow-lg: 0 8px 32px rgba(26,18,8,0.12);
    --radius: 12px;
    --font-display: 'Playfair Display', Georgia, serif;
    --font-body: 'DM Sans', system-ui, sans-serif;
  }

  html { height: 100%; }

  body {
    font-family: var(--font-body);
    background: var(--bg);
    color: var(--ink);
    min-height: 100%;
    background-image:
      radial-gradient(circle at 20% 50%, rgba(200,82,26,0.04) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(45,106,79,0.03) 0%, transparent 50%);
  }

  a { color: inherit; text-decoration: none; }

  button {
    font-family: var(--font-body);
    cursor: pointer;
    border: none;
    background: none;
  }

  input, select, textarea {
    font-family: var(--font-body);
    outline: none;
  }

  .container {
    max-width: 800px;
    margin: 0 auto;
    padding: 0 24px;
  }
`;
