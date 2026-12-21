'use client';
import { site } from "@/config/melroy";
import { motion } from 'framer-motion';

export default function Footer() {
  return (
    <footer className="mb-footer">
      <span>{site.name.toUpperCase()} · GÖTEBORG · SWEDEN</span>
      <span className="mb-footer__sep" aria-hidden="true">·</span>
      <div className="footer-dev-credit">
              <span className="footer-dev-label">Developed by</span>
              <motion.a
                href="https://www.arboweb.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-dev-link"
                whileHover={{ scale: 1.05, filter: `drop-shadow(0 0 5px ${site.theme.gold})` }}
                transition={{ duration: 0.2 }}
              >
                <svg 
                  viewBox="0 0 320 90" 
                  xmlns="http://www.w3.org/2000/svg" 
                  height="1.2em" 
                  fill="none" 
                  aria-label="ARBO"
                >
                  <defs>
                    <linearGradient id="arbo-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#FF5500" />
                      <stop offset="50%" stopColor="#FF2A6D" />
                      <stop offset="100%" stopColor="#E01171" />
                    </linearGradient>
                  </defs>
                  <text 
                    y="68" 
                    fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Montserrat', 'Helvetica Neue', sans-serif" 
                    fontWeight="900" 
                    fontSize="72" 
                    letterSpacing="-1"
                  >
                    <tspan x="10" fill="#e47070">AR</tspan>
                    <tspan fill="url(#arbo-gradient)">BO</tspan>
                  </text>
                </svg>
              </motion.a>
            </div>
    </footer>
  );
}
