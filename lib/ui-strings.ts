// The site's words, written once. A page passes uiStringsFor(language) to its
// client tools; a client component never writes a sentence inline.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // pricing and contact
  pricingPlans: "方案", pricingOnce: "年付与一次性贺卡包", pricingCompare: "各方案对比",
  pricingBuy: "购买", pricingStartFree: "免费做贺卡",
  payUnavailable: "付款暂未开通",
  pricingAnnualLead: "两个年付方案都是一次付清一年，比按月付省 2 个月。",
  contactFormTitle: "写给我们", contactSubject: "主题",
  contactMessage: "内容", contactEmail: "回复邮箱", contactSend: "发送", contactSending: "正在发送…",
  contactSent: "已收到你的留言，我们会尽快回复。", contactFailed: "没有发出去，请稍后再试。",
  faqTitle: "常见问题",
  // chrome
  menuLabel: "菜单",
  menuCloseLabel: "关闭",
  closeLabel: "关闭",
  footerLegal: "说明",
  footerProduct: "产品",
  freePlanCredit: "Free plan — made with ShipSite",
  // paper-card-maker
  themeLabel: "封面主题",
  phraseLabel: "从祝福语库选一句",
  addPhrase: "加入祝福语",
  greetingLabel: "写上祝福语",
  phrasePlaceholder: "挑一句现成的祝福",
  hintLine: "照片和祝福语只留在这台设备上，链接里带着整张贺卡。",
  greetingPlaceholder: "写给谁、祝什么，例如：奶奶，祝您新年身体健康",
  photosLabel: "照片",
  choosePhotos: "添加照片",
  photosHint: "最多 6 张，只留在这台设备上",
  photosEmpty: "还没有照片，可以不加",
  photoCount: "{count} 张照片",
  removePhoto: "移除第 {n} 张照片",
  tooManyPhotos: "最多 6 张照片，后面的没有加入。",
  badPhoto: "第 {n} 个文件不是图片，没有加入。",
  start: "生成贺卡链接",
  startNotReady: "先写一句祝福语",
  startMissing: "先写一句祝福语",
  stepPhotos: "读取照片",
  stepDraw: "叠出纸雕卡面",
  stepLink: "生成贺卡链接",
  done: "贺卡做好了",
  liveGreetingEmpty: "写下的祝福语会出现在这里",
  // result
  resultTitle: "你的贺卡",
  resultMeta: "{theme} · {count} 张照片",
  copyLink: "复制链接",
  copied: "已复制",
  copyFailed: "没能复制，请手动选中链接复制",
  downloadPng: "导出 1080px PNG 贺卡",
  exportHint: "图片宽 1080 像素，带本站署名",
  linkLabel: "贺卡链接",
  linkPlaceholder: "做完贺卡后这里会出现链接，也可以粘贴别人发来的链接",
  linkReady: "链接里带着祝福语和照片，发给对方就能打开。",
  linkLong: "链接里带着照片，会比较长：请整段复制发送，微信聊天里能直接打开。",
  linkEmpty: "还没有链接，先在上面做一张贺卡。",
  linkInvalid: "链接里没有贺卡内容",
  linkUnsupported: "这个链接里的贺卡格式无法读取",
  openErrorHint: "请粘贴完整的贺卡链接，链接以 #c= 开头的一段才是贺卡内容。",
  brandName: "电子贺卡制作",
  cardAlt: "纸雕贺卡预览：{meta}",
  exportDrawing: "正在导出…",
  // envelope / player
  playLabel: "预览收件人拆信动画",
  pauseLabel: "暂停动画",
  replayLabel: "重播动画",
  sealLabel: "拆开信封",
  sealPause: "暂停动画",
  sealReplay: "重播动画",
  treeLabel: "纸雕树",
  envelopeSealed: "信封封着，等对方来拆",
  envelopeOpening: "正在拆信",
  envelopeOpened: "信封已拆开，纸雕亮灯",
  envelopeIdle: "做完贺卡后，信封会出现在这里",
  treeLit: "纸雕树已亮灯",
  openCard: "打开贺卡",
  openCardNotReady: "先粘贴贺卡链接",
  playerLinkLabel: "粘贴收到的贺卡链接",
  playerLinkPlaceholder: "把别人发给你的贺卡链接粘贴到这里",
  senderHint: "收到的链接在这里粘贴即可打开",
  scrollToCard: "回到贺卡",
  // contact
  contactName: "怎么称呼你",
  contactError: "没能发出，请稍后再试或换个网络。",
  contactInvalid: "请填写邮箱和消息内容。",
  contactEmpty: "写点内容再发送。",
  // pricing / account
  notOnSale: "暂未开放购买",
  signedOut: "未登录",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

const translations: Record<string, Partial<UiStrings>> = {};

export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
