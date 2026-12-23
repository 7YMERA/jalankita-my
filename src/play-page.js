import { mountBuilder } from './builder/mount.js';
import { initSheetDismiss } from './v2/swipe.js';
initSheetDismiss();
import { initHaptics } from './v2/haptics.js';
initHaptics();

// Standalone Street Builder page: full-viewport mount, URL kept in sync for sharing.
document.body.classList.add('studio-page');
mountBuilder(document.getElementById('builder-mount'), { syncUrl: true, captureWheel: true });
