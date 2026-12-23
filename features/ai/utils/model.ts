import { openai, createOpenAI } from "@ai-sdk/openai";

export const DEFAULT_CHAT_MODEL = "openrouter/free"

export function getChatModel(modelId?: string | null) {
    return openai(modelId || DEFAULT_CHAT_MODEL);
}

export function getOpenrouterChatModel(modelId?: string | null) {
    const openRouter = createOpenAI({
        baseURL: "https://openrouter.ai/api/v1",
        apiKey: process.env.OPENROUTER_KEY,
        name: "openrouter"
    });

    return openRouter.chat(modelId || DEFAULT_CHAT_MODEL);
}