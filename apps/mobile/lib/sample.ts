// Sample data for preview and development builds: a filled-in household to try every screen with.
// Never offered in production builds (see app/sample.tsx).

import { addDays, instantToLocal, itemFromTemplate, toIso, type FieldValue } from '@munshi/core';
import {
  addExpense,
  addPart,
  createItem,
  liveItems,
  insertRow,
  saveIncome,
  type Db,
  type WriteContext,
} from '@munshi/db';
import { getTemplate } from '@munshi/templates';

import { setKv } from '@/db';
import { deviceTimeZone, locale } from '@/lib/format';
import { replan } from '@/services/planner';

export async function loadSample(db: Db, ctx: WriteContext): Promise<void> {
  // Only on a phone with nothing on it: opening the link twice, or on real data, adds no copies.
  if (liveItems(db).length > 0) return;
  const tz = deviceTimeZone();
  const today = instantToLocal(Date.now(), tz).date;
  const day = (n: number) => addDays(today, n);
  const add = (id: string, values: Record<string, FieldValue>, personName?: string) => {
    const template = getTemplate(id);
    if (!template) return;
    const draft = itemFromTemplate(template, values, { tz, locale: locale(), today });
    if (!draft.ok) return;
    if (personName) {
      const p = insertRow(db, ctx, 'people', {
        name: personName,
        relation: template.pack === 'home_help' ? 'home_help' : 'friend',
        phone: null,
        upiId: null,
        userId: null,
      });
      draft.value.personId = p.id;
    }
    createItem(db, ctx, draft.value);
  };

  add('bills.credit_card', { card: 'Visa card', firstDue: day(-1), amount: 1_845_00 });
  add('bills.rent', { firstDue: day(2), amount: 2_500_00 });
  add('bills.electricity', { board: 'City Power', firstDue: day(5), amount: 184_00 });
  add('bills.ott_subscription', {
    service: 'Music',
    firstDue: day(10),
    often: 'FREQ=MONTHLY',
    amount: 11_99,
  });
  add('documents.passport', { holder: 'Me', expiresOn: day(200) });
  add('dates.birthday', { name: 'Maya', date: day(1) });
  add('dates.alarm', { label: 'Flight to Lisbon', on: day(45), at: '05:30' });
  add('health.medicine', { medicine: 'Vitamin D', at: '09:00', startOn: today });
  add('health.doctor_visit', { doctor: 'Dr. Hart', on: day(4), at: '18:30' });
  add('home.warranty', { product: 'Fridge', expiresOn: day(25) });
  add('home_help.nanny', { person: 'Ana', salary: 3_100_00, at: '08:00' }, 'Ana');
  add('lent.money_lent', { person: 'Sam', amount: 300_00, dueOn: day(-2) }, 'Sam');

  const budget = saveIncome(db, ctx, { incomePaise: 6_000_00, payDay: 1 });
  const parts = [
    { name: 'Rent and bills', role: 'needs', percentBp: 4000 },
    { name: 'Groceries', role: 'needs', percentBp: 1500 },
    { name: 'Spending', role: 'wants', percentBp: 1500 },
    { name: 'Family', role: 'other', percentBp: 1000 },
  ] as const;
  const made = parts.map((p) => addPart(db, ctx, budget.id, { ...p, share: 'percent', amountPaise: null }));
  const trip = addPart(db, ctx, budget.id, {
    name: 'Summer trip',
    role: 'savings',
    share: 'amount',
    amountPaise: 500_00,
    percentBp: null,
    targetPaise: 3_000_00,
    targetOn: day(180),
  });
  const now = Date.now();
  addExpense(db, ctx, {
    partId: made[1]!.id,
    amountPaise: 142_50,
    occurredAt: toIso(now),
    note: 'Weekly groceries',
  });
  addExpense(db, ctx, {
    partId: made[2]!.id,
    amountPaise: 64_00,
    occurredAt: toIso(now),
    note: 'Dinner out',
  });
  addExpense(db, ctx, { partId: trip.id, amountPaise: 500_00, occurredAt: toIso(now), note: null });

  setKv(db, 'onboarded', true);
  await replan(db).catch(() => undefined);
}

/**
 * One example on an empty Today, so a new user sees what a reminder looks like and gets a ring to try.
 * It is an ordinary item: Done, edit or delete it like any other.
 */
export async function addExample(db: Db, ctx: WriteContext, title: string): Promise<string | null> {
  const template = getTemplate('dates.reminder');
  if (!template) return null;
  const tz = deviceTimeZone();
  const now = Date.now();
  // Ten minutes from now, on the minute, so the first ring comes while the app is still fresh in mind.
  const soon = instantToLocal(now + 10 * 60_000, tz);
  const draft = itemFromTemplate(
    template,
    { what: title, on: soon.date, at: soon.time.slice(0, 5) },
    { tz, locale: locale(), today: instantToLocal(now, tz).date },
  );
  if (!draft.ok) return null;
  const item = createItem(db, ctx, draft.value);
  await replan(db);
  return item.id;
}
