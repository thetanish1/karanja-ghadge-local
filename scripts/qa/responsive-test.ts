/**
 * Responsive & Cross-Device UI Architecture Verification
 */
import fs from 'fs';
import path from 'path';

function runResponsiveTests() {
  const results: Array<{ id: string; target: string; test: string; expected: string; actual: string; pass: boolean }> = [];

  // 1. Viewport & Mobile Head Configuration
  const indexHtmlPath = path.resolve(process.cwd(), 'apps/web/index.html');
  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');

  const hasViewportMeta = indexHtml.includes('name="viewport"') && indexHtml.includes('width=device-width');
  const hasUserScalableNo = indexHtml.includes('user-scalable=no');
  const hasViewportFitCover = indexHtml.includes('viewport-fit=cover');
  const hasPwaManifest = indexHtml.includes('rel="manifest"') && indexHtml.includes('/manifest.json');
  const hasThemeColor = indexHtml.includes('name="theme-color"');

  results.push({
    id: 'RSP-META-01',
    target: 'index.html',
    test: 'Mobile viewport meta configuration (width=device-width, viewport-fit=cover)',
    expected: 'Meta tag present with mobile safe area support',
    actual: `viewport: ${hasViewportMeta}, cover: ${hasViewportFitCover}, scalableNo: ${hasUserScalableNo}`,
    pass: hasViewportMeta && hasViewportFitCover,
  });

  results.push({
    id: 'RSP-PWA-01',
    target: 'index.html & manifest',
    test: 'PWA mobile install support & theme-color branding',
    expected: 'Manifest and theme-color tags present',
    actual: `manifest: ${hasPwaManifest}, themeColor: ${hasThemeColor}`,
    pass: hasPwaManifest && hasThemeColor,
  });

  // 2. Container Responsiveness in App.tsx
  const appTsxPath = path.resolve(process.cwd(), 'apps/web/src/App.tsx');
  const appTsx = fs.readFileSync(appTsxPath, 'utf8');

  const hasResponsiveContainer = appTsx.includes('max-w-[430px]') && appTsx.includes('w-full');
  const hasResponsiveCentering = appTsx.includes('flex justify-center') && appTsx.includes('min-h-screen');

  results.push({
    id: 'RSP-LAYOUT-01',
    target: 'App.tsx',
    test: 'Responsive App Container (Full-bleed on mobile <=430px, centered card on desktop/tablet)',
    expected: 'Mobile-first max-w-[430px] with full width scaling and centering',
    actual: `hasResponsiveContainer: ${hasResponsiveContainer}, hasCentering: ${hasResponsiveCentering}`,
    pass: hasResponsiveContainer && hasResponsiveCentering,
  });

  // 3. Navigation Ergonomics & Safe Area Padding
  const bottomNavPath = path.resolve(process.cwd(), 'apps/web/src/components/BottomNav.tsx');
  const bottomNavTsx = fs.readFileSync(bottomNavPath, 'utf8');

  const hasFixedBottom = bottomNavTsx.includes('fixed bottom-0');
  const hasBackdropBlur = bottomNavTsx.includes('backdrop-blur');
  const hasFourTabs = bottomNavTsx.includes("'home'") && bottomNavTsx.includes("'shops'") && bottomNavTsx.includes("'orders'") && bottomNavTsx.includes("'account'");

  results.push({
    id: 'RSP-NAV-01',
    target: 'BottomNav.tsx',
    test: 'Mobile Fixed Bottom Navigation with 4 Primary Touch Targets',
    expected: 'Fixed bottom bar with blur and 4 distinct navigation tabs',
    actual: `fixed: ${hasFixedBottom}, blur: ${hasBackdropBlur}, 4tabs: ${hasFourTabs}`,
    pass: hasFixedBottom && hasBackdropBlur && hasFourTabs,
  });

  // 4. Touch Target Sizing (WCAG & Mobile Human Interface Guidelines >= 44px)
  const figmaScreenPath = path.resolve(process.cwd(), 'apps/web/src/components/AapnaCartFigmaScreen.tsx');
  const figmaScreenTsx = fs.readFileSync(figmaScreenPath, 'utf8');

  const hasH14Buttons = figmaScreenTsx.includes('h-14'); // 56px > 44px minimum
  const hasRoleButtons = figmaScreenTsx.includes('handleDeliveryClick') && figmaScreenTsx.includes('handleShopkeeperClick') && figmaScreenTsx.includes('handleAdminClick');

  results.push({
    id: 'RSP-TOUCH-01',
    target: 'AapnaCartFigmaScreen.tsx',
    test: 'Primary touch targets satisfy ergonomic mobile standards (>= 44px height)',
    expected: 'Button height 56px (h-14) and distinct role buttons',
    actual: `h14Buttons: ${hasH14Buttons}, roleButtons: ${hasRoleButtons}`,
    pass: hasH14Buttons && hasRoleButtons,
  });

  // 5. Overflow Prevention in Grids and Lists
  const homePagePath = path.resolve(process.cwd(), 'apps/web/src/pages/customer/HomePage.tsx');
  const homePageTsx = fs.readFileSync(homePagePath, 'utf8');

  const hasCategoryHorizontalScroll = homePageTsx.includes('overflow-x-auto') && homePageTsx.includes('scrollbar-none');
  const hasTwoColGrid = homePageTsx.includes('grid-cols-2');

  results.push({
    id: 'RSP-GRID-01',
    target: 'HomePage.tsx',
    test: 'Categories horizontal scroll & 2-column mobile product grid',
    expected: 'Smooth horizontal scroll for categories, responsive 2-col product card grid',
    actual: `horizontalScroll: ${hasCategoryHorizontalScroll}, twoColGrid: ${hasTwoColGrid}`,
    pass: hasCategoryHorizontalScroll && hasTwoColGrid,
  });

  // 6. CSS Bundle Compilation & Media Queries Check
  const distCssDir = path.resolve(process.cwd(), 'apps/web/dist/assets');
  let hasCompiledCss = false;
  let cssContent = '';
  if (fs.existsSync(distCssDir)) {
    const cssFiles = fs.readdirSync(distCssDir).filter(f => f.endsWith('.css'));
    if (cssFiles.length > 0) {
      hasCompiledCss = true;
      cssContent = fs.readFileSync(path.join(distCssDir, cssFiles[0]), 'utf8');
    }
  }

  const hasMediaQueries = cssContent.includes('@media');
  const hasSmBreakpoint = cssContent.includes('640px');
  const hasMdBreakpoint = cssContent.includes('768px');

  results.push({
    id: 'RSP-BUILD-01',
    target: 'dist/assets/*.css',
    test: 'Production CSS bundle includes compiled responsive breakpoints',
    expected: 'Compiled CSS contains @media queries for sm (640px) and md (768px)',
    actual: `hasCompiledCss: ${hasCompiledCss}, hasMedia: ${hasMediaQueries}, hasSm: ${hasSmBreakpoint}, hasMd: ${hasMdBreakpoint}`,
    pass: hasCompiledCss && hasMediaQueries && (hasSmBreakpoint || hasMdBreakpoint),
  });

  console.log('RESPONSIVE_TEST_RESULTS_START');
  console.log(JSON.stringify(results, null, 2));
  console.log('RESPONSIVE_TEST_RESULTS_END');
}

runResponsiveTests();
