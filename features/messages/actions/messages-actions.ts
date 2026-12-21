"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/features/auth/action/require-user";
import { prisma } from "@/lib/db";
import type { MessageRole } from "@/lib/generated/prisma/client";

export type MessageItem = {
    id: string;
    conversationId: string;
    role: MessageRole;
    status: "PENDING" | "COMPLETE" | "ERROR";
    content: string;
    createdAt: Date;
    updatedAt: Date;
}

async function assertOwnConversation(conversationId: string, userId: string) {
    const conversation = await prisma.conversation.findFirst({
        where: {
            id: conversationId,
            userId
        },
    });

    if (!conversation) {
        throw new Error("Conversation not found");
    }

    return conversation;
}

export async function listMessages(conversationId: string): Promise<MessageItem[]> {
    const user = await requireUser();

    await assertOwnConversation(conversationId, user.id);

    return prisma.message.findMany({
        where: {
            conversationId,
        },
        orderBy: {
            createdAt: "asc",
        },
        select: {
            id: true,
            conversationId: true,
            role: true,
            status: true,
            content: true,
            createdAt: true,
            updatedAt: true,
        },
    });
}

export async function createMessage(conversationId: string, content: string) {
    const user = await requireUser();
    const conversation = await assertOwnConversation(conversationId, user.id);

    const trimmedContent = content.trim();

    if (!trimmedContent) {
        throw new Error("Message cannot be emoty");
    }

    const message = await prisma.message.create({
        data: {
            conversationId,
            role: "USER",
            status: "COMPLETE",
            content: trimmedContent,
        },
    });

    const shouldRename = conversation.title === "New Chat" || conversation.title.trim() === "";

    await prisma.conversation.update({
        where: {
            id: conversationId,
        },
        data: {
            lastMessageAt: new Date(),
            ...(shouldRename ? {
                title: trimmedContent.length > 48 ? `${trimmedContent.slice(0, 48)}...` : trimmedContent
            } : {}),
        },
    });

    revalidatePath("/");
    revalidatePath(`/c/$${conversationId}`);

    return message;
}

export async function updateMessage(messageId: string, content: string) {
    const user = await requireUser();
    const trimmedContent = content.trim();

    if (!trimmedContent) {
        throw new Error("Message cannot be empty");
    }

    const existingMessage = await prisma.message.findUnique({
        where: { id: messageId },
        include: { conversation: true },
    });

    if (!existingMessage || existingMessage.conversation.userId !== user.id) {
        throw new Error("Message not found");
    }

    const updatedMessage = await prisma.message.update({
        where: { id: messageId },
        data: { content: trimmedContent },
    });

    revalidatePath(`/c/${existingMessage.conversationId}`);
    return updateMessage;
}

export async function deleteMessage(messageId: string) {
    const user = await requireUser();

    const existingMessage = await prisma.message.findUnique({
        where: { id: messageId },
        include: { conversation: true },
    });

    if (!existingMessage || existingMessage.conversation.userId !== user.id) {
        throw new Error("Message not found");
    }

    await prisma.message.delete({
        where: {
            id: messageId
        }
    });

    revalidatePath(`/c/${existingMessage.conversationId}`);
    return {
        id: messageId,
        conversationId: existingMessage.conversationId
    }
}
