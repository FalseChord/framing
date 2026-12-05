import { describe, it, expect } from "vitest";
import { formatAttachmentList, resolveAttachmentBlocks } from "./attachmentBlocks";

const body = "[有附件]請簽署：\n{{attachmentList}}\n[/有附件][無附件]請回信確認\n[/無附件]結尾";

describe("resolveAttachmentBlocks", () => {
  it("keeps only the 有附件 block when there are attachments", () => {
    expect(resolveAttachmentBlocks(body, true)).toBe("請簽署：\n{{attachmentList}}\n結尾");
  });

  it("keeps only the 無附件 block when there are none", () => {
    expect(resolveAttachmentBlocks(body, false)).toBe("請回信確認\n結尾");
  });

  it("leaves templates without these blocks untouched", () => {
    expect(resolveAttachmentBlocks("一般內文", true)).toBe("一般內文");
  });
});

describe("formatAttachmentList", () => {
  it("numbers the selected forms in order", () => {
    expect(formatAttachmentList(["諮商同意書", "個案基本資料表"])).toBe("1. 諮商同意書\n2. 個案基本資料表");
  });
});
