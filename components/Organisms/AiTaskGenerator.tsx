"use client";

import { useRef, useState, useTransition } from "react";
import Alert from "@/components/Atoms/Alert";
import SparkleIcon from "@/components/Atoms/SparkleIcon";
import Modal from "@/components/Modales/Modal";
import GeneratedTaskCard from "@/components/Molecules/GeneratedTaskCard";
import { useFlashMessage } from "@/components/Providers/FlashMessageProvider";
import { generateTasks } from "@/lib/actions/ai";
import { createGeneratedTasks } from "@/lib/actions/tasks";
import { AI_MAX_PROPOSALS, AI_PROMPT_MAX_LENGTH, validateAiPrompt } from "@/lib/validation";
import type { GeneratedTask } from "@/types/api";

interface AiTaskGeneratorProps {
    projectId: string;
    isOpen: boolean;
    onClose: () => void;
}

/** "1 tâche", "3 tâches" */
function countTasks(count: number): string {
    return `${count} ${count > 1 ? "tâches" : "tâche"}`;
}

/**
 * Content of the AI modal: the request, the proposed tasks and their creation.
 *
 * The proposals are local state: the user can edit and delete them, and nothing is created before
 * "Ajouter les tâches". The state lives as long as this component: the parent creates a new one
 * (`key`) at each opening, so closing the modal discards the proposals.
 *
 * The Server Actions are called directly (not with useActionState): their result becomes a list
 * that the client then changes. `useTransition` gives the pending state of each call.
 */
