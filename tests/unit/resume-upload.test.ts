import { describe, expect, it } from "vitest";
import { cleanResumeFilename, resumeFileFrom } from "@/features/resume/schemas";
import { isPdf } from "@/lib/storage/pdf";
import { formatFileSize } from "@/lib/utils/file-size";

const encode = (text: string) => new TextEncoder().encode(text);

describe("isPdf", () => {
  it("reconnaît la signature %PDF-", () => {
    expect(isPdf(encode("%PDF-1.7\n…"))).toBe(true);
  });
  it("refuse un autre contenu, même renommé en .pdf", () => {
    expect(isPdf(encode("<html>"))).toBe(false);
    expect(isPdf(encode("%PD"))).toBe(false);
    expect(isPdf(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe(false);
  });
});

describe("cleanResumeFilename", () => {
  it("garde le nom sans chemin ni caractère de contrôle", () => {
    expect(cleanResumeFilename("C:\\fakepath\\CV Aminata.pdf")).toBe("CV Aminata.pdf");
    expect(cleanResumeFilename("../../cv\u0007.PDF")).toBe("cv.PDF");
  });
  it("refuse une autre extension ou un nom trop long", () => {
    expect(cleanResumeFilename("cv.docx")).toBeNull();
    expect(cleanResumeFilename("cv.pdf.exe")).toBeNull();
    expect(cleanResumeFilename(`${"a".repeat(200)}.pdf`)).toBeNull();
  });
});

describe("resumeFileFrom", () => {
  it("ignore un champ vide ou absent", () => {
    const form = new FormData();
    expect(resumeFileFrom(form)).toBeNull();
    form.set("resume", new File([], "vide.pdf"));
    expect(resumeFileFrom(form)).toBeNull();
    form.set("resume", "texte");
    expect(resumeFileFrom(form)).toBeNull();
  });
  it("renvoie le fichier joint", () => {
    const form = new FormData();
    form.set("resume", new File(["%PDF-"], "cv.pdf"));
    expect(resumeFileFrom(form)?.name).toBe("cv.pdf");
  });
});

describe("formatFileSize", () => {
  it("affiche des tailles lisibles en français", () => {
    expect(formatFileSize(512)).toBe("512 o");
    expect(formatFileSize(63_488)).toBe("62 Ko");
    expect(formatFileSize(1_258_291)).toBe("1,2 Mo");
  });
});
