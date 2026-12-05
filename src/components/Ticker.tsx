const TICKER_TEXT =
  '✳ PORTFOLIOS \u00A0 / \u00A0 RESUMES \u00A0 / \u00A0 WEBSITES \u00A0 / \u00A0 ADVERTISEMENTS \u00A0 / \u00A0 POSTERS & BANNERS \u00A0 / \u00A0 N8N AUTOMATIONS \u00A0 / \u00A0';

export function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        <span>{TICKER_TEXT}</span>
        <span>{TICKER_TEXT}</span>
      </div>
    </div>
  );
}
