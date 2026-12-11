// Everything interactive on the home page, in page order.
import { markRevealDone, revealWhenVisible } from '../reveal';
import { setUpDrawerSort } from './drawer-sort';
import { setUpLedger } from './ledger';
import { setUpRingingClock } from './loudness';
import { setUpPayroll } from './payroll';
import { setUpQuickAdd } from './quick-add';
import { setUpSectionNumbers } from './section-numbers';
import { setUpUpcomingBoard } from './upcoming-board';

setUpSectionNumbers();
setUpUpcomingBoard();

const ledger = setUpLedger();
if (ledger) {
  const sorting = setUpDrawerSort(ledger);
  // without the scroll-driven sort, show how settling works once the ledger is in view
  if (!sorting) revealWhenVisible(ledger.element, () => ledger.demonstrateSettling(1700));
}

setUpQuickAdd();
setUpRingingClock();
setUpPayroll();

const closingActions = document.querySelector('.closing__actions');
if (closingActions) revealWhenVisible(closingActions, () => markRevealDone(closingActions, 1400));