export default function AiTaskGenerator({ projectId, isOpen, onClose }: AiTaskGeneratorProps) {
    const [tasks, setTasks] = useState<GeneratedTask[]>([]);
    const [prompt, setPrompt] = useState("");
    // Error of the request field
    const [promptError, setPromptError] = useState("");
    // Error of a generation or of a creation
    const [errorMessage, setErrorMessage] = useState("");
    // Result of the last generation, announced to screen readers
    const [resultMessage, setResultMessage] = useState("");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isGenerating, startGeneration] = useTransition();
    const [isCreating, startCreation] = useTransition();
    const { showMessage } = useFlashMessage();
    const promptRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);

    const isBusy = isGenerating || isCreating;

    function handleGenerate(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        // The button stays focusable while busy (aria-disabled): the double submission is stopped here
        if (isBusy) {
            return;
        }

        const error = validateAiPrompt(prompt.trim());
        setPromptError(error);
        setErrorMessage("");
        setResultMessage("");

        if (error) {
            promptRef.current?.focus();
            return;
        }

        if (tasks.length >= AI_MAX_PROPOSALS) {
            setErrorMessage("Ajoutez ou supprimez des tâches avant d'en générer d'autres.");
            return;
        }

        startGeneration(async () => {
            const result = await generateTasks(projectId, prompt);

            if (!result.success) {
                // The request stays in the field, to be sent again or reworded
                setErrorMessage(result.message);
                return;
            }

            // The new proposals are added after the existing ones
            setTasks((current) => [...current, ...result.tasks].slice(0, AI_MAX_PROPOSALS));
            setPrompt("");
            setResultMessage(`${countTasks(result.tasks.length)} ${result.tasks.length > 1 ? "proposées" : "proposée"}.`);
        });
    }

    function handleCreate() {
        if (isBusy) {
            return;
        }

        if (editingId !== null) {
            setErrorMessage("Enregistrez ou annulez la modification en cours avant d'ajouter les tâches.");
            return;
        }

        setErrorMessage("");
        setResultMessage("");

        startCreation(async () => {
            const { createdIds, message } = await createGeneratedTasks(projectId, tasks);

            // Only the proposals that were not created stay in the list
            setTasks((current) => current.filter((task) => !createdIds.includes(task.id)));

            if (message) {
                setErrorMessage(createdIds.length > 0
                    ? `${countTasks(createdIds.length)} sur ${tasks.length} ajoutée(s). Les autres n'ont pas pu l'être : ${message}`
                    : `Aucune tâche n'a été ajoutée : ${message}`);
                return;
            }

            onClose();
            showMessage(`${countTasks(createdIds.length)} ${createdIds.length > 1 ? "ajoutées" : "ajoutée"} au projet.`);
        });
    }

    function saveTask(updatedTask: GeneratedTask) {
        // `map` builds a new array where only the edited task is replaced
        setTasks((current) => current.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
        setEditingId(null);
        setErrorMessage("");
    }

    function deleteTask(id: string) {
        setTasks((current) => current.filter((task) => task.id !== id));
        setEditingId((current) => (current === id ? null : current));
        setResultMessage("Tâche retirée de la liste.");
        // The button that had the focus disappears: the focus goes to the list, or to the field
        if (tasks.length > 1) {
            listRef.current?.focus();
        } else {
            promptRef.current?.focus();
        }
    }

    const statusText = isGenerating
        ? "Génération des tâches en cours…"
        : isCreating
            ? "Ajout des tâches en cours…"
            : resultMessage;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={tasks.length > 0 ? "Vos tâches..." : "Créer une tâche"}
            titleIcon={<SparkleIcon className="size-5 shrink-0 text-primary" />}
        >
            <div className="flex min-h-64 flex-col gap-4">
                {tasks.length > 0 && (
                    <>
                        <ul ref={listRef} tabIndex={-1} aria-label="Tâches proposées" className="flex flex-col gap-4">
                            {tasks.map((task) => (
                                <li key={task.id}>
                                    <GeneratedTaskCard
                                        task={task}
                                        isEditing={editingId === task.id}
                                        onEdit={() => setEditingId(task.id)}
                                        onCancel={() => setEditingId(null)}
                                        onSave={saveTask}
                                        onDelete={() => deleteTask(task.id)}
                                    />
                                </li>
                            ))}
                        </ul>

                        <button
                            type="button"
                            onClick={handleCreate}
                            aria-disabled={isBusy}
                            className="min-h-11 self-center rounded-btn bg-dark px-6 text-sm text-white aria-disabled:cursor-wait aria-disabled:opacity-60"
                        >
                            {isCreating ? "Ajout…" : "+ Ajouter les tâches"}
                        </button>
                    </>
                )}

                {/* Always in the page: a live region must exist before its text changes */}
                <p role="status" className={isBusy ? "text-center text-sm text-text-muted" : "sr-only"}>
                    {statusText}
                </p>

                {errorMessage && <Alert>{errorMessage}</Alert>}

                {/* Request bar, kept at the bottom of the modal while the list scrolls */}
                <form
                    onSubmit={handleGenerate}
                    className="sticky -bottom-6 -mx-6 -mb-6 mt-auto flex flex-col gap-2 border-t border-border bg-surface px-6 py-4 sm:-bottom-8 sm:-mx-8 sm:-mb-8 sm:px-8"
                >
                    <label htmlFor="ai-prompt" className="sr-only">
                        Décrivez les tâches que vous souhaitez ajouter
                    </label>

                    <div className="flex items-center gap-2 rounded-full border border-field-border bg-page py-1 pr-1 pl-4">
                        <input
                            ref={promptRef}
                            id="ai-prompt"
                            type="text"
                            value={prompt}
                            onChange={(event) => setPrompt(event.target.value)}
                            maxLength={AI_PROMPT_MAX_LENGTH}
                            placeholder="Décrivez les tâches que vous souhaitez ajouter..."
                            aria-invalid={promptError ? true : undefined}
                            aria-describedby={promptError ? "ai-prompt-error ai-prompt-notice" : "ai-prompt-notice"}
                            autoComplete="off"
                            className="min-h-11 min-w-0 flex-1 bg-transparent text-sm text-text placeholder:text-text-on-tint"
                        />

                        <button
                            type="submit"
                            aria-label="Générer les tâches"
                            aria-disabled={isBusy}
                            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-white aria-disabled:cursor-wait aria-disabled:opacity-60"
                        >
                            <SparkleIcon className="size-4" />
                        </button>
                    </div>

                    {promptError && (
                        <p id="ai-prompt-error" role="alert" className="text-sm text-todo-text">
                            {promptError}
                        </p>
                    )}

                    <p id="ai-prompt-notice" className="text-xs text-text-muted">
                        Votre demande, le nom et la description du projet sont envoyés à Google Gemini.
                        N&apos;y mettez aucune donnée personnelle ou confidentielle.
                    </p>
                </form>
            </div>
        </Modal>
    );
}
