import { mkdir } from "node:fs/promises"
import path from "node:path"
import { test as base, expect } from "@playwright/test"

const EVIDENCE_DIR = path.resolve(process.cwd(), "e2e", "evidencias")

export const test = base.extend({
  evidenceName: ["cenario", { option: true }],
  autoSaveVideoEvidence: [
    async ({ page, evidenceName }, use, testInfo) => {
      await use()
      const video = page.video()
      if (!video) return

      if (!page.isClosed()) {
        await page.waitForTimeout(1000).catch(() => {})
        await page.close().catch(() => {})
      }

      await mkdir(EVIDENCE_DIR, { recursive: true })
      const safeName = (evidenceName || testInfo.title)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9-_]+/g, "-")
        .replace(/^-+|-+$/g, "")

      const targetPath = path.join(EVIDENCE_DIR, `${safeName}.webm`)
      await video.saveAs(targetPath)
      await testInfo.attach(`evidencia-video-${safeName}`, {
        path: targetPath,
        contentType: "video/webm",
      })
    },
    { auto: true },
  ],
})

export { expect }
