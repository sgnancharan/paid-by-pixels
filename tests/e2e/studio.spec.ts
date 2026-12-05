import { expect, test } from '@playwright/test';

const ALL_VIEWPORTS = [
  { name: '1920', width: 1920, height: 1080, capture: true },
  { name: '1440', width: 1440, height: 900, capture: true },
  { name: '1280', width: 1280, height: 800, capture: false },
  { name: '1024', width: 1024, height: 768, capture: false },
  { name: '768', width: 768, height: 1024, capture: true },
  { name: '430', width: 430, height: 932, capture: false },
  { name: '390', width: 390, height: 844, capture: true },
  { name: '360', width: 360, height: 800, capture: false },
  { name: '320', width: 320, height: 640, capture: true },
] as const;

test.describe('Paid by Pixels — Phase 2.3 Release Candidate Verification', () => {
  test('verifies preloader, hero animation, CLS, all 6 showcases, focus/scroll handoffs, calculator arithmetic, and intercepted Google Forms checkout', async ({
    page,
    context,
  }) => {
    test.setTimeout(120000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const unexpectedExternalRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(String(err));
    });
    page.on('request', (req) => {
      const url = req.url();
      if (
        !url.startsWith('http://127.0.0.1:4173') &&
        !url.startsWith('data:') &&
        !url.startsWith('blob:')
      ) {
        unexpectedExternalRequests.push(url);
      }
    });

    await page.addInitScript(() => {
      (window as unknown as Record<string, unknown>).__perfMetrics = { cls: 0 };
      const preloaderLog = { sawMounted: false, sawPercent: '' };
      (window as unknown as Record<string, unknown>).__preloaderLog = preloaderLog;

      const startObserver = () => {
        if (!document.documentElement) return;
        const check = () => {
          const el = document.querySelector('[data-testid="preloader"]');
          if (el) {
            preloaderLog.sawMounted = true;
            const pct = el.querySelector('.preloader-percent')?.textContent ?? '';
            if (pct) preloaderLog.sawPercent = pct;
          }
        };
        check();
        const mo = new MutationObserver(check);
        mo.observe(document.documentElement, { childList: true, subtree: true });
      };

      if (document.documentElement) {
        startObserver();
      } else {
        document.addEventListener('DOMContentLoaded', () => {
          startObserver();
        });
      }

      window.addEventListener('DOMContentLoaded', () => {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Array<
            PerformanceEntry & { value?: number; hadRecentInput?: boolean }
          >) {
            if (!entry.hadRecentInput && entry.value) {
              ((window as unknown as Record<string, unknown>).__perfMetrics as { cls: number }).cls +=
                entry.value;
            }
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // 1. First-visit preloader + hero animation execution + Three.js sculpture
    await page.waitForSelector('header');
    const preloader = page.getByTestId('preloader');
    await expect(preloader).toBeHidden({ timeout: 5000 });
    const firstVisitPreloader = await page.evaluate(
      () => (window as unknown as { __preloaderLog: { sawMounted: boolean; sawPercent: string } }).__preloaderLog,
    );
    expect(firstVisitPreloader.sawMounted).toBe(true);

    const heroHeading = page.getByRole('heading', { name: 'Pixels that pay.' });
    await expect(heroHeading).toBeVisible();
    await page.waitForFunction(() => {
      const chars = Array.from(document.querySelectorAll('.hero h1 .char'));
      return chars.length > 0 && chars.every((c) => getComputedStyle(c).opacity === '1');
    });
    await expect(page.locator('[data-testid="three-sculpture"] canvas')).toBeVisible();

    // 2. Subsequent reload skips full preloader
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('preloader')).toHaveCount(0);
    const secondVisitPreloader = await page.evaluate(
      () => (window as unknown as { __preloaderLog: { sawMounted: boolean } }).__preloaderLog,
    );
    expect(secondVisitPreloader.sawMounted).toBe(false);
    await expect(heroHeading).toBeVisible();

    // 3. Disabled checkout with zero services selected
    await expect(page.locator('#checkout')).toBeDisabled();
    await expect(page.locator('#copy')).toBeDisabled();
    await expect(page.locator('#total')).toHaveText('₹0');
    await expect(page.locator('#totalLive')).toHaveText('Estimated total ₹0');

    // 4. Confirm zero broken images across gallery
    await page.locator('#work').scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const brokenImgs = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.alt || img.src);
    });
    expect(brokenImgs).toEqual([]);

    const dialog = page.locator('#projectDialog');

    // Helper verifying modal CTA handoff -> calculator selection, focus, and final scroll position
    const assertHandoff = async (serviceName: string) => {
      await dialog.getByRole('button', { name: /Build something like this/i }).click();
      await expect(dialog).toBeHidden();
      const choiceBtn = page.getByRole('button', { name: serviceName, exact: true });
      await expect(choiceBtn).toHaveAttribute('aria-pressed', 'true');
      await expect(choiceBtn).toBeFocused();
      await expect(async () => {
        const builderTop = await page
          .locator('#builder')
          .evaluate((el) => el.getBoundingClientRect().top);
        expect(Math.abs(builderTop)).toBeLessThan(260);
      }).toPass({ timeout: 4500 });
      // Deselect cleanly before next showcase handoff
      await choiceBtn.click();
      await expect(choiceBtn).toHaveAttribute('aria-pressed', 'false');
    };

    // Showcase 01: Portfolio ("Made of Ideas")
    await page.getByRole('button', { name: 'View Made of Ideas concept' }).click();
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('button', { name: 'Close project viewer' })).toBeFocused();
    await dialog.getByRole('tab', { name: 'Mobile' }).click();
    await expect(dialog.locator('.showcase-frame-shell')).toHaveClass(/is-mobile/);
    await dialog.getByRole('tab', { name: 'Desktop' }).click();
    await dialog.getByRole('tab', { name: 'EXPERIENCE' }).click();
    await expect(dialog).toContainText('Atelier Code');
    await assertHandoff('Portfolio Building');

    // Showcase 02: Advertisements ("Solis Botanics")
    await page.getByRole('button', { name: 'View Solis Botanics concept' }).click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('tab', { name: '9:16 Story / Reel' }).click();
    await expect(dialog.locator('.ad-unit-story')).toBeVisible();
    await assertHandoff('Advertisements');

    // Showcase 03: Resume ("First Impression") -> ATS vs Editorial, non-dialable phone, PDF download, Escape focus restore, AND Build CTA handoff
    const resumeBtn = page.getByRole('button', { name: 'View First Impression concept' });
    await resumeBtn.click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Ananya Deshmukh');
    await expect(dialog).toContainText('+91 000-000-0000');
    await dialog.getByRole('tab', { name: 'ATS-Oriented' }).click();
    await expect(dialog.locator('.res-doc-ats')).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await dialog.getByRole('button', { name: /Download Sample PDF/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('Ananya_Deshmukh_ATS_Resume_Concept.pdf');

    // Verify Escape restores focus to triggering card
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(resumeBtn).toBeFocused();

    // Reopen Resume showcase and verify Build Something Like This -> Resume Building handoff
    await resumeBtn.click();
    await expect(dialog).toBeVisible();
    await assertHandoff('Resume Building');

    // Showcase 04: Website ("Verde Objects")
    await page.getByRole('button', { name: 'View Verde Objects concept' }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByTestId('verde-bag-count')).toContainText('BAG (1)');
    await dialog.getByRole('button', { name: /\+ Add/i }).first().click();
    await expect(dialog.getByTestId('verde-bag-count')).toContainText('BAG (2)');
    await assertHandoff('Website Building');

    // Showcase 05: Posters / Banners ("After Hours Vol. 01") -> accurate A3 297x420mm spec
    await page.getByRole('button', { name: 'View After Hours Vol. 01 concept' }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('297 × 420 MM · A3 PROPORTION (1:1.414)');
    await expect(dialog).not.toContainText('3:4 Print');
    await page.screenshot({ path: 'artifacts/screenshots/showcase-posters-a3.png' });
    await dialog.getByRole('tab', { name: /Promotional Banner/i }).click();
    await expect(dialog.locator('.pst-banner-large')).toBeVisible();
    await assertHandoff('Posters / Banners');

    // Showcase 06: Workflow Intelligence -> Execute demo -> automations handoff
    await page.getByRole('button', { name: 'View Workflow Intelligence concept' }).click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: /Execute Workflow/i }).click();
    await expect(dialog.locator('[role="status"]')).toContainText(/Completed · 5\/5 nodes/i, {
      timeout: 6000,
    });
    await assertHandoff('n8n Workflow Automation');

    // 5. Full Calculator interaction: add/remove, independent packages, '+' indicator, accessible live region, clipboard & stale-message clear
    const portfolioBtn = page.getByRole('button', { name: 'Portfolio Building', exact: true });
    const resumeChoice = page.getByRole('button', { name: 'Resume Building', exact: true });
    const autoBtn = page.getByRole('button', { name: 'n8n Workflow Automation', exact: true });

    await portfolioBtn.click(); // 499
    await resumeChoice.click(); // + 149 = 648
    await expect(page.locator('#total')).toHaveText('₹648', { timeout: 2000 });
    await expect(page.locator('#totalLive')).toHaveText('Estimated total ₹648');

    // Remove Resume, add Automation Pro (999+) + Portfolio Pro (999) = 1998+
    await resumeChoice.click();
    await autoBtn.click();
    await page.getByLabel('Package for Portfolio Building').selectOption('1');
    await page.getByLabel('Package for n8n Workflow Automation').selectOption('1');

    await expect(page.locator('#total')).toHaveText('₹1,998+', { timeout: 2000 });
    await expect(page.locator('#totalLive')).toHaveText('Estimated total ₹1,998+');

    await page.getByLabel(/Tell us what you have in mind/i).fill('AI lead intake + portfolio');
    await page.getByLabel(/Reference links/i).fill('https://example.com/n8n-demo');

    // Clipboard copy + stale message clearing
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async () => undefined },
        configurable: true,
      });
    });
    await page.getByRole('button', { name: /Copy project breakdown/i }).click();
    await expect(page.locator('#message')).toContainText('Project breakdown copied.');

    await page.getByLabel(/Tell us what you have in mind/i).fill('AI lead intake + portfolio v2');
    await expect(page.locator('#message')).toHaveText('');

    // 6. Actual calculator-to-Google-Forms checkout via deterministic intercepted tab navigation
    await context.route('https://docs.google.com/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<html><body><h1>Intercepted Google Form Checkout</h1></body></html>',
      });
    });

    const checkoutControl = page.locator('#checkout');
    await expect(checkoutControl).toHaveAttribute('target', '_blank');
    await expect(checkoutControl).toHaveAttribute('rel', 'noopener noreferrer');

    const [popupPage] = await Promise.all([
      context.waitForEvent('page'),
      checkoutControl.click(),
    ]);
    await popupPage.waitForLoadState('domcontentloaded');

    const navigatedUrl = new URL(popupPage.url());
    expect(navigatedUrl.origin + navigatedUrl.pathname).toBe(
      'https://docs.google.com/forms/d/e/1FAIpQLSf1C2Vt8oOKsFsHEQmstfQdpnkzy8ZfInUnfzHuC5jnbH9nrw/viewform',
    );
    expect(navigatedUrl.searchParams.getAll('entry.391604362')).toEqual([
      'Portfolio Building',
      'Automations',
    ]);
    expect(navigatedUrl.searchParams.get('entry.8439334')).toBe(
      'Portfolio Building — Pro (₹999)\nn8n Workflow Automation — Pro — Smart Flow (₹999+)',
    );
    expect(navigatedUrl.searchParams.get('entry.1053263855')).toBe('1998');
    expect(navigatedUrl.searchParams.get('entry.514419625')).toBe('https://example.com/n8n-demo');
    expect(navigatedUrl.searchParams.get('entry.212864597')).toContain('AI lead intake + portfolio v2');
    expect(navigatedUrl.searchParams.get('entry.212864597')).not.toContain('Reference Links:');
    for (const piiKey of ['entry.1524516962', 'entry.705078255', 'entry.2078091196', 'entry.153864624']) {
      expect(navigatedUrl.searchParams.has(piiKey)).toBe(false);
    }
    await popupPage.close();
    await context.unroute('https://docs.google.com/**');

    // Never falsely report a blocked popup!
    await expect(page.locator('#message')).not.toContainText(/blocked/i);
    await expect(page.locator('#message')).toContainText(/Opening pre-filled Google Form/i);
    await page.screenshot({ path: 'artifacts/screenshots/checkout-interaction.png' });

    // Layout shift check
    const perf = await page.evaluate(
      () => (window as unknown as { __perfMetrics: { cls: number } }).__perfMetrics,
    );
    expect(perf.cls).toBeLessThan(0.1);

    expect(unexpectedExternalRequests).toEqual([]);
    expect(consoleErrors, `Console errors: ${consoleErrors.join('; ')}`).toEqual([]);
    expect(pageErrors, `Page errors: ${pageErrors.join('; ')}`).toEqual([]);
  });

  test('responds to initial and runtime prefers-reduced-motion changes including Workflow Intelligence demo', async ({
    page,
  }) => {
    await page.addInitScript(() => window.sessionStorage.setItem('pbp_intro_seen', '1'));
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.locator('[data-testid="three-sculpture"] canvas')).toBeVisible();

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.getByTestId('svg-sculpture-fallback')).toBeVisible();

    const wfCanvas = page.getByTestId('workflow-canvas');
    await wfCanvas.scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: /Execute Workflow/i }).click();
    await expect(wfCanvas.locator('[role="status"]')).toContainText(/reduced motion/i);
  });

  test('recovers cleanly on WebGL initialization failure and WebGL context loss', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    await page.addInitScript(() => window.sessionStorage.setItem('pbp_intro_seen', '1'));
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const canvas = page.locator('[data-testid="three-sculpture"] canvas');
    await expect(canvas).toBeVisible();
    await canvas.evaluate((el) => {
      el.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
    });
    await expect(page.getByTestId('svg-sculpture-fallback')).toBeVisible();

    await page.addInitScript(() => {
      const origGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
          return null;
        }
        return origGetContext.apply(this, [type, ...args] as Parameters<typeof origGetContext>);
      } as unknown as typeof HTMLCanvasElement.prototype.getContext;
    });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('svg-sculpture-fallback')).toBeVisible();

    await page.getByRole('button', { name: 'n8n Workflow Automation', exact: true }).click();
    await expect(page.locator('#total')).toHaveText('₹399');
    expect(pageErrors).toEqual([]);
  });

  test('verifies live Google Form responder pre-fill via real checkout URL (read-only, no submission)', async ({
    page,
    context,
  }) => {
    test.setTimeout(60000);
    await page.addInitScript(() => window.sessionStorage.setItem('pbp_intro_seen', '1'));
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // Select all 6 services on the real calculator and generate the real href
    for (const name of [
      'Portfolio Building',
      'Resume Building',
      'Website Building',
      'Advertisements',
      'Posters / Banners',
      'n8n Workflow Automation',
    ]) {
      await page.getByRole('button', { name, exact: true }).click();
    }
    await page.getByLabel('Package for Portfolio Building').selectOption('1');
    await page.getByLabel('Package for Resume Building').selectOption('1');
    // Include starting-price (+) Premium packages across Website (4999+), Advertisements (999+), and Automations (2499+)
    await page.getByLabel('Package for Website Building').selectOption('2');
    await page.getByLabel('Package for Advertisements').selectOption('2');
    await page.getByLabel('Package for Posters / Banners').selectOption('1');
    await page.getByLabel('Package for n8n Workflow Automation').selectOption('2');

    await page.getByLabel(/Tell us what you have in mind/i).fill('TEST_REQUIREMENTS');
    await page.getByLabel(/Reference links/i).fill('https://example.com/n8n-reference');

    const checkoutLink = page.locator('#checkout');
    const realCheckoutHref = await checkoutLink.getAttribute('href');
    expect(realCheckoutHref).toContain(
      'https://docs.google.com/forms/d/e/1FAIpQLSf1C2Vt8oOKsFsHEQmstfQdpnkzy8ZfInUnfzHuC5jnbH9nrw/viewform',
    );

    const [livePopup] = await Promise.all([
      context.waitForEvent('page'),
      checkoutLink.click(),
    ]);
    await livePopup.waitForLoadState('domcontentloaded');

    await expect(page.locator('#message')).not.toContainText(/blocked/i);
    await expect(page.locator('#message')).toContainText(/Opening pre-filled Google Form/i);

    await expect(livePopup.getByText('Paid by Pixels: Service Request Form')).toBeVisible({
      timeout: 15000,
    });

    // Note: Google Forms renders an aria-hidden backdrop when "Sign in to continue"
    // is shown (if Verified email collection is turned on in Form Settings), so query
    // the pre-filled DOM elements read-only without interacting with or dismissing the modal.
    for (const label of [
      'Portfolio Building',
      'Resume Building',
      'Website Building',
      'Advertisements',
      'Posters / Banners',
      'Automations',
    ]) {
      const cb = livePopup.locator(`[role="checkbox"][aria-label="${label}"]`);
      await expect(cb).toHaveCount(1);
      await expect(cb).toHaveAttribute('aria-checked', 'true');
    }

    await expect(livePopup.locator('input[name="entry.1524516962"]')).toHaveValue('');
    await expect(livePopup.locator('input[name="entry.705078255"]')).toHaveValue('');
    await expect(livePopup.locator('input[name="entry.2078091196"]')).toHaveValue('');
    for (const occ of ['Student', 'Working professional', 'Freelancer', 'Business owner']) {
      const radio = livePopup.locator(`[role="radio"][aria-label="${occ}"], [role="radio"][data-value="${occ}"]`);
      await expect(radio.first()).toHaveAttribute('aria-checked', 'false');
    }

    await expect(livePopup.locator('input[name="entry.8439334"]')).toHaveValue(
      /Website Building — Premium \(₹4,999\+\)/,
    );
    await expect(livePopup.locator('input[name="entry.8439334"]')).toHaveValue(
      /Advertisements — Premium \(₹999\+\)/,
    );
    await expect(livePopup.locator('input[name="entry.8439334"]')).toHaveValue(
      /n8n Workflow Automation — Premium — Intelligent Flow \(₹2,499\+\)/,
    );
    await expect(livePopup.locator('input[name="entry.1053263855"]')).toHaveValue('10044');
    await expect(livePopup.locator('input[name="entry.212864597"]')).toHaveValue(
      /TEST_REQUIREMENTS[\s\S]*starting-price package/i,
    );
    await expect(livePopup.locator('input[name="entry.514419625"]')).toHaveValue(
      'https://example.com/n8n-reference',
    );

    await livePopup.screenshot({
      path: 'artifacts/screenshots/google-form-prefill.png',
      fullPage: true,
    });
    await livePopup.close();
  });

  for (const vp of ALL_VIEWPORTS) {
    test(`verifies ${vp.name}px responsive layout with zero horizontal overflow`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(String(e)));

      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.addInitScript(() => window.sessionStorage.setItem('pbp_intro_seen', '1'));
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.waitForTimeout(450);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      if (vp.capture) {
        await page.screenshot({ path: `artifacts/screenshots/hero-${vp.name}.png` });
        await page.locator('#work').scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        await page.screenshot({ path: `artifacts/screenshots/work-${vp.name}.png` });
        await page.locator('#builder').scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        await page.screenshot({ path: `artifacts/screenshots/builder-${vp.name}.png` });
      }

      expect(errors).toEqual([]);
    });
  }
});
