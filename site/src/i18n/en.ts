// English copy for the whole site. hi.ts has the same shape (the Dictionary type below), so a
// missing Hindi string is a type error, and scripts/check-hindi-pages.mjs catches English left in the build.

export const en = {
  meta: {
    title: 'Lifedesk: a ledger that rings',
    description:
      'Renewals, bills, loans, staff pay, birthdays, medicine and alarms months ahead, in one list on your Android phone. Free, open source, no account, no server.',
    dateFormatLocale: 'en-GB',
    sampleDate: 'Monday 7 December 2026',
  },

  common: {
    skipToContent: 'Skip to content',
    homeLabel: 'Lifedesk, home',
    otherLanguageName: 'हिन्दी',
    downloadApk: 'Download the APK',
    fullStop: '.',
    figure: 'Fig.',
  },

  viewMode: {
    label: 'View this page as',
    humans: 'Humans',
    robots: 'Robots',
    note: 'This is the Markdown that search engines and AI agents can read.',
    copy: 'Copy',
    copied: 'Copied',
    openFile: 'Open the .md file',
  },

  header: {
    navLabel: 'Sections',
    list: 'List',
    loudness: 'Loudness',
    money: 'Money',
    privacy: 'Privacy',
    getApk: 'Get APK',
  },

  hero: {
    facts: ['Android', 'Free', 'MIT licence', 'No account'],
    titleLines: ['A ledger', 'that rings'],
    summary:
      'Renewals, bills, loans, staff pay, birthdays, medicine and alarms booked months ahead. One list on your phone. It rings before anything is late.',
    downloadNote: 'From GitHub. Updates show up in the app.',
    board: {
      label: 'Next up',
      columns: { days: 'Days', title: 'Next up', date: 'When', loudness: 'Loudness' },
      // `due` is MM-DD for a yearly date, or mDD for a day of every month.
      rows: [
        { due: '12-08', days: '001', title: 'Maya’s birthday', date: '8 Dec', loudness: 'Notify' },
        {
          due: 'm05',
          days: '029',
          title: 'Electricity',
          amount: '184.00',
          date: 'The 5th',
          loudness: 'Notify',
        },
        { due: '03-14', days: '097', title: 'Car insurance renews', date: '14 Mar', loudness: 'Nag' },
        {
          due: '06-14',
          days: '189',
          title: 'Alarm: flight, 05:30',
          date: '14 Jun',
          loudness: 'Ring',
          rings: true,
        },
        { due: '08-22', days: '258', title: 'Passport expires', date: '22 Aug', loudness: 'Notify' },
      ],
      note: 'Sample list. Days counted from today.',
    },
  },

  paper: {
    passport: 'PASSPORT',
    insurancePolicy: 'MOTOR POLICY',
    renewalLines: ['RENEWAL', 'NOTICE'],
    renewsOn: 'RENEWS 14 MAR',
    electricity: 'ELECTRICITY',
    usage: 'USAGE, 6 MONTHS',
    amountDue: 'AMOUNT DUE',
    dueOn: 'DUE ON THE 5TH',
    paymentStub: 'PAYMENT STUB',
    stickyLines: ['MAYA’S', 'BIRTHDAY'],
    stickyDate: '8 DEC',
    stickyNote: 'buy candles',
    envelopeLabel: 'NANNY · MONTH’S PAY',
    envelopeDay: '28TH',
    weekdayInitials: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    tabletLabel: 'VITAMIN D · ONE A DAY',
    iou: 'IOU',
    iouAmount: '300.00 · SAM',
    iouNote: 'lent on the 2nd',
    backupBrand: 'LIFEDESK',
    backupFile: 'backup file',
    payEnvelopeLabel: 'ANA · DECEMBER PAY',
  },

  drawer: {
    number: '01',
    name: 'The list',
    title: ['Empty the drawer.'],
    intro:
      'The passport that runs out in August. The bill due on the 5th. Maya’s birthday, the nanny’s pay, a tablet at nine. Each becomes one line, sorted by when.',
    howTo:
      'Tick a line when it’s done and it is struck through, like a pencil through a ledger. The sum at the bottom works itself out.',
    figureCaption: 'What’s in the drawer',
    countPrefix: 'On the ',
    onDesk: 'desk',
    onList: 'list',
    emptyNote: ['Drawer empty.', 'Everything has a date.'],
    items: {
      passport: 'A passport',
      renewal: 'An insurance renewal notice, renews 14 March',
      bill: 'An electricity bill, 184.00 due on the 5th',
      sticky: 'A sticky note: Maya’s birthday, 8 December',
      envelope: 'A pay envelope for the nanny, 2,400.00',
      tablets: 'A blister pack of vitamin D tablets, one a day at 09:00',
      clock: 'An alarm clock',
      iou: 'An IOU slip: Sam, 300.00',
    },
    ledger: {
      columns: { day: 'Day', month: 'December', amount: 'Amount' },
      undo: 'Undo',
      laterGroup: 'Later',
      stillDue: 'Still due in December',
      owedToYou: 'Owed to you',
      rows: {
        electricity: {
          title: 'Electricity',
          note: 'Monthly',
          action: 'Paid',
          actionLabel: 'Mark electricity paid',
        },
        birthday: {
          title: 'Maya’s birthday',
          note: 'Every year',
          action: 'Done',
          actionLabel: 'Mark birthday done',
        },
        carLoan: { title: 'Car loan', note: 'Monthly', action: 'Paid', actionLabel: 'Mark car loan paid' },
        tablet: {
          day: 'Daily',
          title: 'Vitamin D tablet',
          note: '09:00 · nags until ticked',
          action: 'Done',
          actionLabel: 'Mark vitamin D taken',
        },
        nannyPay: {
          title: 'Ana’s pay',
          note: 'Nanny · after 2 days off',
          action: 'Paid',
          actionLabel: 'Mark Ana’s pay paid',
        },
        loanToSam: {
          title: 'Sam owes you',
          note: 'Lent in October',
          action: 'Got it',
          actionLabel: 'Mark Sam’s loan received',
        },
        insurance: { day: '14 Mar', title: 'Car insurance renews', note: 'Every year · Nag' },
        flightAlarm: { day: '14 Jun', title: 'Alarm: flight, 05:30', note: 'Once · Ring' },
        passport: { day: '22 Aug', title: 'Passport expires', note: 'Notify' },
      },
    },
  },

  quickAdd: {
    number: '02',
    name: 'Quick add',
    title: ['Type it the way', 'you would say it.'],
    intro:
      'One line fills the form: what it is, when, how often. It works offline, on the phone. Or start from over 50 templates, plus local ones for your country, like tax returns and vehicle inspections.',
    examplesLabel: 'Example lines',
    fields: { what: 'What', when: 'When', repeats: 'Repeats' },
    // Each example is the typed sentence in parts. A part tagged what/when/repeats fills that field.
    examples: [
      {
        parts: [['electricity bill', 'what'], ' on ', ['the 5th', 'when']],
        fields: ['Electricity bill', 'The 5th', 'Every month'],
      },
      {
        parts: [['alarm', 'what'], ' ', ['tomorrow at 7am', 'when']],
        fields: ['Alarm', 'Tomorrow, 07:00', 'Once'],
      },
      {
        parts: [['car insurance', 'what'], ' ', ['renews', 'repeats'], ' ', ['14 March', 'when']],
        fields: ['Car insurance', '14 March', 'Every year'],
      },
      {
        parts: [['Maya’s birthday', 'what'], ' ', ['8 December', 'when']],
        fields: ['Birthday: Maya', '8 December', 'Every year'],
      },
      {
        parts: [['vitamin D tablet', 'what'], ' ', ['daily', 'repeats'], ' at ', ['9am', 'when']],
        fields: ['Medicine: vitamin D', '09:00', 'Every day'],
      },
    ] as QuickAddExample[],
  },

  loudness: {
    number: '03',
    name: 'Loudness',
    title: ['Four volumes.', 'You pick per item.'],
    intro:
      'Every reminder is booked with Android as a real exact alarm, months ahead if you like. A birthday can whisper. A renewal can nag. A 05:30 flight should ring.',
    levels: {
      quiet: { name: 'Quiet', description: 'On the list. No sound.' },
      notify: { name: 'Notify', description: 'A normal notification.' },
      nag: { name: 'Nag', description: 'Again every 30 minutes until you tick it.', ticked: 'Ticked' },
      ring: { name: 'Ring', description: 'Full screen over the lock screen, like an alarm clock.' },
    },
    clockCaption: '05:30, flight day',
    alarmCheck: {
      title: 'Phones like to silence apps to save battery.',
      text: 'The Alarm check screen says which setting is in the way and opens it for you. You can test a ring in ten seconds, with the phone locked.',
      listLabel: 'Example Alarm check',
      ok: 'OK',
      fix: 'Fix',
      permissions: ['Notifications', 'Alarms and reminders', 'Full-screen alarm'],
      battery: 'Battery: no restrictions',
      screenshotAlt:
        'The Alarm check screen: four permissions OK, battery marked Fix, and a button to test a ring in 10 seconds.',
      screenshotCaption: 'Alarm check, in the app',
    },
  },

  money: {
    number: '04',
    name: 'Money',
    title: ['The sum,', 'worked out.'],
    intro:
      'Mark a day off when it happens. At month end Lifedesk takes off the days missed and any advance, so Ana gets the right amount and nobody argues over a calculator.',
    tapHint: 'Tap a day to mark it off.',
    envelopeCaption: 'The envelope, filled from the sum',
    calendar: {
      label: 'December: tap a day to mark Ana off',
      month: 'December',
      person: 'Ana, nanny',
      weekdayInitials: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
      dayOffLabel: 'Day off, December {day}',
    },
    calculation: {
      monthlyPay: 'Monthly pay',
      daysOff: 'Days off',
      advance: 'Advance taken',
      toPay: 'To pay',
    },
    plan: {
      title: 'Split your income into a plan.',
      text: 'See what is due this month, set aside the rest, and send a polite reminder to whoever owes you. Any currency.',
      label:
        'Income of 9,000.00 split: home 3,200.00, household staff 2,400.00, savings 1,800.00, everything else 1,600.00',
      parts: ['Home', 'Staff', 'Savings', 'The rest'],
    },
  },

  privacy: {
    number: '05',
    name: 'Privacy',
    title: ['There is', 'no server.'],
    counts: ['Accounts', 'Servers', 'Ads', 'Analytics'],
    backupCaption: 'A backup, locked with a passphrase',
    text: 'Your list lives on your phone and nowhere else. A backup is a file you keep, locked with a passphrase if you want. Moving phones? Restore the file and your alarms come with it. The code is MIT-licensed and public, so you don’t have to take our word for any of this.',
    readSource: 'Read the source',
    policy: 'Privacy policy',
  },

  faq: {
    number: '06',
    name: 'Notes',
    title: ['Notes.'],
    items: [
      {
        question: 'Why a download, not Google Play?',
        answer:
          'Lifedesk is published on GitHub, where the code lives. Each version is signed with the same key, and the app tells you when a new one is out, so updates install over the old one and keep your data.',
      },
      {
        question: 'What does it cost?',
        answer: 'Nothing. No ads, no subscription, no account. It is open source under the MIT licence.',
      },
      {
        question: 'Will the reminders actually fire?',
        answer:
          'They are booked as exact alarms. If a phone setting blocks them, Alarm check says which one.',
      },
      { question: 'Which currency?', answer: 'Any. Amounts are shown in the currency you pick.' },
      { question: 'Languages and phones?', answer: 'English and Hindi. Android only for now.' },
    ],
  },

  closing: {
    titleLines: ['Write it once.', 'Forget it until', 'it rings'],
    note: 'Android · Free · From GitHub releases',
  },

  footer: {
    madeBy: 'Lifedesk is made by Prashant Dasari.',
    navLabel: 'Footer',
    privacy: 'Privacy',
    terms: 'Terms',
    source: 'Source',
  },

  notFound: {
    title: 'Not in the ledger',
    text: 'This page doesn’t exist, or it moved.',
    home: 'Home',
  },
};

export type QuickAddField = 'what' | 'when' | 'repeats';
export type QuickAddExample = {
  parts: (string | [text: string, field: QuickAddField])[];
  fields: [what: string, when: string, repeats: string];
};

export type Dictionary = typeof en;
