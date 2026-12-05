import { MagneticButton } from './MagneticButton';

interface FooterProps {
  readonly onNavigate: (selector: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="footer frame">
      <div className="footer-top">
        <span className="mono">Have something in mind?</span>
        <MagneticButton
          as="a"
          className="pill"
          href="#builder"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('#builder');
          }}
        >
          Start a project <span className="arrow" aria-hidden="true">↗</span>
        </MagneticButton>
      </div>

      <h2>
        Let&apos;s make
        <br />
        <em>it count.</em>
      </h2>

      <div className="footer-bottom mono">
        <span>Paid by Pixels / Independent studio</span>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('#top');
          }}
        >
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
