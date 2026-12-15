export const parrotGroups = [
  'hero',
  'experience',
  'projects',
  'contact',
  'footer',
  'rare',
  'leave',
  'perch',
] as const;

export type ParrotGroup = (typeof parrotGroups)[number];

export const parrotLabels: Record<ParrotGroup, string> = {
  hero: 'Intro section',
  experience: 'Skills & experience section',
  projects: 'Projects section',
  contact: 'Contact section',
  footer: 'Footer',
  rare: 'Rare lines (any section)',
  leave: 'When the parrot is clicked',
  perch: 'When it sits on the footer branch',
};

type Phrase = { en: string; ro: string; ru: string };

const p = (en: string, ro: string, ru: string): Phrase => ({ en, ro, ru });

const leave = p(
  "They don't want to hear me...",
  'Nu vor să mă asculte...',
  'Они не хотят меня слушать...',
);

export const defaultParrot: Record<ParrotGroup, Phrase[]> = {
  hero: [
    p('Squawk! Hire him!', 'Croncăn! Angajează-l!', 'Кра! Наймите его!'),
    p(
      'Pretty developer! Pretty developer!',
      'Dezvoltator frumos! Dezvoltator frumos!',
      'Красивый разработчик! Красивый разработчик!',
    ),
  ],
  experience: [
    p(
      'Five years of shipping real products!',
      'Cinci ani de produse reale livrate!',
      'Пять лет выпуска настоящих продуктов!',
    ),
    p('Works on my machine!', 'La mine merge!', 'У меня работает!'),
    p(
      'React! React! Also TypeScript!',
      'React! React! Și TypeScript!',
      'React! React! И ещё TypeScript!',
    ),
  ],
  projects: [
    p('Ship it! Ship it!', 'Livrează! Livrează!', 'В релиз! В релиз!'),
    p(
      'Squawk! Nice commit history!',
      'Croncăn! Istoric de commit-uri frumos!',
      'Кра! Отличная история коммитов!',
    ),
  ],
  contact: [
    p(
      'Send email! Alex wants an interview!',
      'Trimite un email! Alex vrea un interviu!',
      'Напишите! Алекс хочет интервью!',
    ),
    p('Shh, the sloth is typing...', 'Șșt, leneșul tastează...', 'Тсс, ленивец печатает...'),
  ],
  footer: [
    p('Is that all? Squawk.', 'Asta e tot? Croncăn.', 'Это всё? Кра.'),
    p(
      'Thanks for scrolling! Squawk!',
      'Mulțumesc că ai derulat! Croncăn!',
      'Спасибо, что прокрутили! Кра!',
    ),
  ],
  rare: [
    p('Still here? Impressive.', 'Încă ești aici? Impresionant.', 'Всё ещё здесь? Впечатляет.'),
    p(
      'Psst... the sloth is the real senior engineer.',
      'Psst... leneșul este adevăratul inginer senior.',
      'Псс... ленивец — настоящий старший инженер.',
    ),
  ],
  leave: [leave],
  perch: [
    leave,
    p(
      'Nobody asked the parrot.',
      'Pe papagal nu l-a întrebat nimeni.',
      'Попугая никто не спрашивал.',
    ),
    p("Fine. I'll just sit here.", 'Bine. Stau aici.', 'Ладно. Посижу здесь.'),
  ],
};

export function localizeParrot(
  parrot: Record<ParrotGroup, Phrase[]>,
  locale: keyof Phrase,
): Record<ParrotGroup, string[]> {
  return Object.fromEntries(
    parrotGroups.map((group) => [group, parrot[group].map((item) => item[locale] || item.en)]),
  ) as Record<ParrotGroup, string[]>;
}
