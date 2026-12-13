// The words the site's own code writes, in every language the site serves.
// Page copy lives in content/*.json; a tool's labels, states, errors and the
// chrome's own words come from here by key. A client component never imports
// lib/site-config: the page passes uiStringsFor(language) to it as props.

const primary = {
  skipToContent: "跳到主要内容",
  menu: "菜单",
  closeMenu: "收起菜单",
  footerTitle: "页面",
  toolLabel: "电子贺卡制作工具",
  themeLabel: "封面主题",
  greetLabel: "祝福语",
  greetPlaceholder: "写上想说的话，例如：小满，生日快乐，新的一岁想去的地方都去成。",
  greetCount: "已写 {count} 字",
  phraseLabel: "不知道怎么写？挑一句",
  phraseAppend: "追加到祝福语",
  photosLabel: "加照片",
  photosHint: "最多六张，可以是手机原图。照片只在你自己的设备上处理。",
  choosePhotos: "选择照片",
  dropHint: "把照片拖到这里，或",
  generate: "生成贺卡",
  generateNeedsGreeting: "先写一句祝福",
  regenerate: "重新生成贺卡",
  making: "正在排版贺卡…",
  makingPhotos: "正在放入第 {n} 张照片…",
  toolIdle: "选好主题、写好祝福语后，按“生成贺卡”。",
  download: "下载贺卡图片",
  downloadHint: "PNG 图片，1080 × 1440，适合微信直接发送。",
  greetingOnCard: "贺卡上的字",
  errorNoGreeting: "先写一句祝福语",
  errorPhotoOnly: "只能放入照片",
  errorTooManyPhotos: "最多放六张照片，多出的没有放入。",
  errorTooLarge: "有一张照片超过 {limit}，换一张小一点的。",
  errorPhotoBroken: "有一张照片读不出来，已跳过。",
  errorRender: "贺卡没有画出来，请再按一次“生成贺卡”。",
  longGreeting: "祝福语较长，贺卡上排得下的部分会缩小字号。尽量在 300 字以内更好看。",
  removePhoto: "移除第 {n} 张照片",
  photoAlt: "第 {n} 张照片",
  photoEmptyHint: "还没放照片。不放照片也能做贺卡。",
  exampleCardAlt: "{theme}主题的电子贺卡示例",
  previewAlt: "你做的{theme}贺卡",
  resultTitle: "你的贺卡",
  startOver: "换一张重做",
  comingSoon: "即将上线",
  pricingEyebrow: "价格与方案",
  useFreePlan: "免费开始做贺卡",
  onThisPage: "本页目录",
  faqTitle: "常见问题",
  closingAction: "去做一张贺卡",
  useTemplate: "用这套主题做贺卡",
  contactTitle: "给我们留言",
  contactName: "称呼",
  contactEmail: "回复邮箱",
  contactMessage: "留言",
  contactSend: "发送消息",
  contactStatusSending: "正在发送…",
  contactStatusSent: "消息已保存，我们会尽快回复你。",
  contactStatusFailed: "消息没有发出去，请再按一次“发送消息”。",
  makeWith: "用「{theme}」主题做一张",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

const strings: Record<string, Partial<UiStrings>> = {};

/** Every string for one language, with the primary text where a language left one out. */
export function uiStringsFor(language?: string): UiStrings {
  const extra = strings[language || ""] ?? {};
  const out = { ...primary } as Record<string, string>;
  for (const key of Object.keys(primary) as UiStringKey[]) {
    if (extra[key]) out[key] = extra[key] as string;
  }
  return out as UiStrings;
}

/** Fill a {placeholder} in a string. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in values ? String(values[name]) : match));
}

export const themeNames: Record<string, string> = {
  spring: "春节",
  birthday: "生日",
  moon: "中秋",
  christmas: "圣诞",
  newyear: "新年",
};
