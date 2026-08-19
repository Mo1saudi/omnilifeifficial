import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = resolve(__dirname, "..");

describe("EAS Update delivery profiles", () => {
  it("binds APK builds to separate preview and production update channels", () => {
    const easConfig = JSON.parse(readFileSync(resolve(projectRoot, "eas.json"), "utf8"));

    expect(easConfig.build.preview.channel).toBe("preview");
    expect(easConfig.build.preview.android.buildType).toBe("apk");
    expect(easConfig.build.production.channel).toBe("production");
    expect(easConfig.build.production.android.buildType).toBe("apk");
  });

  it("guards automatic production publishing when native project inputs change", () => {
    const workflow = readFileSync(resolve(projectRoot, ".github/workflows/eas-production-update.yml"), "utf8");

    expect(workflow).toContain("branches: [main]");
    expect(workflow).toContain("app\\.config\\.ts");
    expect(workflow).toContain("requires_new_apk=true");
    expect(workflow).toContain("--channel production");
  });
});
