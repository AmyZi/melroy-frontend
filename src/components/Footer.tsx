import { site } from "@/config/melroy";

export default function Footer() {
  return (
    <footer className="mb-footer">
      <span>{site.name.toUpperCase()} · GÖTEBORG · SWEDEN</span>
      <span className="mb-footer__sep" aria-hidden="true">·</span>
      <span className="mb-footer__credit">Built by</span>{" "}
      <a href="https://arboweb.com" target="_blank" rel="noopener noreferrer" className="mb-footer__link">
        Arbo Web
      </a>
    </footer>
  );
}
