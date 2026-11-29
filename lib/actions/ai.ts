"use server";

import { requestTaskSuggestions, type AiFailure } from "@/lib/ai";
import { apiFetch } from "@/lib/api";
import { validateAiPrompt } from "@/lib/validation";
import type { GenerationResult, ProjectData } from "@/types/api";

// Messages shown to the user: no technical detail
const AI_FAILURE_MESSAGES: Record<AiFailure, string> = {
    NOT_CONFIGURED: "Le service d'IA n'est pas configuré. Contactez l'administrateur.",
    QUOTA: "Le quota du service d'IA est atteint. Réessayez plus tard.",
    UNAVAILABLE: "Le service d'IA ne répond pas. Réessayez plus tard.",
    INVALID_RESPONSE: "L'IA n'a pas renvoyé de tâches exploitables. Reformulez votre demande.",
};

/**
 * Proposes tasks for a project from a request written by the user. Creates nothing.
 *
 * The project is read first with the token of the user: the API refuses it (403) to someone
 * without access, so nobody can spend the AI quota without being signed in and on a project of
 * their own. Its name and description give the context to the model.
 *
 * A Server Action can be called with any value: the types are not a guarantee at run time.
 *
 * @param projectId - Id of the project
 * @param prompt - What the user asks for
 */
export async function generateTasks(projectId: string, prompt: string): Promise<GenerationResult> {
    const cleanPrompt = typeof prompt === "string" ? prompt.trim() : "";
    const promptError = validateAiPrompt(cleanPrompt);

    if (promptError) {
        return { success: false, message: promptError };
    }

    const project = await apiFetch<ProjectData>(`/projects/${encodeURIComponent(projectId)}`);

    if (!project.success) {
        return { success: false, message: project.message };
    }

    const answer = await requestTaskSuggestions({
        projectName: project.data.project.name,
        projectDescription: project.data.project.description ?? "",
        prompt: cleanPrompt,
    });

    if (!answer.success) {
        return { success: false, message: AI_FAILURE_MESSAGES[answer.error] };
    }

    return {
        success: true,
        tasks: answer.tasks.map((task) => ({ ...task, id: crypto.randomUUID(), dueDate: "" })),
    };
}
