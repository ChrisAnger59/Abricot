"use server";

import { refresh } from "next/cache";
import { apiFetch, getFieldErrors } from "@/lib/api";
import { AI_MAX_PROPOSALS, getString, isRecord, validateGeneratedTask, validateTaskForm } from "@/lib/validation";
import type { CreationResult, FormState, GeneratedTask, TaskData } from "@/types/api";

/**
 * Reads the fields of the task form (shared by createTask and updateTask).
 * Not exported: in a "use server" file, only Server Actions can be exported.
 */
function readTaskForm(formData: FormData) {
    return {
        title: getString(formData, "title"),
        description: getString(formData, "description"),
        dueDate: getString(formData, "dueDate"),
        status: getString(formData, "status"),
        // One "assigneeIds" value per checked box
        assigneeIds: formData.getAll("assigneeIds").filter((value): value is string => typeof value === "string"),
    };
}

/** Path of a project in the API, with the id encoded since it comes from the URL */
function getProjectPath(projectId: string): string {
    return `/projects/${encodeURIComponent(projectId)}`;
}

/**
 * Creates a task in a project, with its assignees and its status.
 *
 * NOTE: the API ignores `status` when creating a task (it is always "TODO"), but accepts it
 * when updating. A status other than "TODO" therefore costs a second call: PUT after POST.
 * If that second call fails, the task exists with the status "TODO": the confirmation message
 * says so, instead of an error that would make the user create the task a second time.
 *
 * `projectId` is the first argument: the form binds it with `createTask.bind(null, projectId)`,
 * then useActionState adds the previous state and the form data. It is not a hidden field,
 * which the user could edit (the API checks the access to the project anyway).
 *
 * All the rules are checked here before calling the API.
 *
 * @param projectId - Id of the project the task is created in
 * @param _prevState - Previous state of the form, required by useActionState (unused)
 * @param formData - Data sent by the form
 * @returns The errors or the confirmation to display, and the values to display again
 */
export async function createTask(projectId: string, _prevState: FormState, formData: FormData): Promise<FormState> {
    const { title, description, dueDate, status, assigneeIds } = readTaskForm(formData);

    const values = { title, description, dueDate, status };

    const fieldErrors = validateTaskForm(title, description, dueDate, status);

    if (Object.keys(fieldErrors).length > 0) {
        return { fieldErrors, values };
    }

    const projectPath = getProjectPath(projectId);

    const result = await apiFetch<TaskData>(`${projectPath}/tasks`, {
        method: "POST",
        body: JSON.stringify({ title, description, dueDate, assigneeIds }),
    });

    if (!result.success) {
        return {
            message: result.message,
            fieldErrors: getFieldErrors(result),
            values
        };
    }

    if (status !== "TODO") {
        const statusResult = await apiFetch<TaskData>(`${projectPath}/tasks/${result.data.task.id}`, {
            method: "PUT",
            body: JSON.stringify({ status }),
        });

        if (!statusResult.success) {
            // The task was created: refresh the list before telling the user
            refresh();

            return { success: "Tâche créée, mais son statut n'a pas pu être appliqué : elle est « À faire »." };
        }
    }

    refresh();

    return { success: "Tâche créée avec succès !" };
}

/**
 * Creates the proposals of the AI that the user kept.
 *
 * The browser sends them back after review and edition: every task is checked again here, and
 * nothing is created if one of them is invalid.
 *
 * NOTE: the API has no route to create several tasks: one POST per task. They are sent one after
 * the other (`await` in a loop) to keep their order; the loop stops at the first failure, and the
 * ids of the tasks already created are returned so that only the others stay on screen.
 *
 * @param projectId - Id of the project
 * @param tasks - The proposals to create
 */
export async function createGeneratedTasks(projectId: string, tasks: GeneratedTask[]): Promise<CreationResult> {
    // A Server Action can be called with any value: the type is not a guarantee at run time
    const isValidList = Array.isArray(tasks) && tasks.length > 0 && tasks.length <= AI_MAX_PROPOSALS
        && tasks.every((task) =>
            isRecord(task)
            && typeof task.id === "string"
            && typeof task.title === "string"
            && typeof task.description === "string"
            && typeof task.priority === "string"
            && typeof task.dueDate === "string"
            && Object.keys(validateGeneratedTask(task.title.trim(), task.description.trim(), task.priority, task.dueDate)).length === 0
        );

    if (!isValidList) {
        return { createdIds: [], message: "Certaines tâches sont invalides : vérifiez-les avant de les ajouter." };
    }

    const createdIds: string[] = [];
    let failureMessage: string | undefined;

    for (const task of tasks) {
        const result = await apiFetch<TaskData>(`${getProjectPath(projectId)}/tasks`, {
            method: "POST",
            body: JSON.stringify({
                title: task.title.trim(),
                description: task.description.trim(),
                priority: task.priority,
                // An undefined property is left out of the JSON: no due date
                dueDate: task.dueDate || undefined,
            }),
        });

        if (!result.success) {
            failureMessage = result.message;
            break;
        }

        createdIds.push(task.id);
    }

    if (createdIds.length > 0) {
        refresh();
    }

    return { createdIds, message: failureMessage };
}

/**
 * Updates a task: title, description, due date, assignees and status, in a single call.
 *
 * NOTE: unlike the creation, PUT accepts the status, so there is no second call.
 * The assignees are replaced as a whole: the API keeps exactly the ids it receives, and an
 * empty array removes everyone (checked with real calls).
 *
 * `projectId` and `taskId` are bound by the form, like in createTask.
 *
 * @param projectId - Id of the project the task belongs to
 * @param taskId - Id of the task to update
 * @param _prevState - Previous state of the form, required by useActionState (unused)
 * @param formData - Data sent by the form
 * @returns The errors or the confirmation to display, and the values to display again
 */
export async function updateTask(projectId: string, taskId: string, _prevState: FormState, formData: FormData): Promise<FormState> {
    const { title, description, dueDate, status, assigneeIds } = readTaskForm(formData);

    const values = { title, description, dueDate, status };

    const fieldErrors = validateTaskForm(title, description, dueDate, status);

    if (Object.keys(fieldErrors).length > 0) {
        return { fieldErrors, values };
    }

    const result = await apiFetch<TaskData>(`${getProjectPath(projectId)}/tasks/${encodeURIComponent(taskId)}`, {
        method: "PUT",
        body: JSON.stringify({ title, description, dueDate, status, assigneeIds }),
    });

    if (!result.success) {
        return {
            message: result.message,
            fieldErrors: getFieldErrors(result),
            values
        };
    }

    refresh();

    return { success: "Tâche modifiée avec succès !" };
}

/**
 * Deletes a task.
 *
 * A task that no longer exists (404 TASK_NOT_FOUND, e.g. deleted from another tab) is not an
 * error for the user: the goal "this task is gone" is reached, so the list is refreshed and the
 * message says what happened.
 *
 * @param projectId - Id of the project the task belongs to
 * @param taskId - Id of the task to delete
 */
export async function deleteTask(projectId: string, taskId: string): Promise<FormState> {
    // NOTE: the API answers without a "data" field for a deletion
    const result = await apiFetch<undefined>(`${getProjectPath(projectId)}/tasks/${encodeURIComponent(taskId)}`, {
        method: "DELETE",
    });

    if (!result.success) {
        if (result.error === "TASK_NOT_FOUND") {
            refresh();

            return { success: "Cette tâche n'existe plus : la liste a été actualisée." };
        }

        return { message: result.message };
    }

    refresh();

    return { success: "Tâche supprimée." };
}
