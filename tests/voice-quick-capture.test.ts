import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  storagePut: vi.fn(),
  storageGetSignedUrl: vi.fn(),
  transcribeAudio: vi.fn(),
}));

vi.mock("../server/storage", () => ({
  storagePut: mocks.storagePut,
  storageGetSignedUrl: mocks.storageGetSignedUrl,
}));

vi.mock("../server/_core/voiceTranscription", () => ({
  transcribeAudio: mocks.transcribeAudio,
}));

import { appRouter } from "../server/routers";
import type { TrpcContext } from "../server/_core/context";

function createAnonymousContext(): TrpcContext {
  return {
    user: null,
    manualUserEmail: null,
    manualUserId: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => undefined } as unknown as TrpcContext["res"],
  };
}

describe("voice quick capture", () => {
  beforeEach(() => {
    mocks.storagePut.mockReset();
    mocks.storageGetSignedUrl.mockReset();
    mocks.transcribeAudio.mockReset();
    mocks.storagePut.mockResolvedValue({ key: "voice-captures/test.m4a", url: "/manus-storage/voice-captures/test.m4a" });
    mocks.storageGetSignedUrl.mockResolvedValue("https://storage.example.test/voice-captures/test.m4a");
    mocks.transcribeAudio.mockResolvedValue({ text: "أضف مهمة مراجعة التقرير", language: "ar", duration: 2, task: "transcribe", segments: [] });
  });

  it("uploads the audio and transcribes it without requiring a server-side manual session", async () => {
    const caller = appRouter.createCaller(createAnonymousContext());
    const recording = Buffer.from("valid voice recording payload for test coverage that is deliberately longer than the minimum binary size accepted by the voice-capture endpoint").toString("base64");

    const result = await caller.voiceQuickCapture.process({ audioBase64: recording, contentType: "audio/m4a" });

    expect(result.text).toBe("أضف مهمة مراجعة التقرير");
    expect(mocks.storagePut).toHaveBeenCalledWith(expect.stringMatching(/^voice-captures\/.+\.m4a$/), expect.any(Buffer), "audio/m4a");
    expect(mocks.storageGetSignedUrl).toHaveBeenCalledWith("voice-captures/test.m4a");
    expect(mocks.transcribeAudio).toHaveBeenCalledWith(expect.objectContaining({ audioUrl: "https://storage.example.test/voice-captures/test.m4a", language: "ar" }));
  });
});
