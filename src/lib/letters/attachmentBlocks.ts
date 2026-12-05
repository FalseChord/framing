// [有附件]...[/有附件] / [無附件]...[/無附件] — chosen by whether the operator
// ticked any consent forms to attach (first booking), i.e. whether the derived
// {{attachmentList}} field is non-empty. Like slotBlocks, this stays a bracket
// block because it is driven by a runtime value, not by which variant was picked.
const WITH_BLOCK = /\[有附件\]([\s\S]*?)\[\/有附件\]/g;
const WITHOUT_BLOCK = /\[無附件\]([\s\S]*?)\[\/無附件\]/g;

export function resolveAttachmentBlocks(text: string, hasAttachments: boolean): string {
  return text
    .replace(WITH_BLOCK, (_match, inner: string) => (hasAttachments ? inner : ""))
    .replace(WITHOUT_BLOCK, (_match, inner: string) => (hasAttachments ? "" : inner));
}

// "1. 諮商同意書\n2. 個案基本資料表" — the value of {{attachmentList}}.
export function formatAttachmentList(names: string[]): string {
  return names.map((name, i) => `${i + 1}. ${name}`).join("\n");
}
