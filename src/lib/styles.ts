export const eyebrow = 'text-[14px] font-semibold tracking-[-0.01em] text-ink-soft';
export const textLink =
  'inline-flex items-center gap-1 text-[17px] tracking-[-0.02em] text-link hover:underline';
export const sectionHead = 'mx-auto mb-16 max-w-[760px] text-center max-[600px]:mb-10';
export const sectionTitle =
  'mt-3.5 text-[length:clamp(40px,5.2vw,64px)] leading-[1.06] font-[650] tracking-[-0.05em] text-balance';
export const sectionLead =
  'mt-5 text-[21px] leading-[1.45] tracking-[-0.02em] text-ink-soft max-[600px]:text-[17px]';
export const wordmark =
  'text-[28px] leading-none font-bold tracking-[-2px] max-[700px]:text-[25px]';
export const previewBanner =
  'bg-[#263ed3] p-[11px] text-center text-[12px] text-white [&_a]:underline';
export const skipLink = 'fixed top-[-100px] left-4 z-[100] bg-brand p-3 text-white focus:top-4';
export const errorPage =
  'mx-auto my-[15vh] max-w-[650px] p-[30px] [&_h1]:mb-5 [&_h1]:text-[40px] [&_h1]:font-semibold [&_h1]:tracking-[-0.04em] [&_p]:mb-5 [&_p]:text-[17px] [&_p]:leading-[1.7] [&_p]:text-ink-soft';
export const adminError =
  'mb-[22px] rounded-md bg-[color:light-dark(#fae9e4,#3d211e)] px-[18px] py-3.5 text-[12px] leading-[1.8] wrap-anywhere whitespace-pre-wrap text-[color:light-dark(#9d3628,#ffb4a8)]';
export const setupNote =
  'rounded-lg border border-[color:light-dark(#dbe0d2,#38383a)] bg-[color:light-dark(#edf0e6,#1c1c1e)] p-5 text-[13px] leading-[1.8] [&_strong]:mb-[7px] [&_strong]:block';

const line = 'border-[color:var(--line)]';
const muted = 'text-[color:var(--muted)]';
const btn = '[&_[data-slot=button]]';
export const admin = {
  shell: 'flex min-h-screen max-[600px]:block',
  sidebar: `sticky top-0 flex h-screen w-[230px] shrink-0 flex-col gap-7 border-r ${line} bg-[color:light-dark(#eeefe7,#161617)] px-[22px] py-8 max-[900px]:w-[180px] max-[900px]:px-[15px] max-[900px]:py-[25px] max-[600px]:relative max-[600px]:h-auto max-[600px]:w-auto max-[600px]:p-5 [&>small]:text-[9px] [&>small]:tracking-[0.12em] [&>small]:${muted} max-[600px]:[&>small]:hidden [&>nav]:flex [&>nav]:flex-col [&>nav]:gap-1.5 max-[600px]:[&>nav]:flex-row max-[600px]:[&>nav]:flex-wrap max-[600px]:[&>nav]:gap-0 [&>nav>button]:rounded-[5px] [&>nav>button]:px-3 [&>nav>button]:py-2.5 [&>nav>button]:text-left [&>nav>button]:text-[12px] [&>nav>button]:text-[color:light-dark(#68705e,#a1a1a6)] max-[600px]:[&>nav>button]:p-2 max-[600px]:[&>nav>button]:text-[10px] [&>nav>button[aria-current]]:bg-[color:light-dark(#dfe5d5,#2c2c2e)] [&>nav>button[aria-current]]:text-[color:light-dark(#283b21,#f5f5f7)] [&>[data-slot=button]]:mt-auto [&>[data-slot=button]]:justify-start [&>[data-slot=button]]:text-[11px] max-[600px]:[&>[data-slot=button]]:absolute max-[600px]:[&>[data-slot=button]]:top-[17px] max-[600px]:[&>[data-slot=button]]:right-4`,
  sidebarHead: 'flex items-center gap-3.5',
  themeToggle: `flex size-8 items-center justify-center rounded-full border ${line} bg-transparent text-foreground hover:bg-[color:var(--paper)]`,
  main: 'min-w-0 flex-1',
  toolbar: `sticky top-0 z-5 flex items-center justify-between gap-5 border-b ${line} bg-[color:light-dark(#f8f8f3f5,#161617f5)] px-9 py-7 backdrop-blur-sm max-[900px]:flex-wrap max-[900px]:p-[22px] max-[600px]:relative max-[600px]:p-5 [&_h1]:text-[23px] [&_h1]:tracking-[-0.03em] [&_span]:text-[10px] [&_span]:${muted}`,
  toolbarActions: `flex gap-2 max-[900px]:flex-wrap ${btn}:text-[11px] max-[600px]:${btn}:p-2 max-[600px]:${btn}:text-[10px]`,
  body: 'max-w-[1000px] px-9 py-8 max-[900px]:p-6 max-[600px]:p-5 [&>[data-slot=alert]]:mb-[22px]',
  language: `mb-[30px] flex flex-wrap items-center gap-[9px] text-[11px] [&>span]:mr-[9px] [&>span]:${muted} [&>small]:ml-auto [&>small]:${muted} max-[600px]:[&>small]:mx-0 max-[600px]:[&>small]:my-1 max-[600px]:[&>small]:w-full`,
  fields: 'm-0 min-w-0 border-0 p-0',
  field: `mb-[22px] flex flex-col items-stretch gap-[9px] [&>label]:text-[12px] [&>label]:font-medium [&_small]:text-[10px] [&_small]:${muted} [&_input]:bg-[color:var(--paper)] [&_input]:text-[13px] [&_textarea]:min-h-20 [&_textarea]:bg-[color:var(--paper)] [&_textarea]:text-[13px] [&_[data-slot=popover-trigger]]:bg-[color:var(--paper)] [&_[data-slot=popover-trigger]]:text-[13px] [&_[data-slot=popover-trigger]]:${line} [&_[data-slot=select-trigger]]:bg-[color:var(--paper)] [&_[data-slot=select-trigger]]:text-[13px] [&_[data-slot=select-trigger]]:${line} [&>[data-slot=button]]:self-start [&>p]:text-[12px] [&>p]:${muted}`,
  fieldRow: 'flex gap-2 [&>input]:min-w-0 [&>input]:flex-1',
  arrayHead: 'mb-4 flex items-center justify-between [&_h3]:text-[17px]',
  item: `group/item mb-5 rounded-lg border ${line} bg-[color:var(--paper)] p-6 max-[600px]:p-[15px]`,
  itemControls: `mb-3 flex items-center justify-end gap-1 group-data-[state=closed]/item:mb-0 [&>strong]:mr-auto [&>strong]:text-[14px] [&>h3]:min-w-0 [&>h3]:flex-1 ${btn}:size-7`,
  listItem:
    'flex items-center gap-3 [&>:first-child]:order-2 [&>:not(:first-child)]:min-w-0 [&>:not(:first-child)]:flex-1 [&>:not(:first-child)>label]:hidden',
  galleryRow: 'mb-6 flex gap-3 overflow-x-auto pb-2',
  galleryItem: `flex w-[240px] shrink-0 flex-col gap-2 rounded-lg border ${line} p-3 [&_label]:sr-only [&>:last-child]:mb-0 [&_img]:aspect-video [&_img]:w-full [&_img]:max-h-none [&_img]:object-cover`,
  switch: 'mr-6 mb-5 inline-flex items-center gap-2.5 text-[12px]',
  thumbnail: `max-h-[220px] rounded-[5px] border ${line} object-contain`,
};
