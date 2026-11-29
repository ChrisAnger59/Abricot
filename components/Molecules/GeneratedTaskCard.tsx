"use client";

import { useState } from "react";
import FormField from "@/components/Atoms/FormField";
import TextAreaField from "@/components/Atoms/TextAreaField";
import { formatDueDate } from "@/lib/utils";
import { TASK_PRIORITIES, getString, isTaskPriority, validateGeneratedTask } from "@/lib/validation";
import type { GeneratedTask, TaskPriority } from "@/types/api";

// The priority is always written in words
const PRIORITY_LABELS: Record<TaskPriority, string> = {
    LOW: "Basse",
    MEDIUM: "Moyenne",
    HIGH: "Haute",
    URGENT: "Urgente",
};

const ACTION_CLASSES = "min-h-11 rounded-btn px-3 text-sm text-text-muted underline hover:text-text";

interface GeneratedTaskCardProps {
    task: GeneratedTask;
    // True when the card shows its edit form (one card at a time, chosen by the parent)
    isEditing: boolean;
    onEdit: () => void;
    onCancel: () => void;
    onSave: (task: GeneratedTask) => void;
    onDelete: () => void;
}

/**
 * One task proposed by the AI, before its creation: read mode, or edit mode in the same card.
 *
 * Nothing is sent to the server here: the changes stay in the list of proposals until the user
 * adds the tasks. The title is an <h3> (h2 = title of the modal).
 */
export default function GeneratedTaskCard({ task, isEditing, onEdit, onCancel, onSave, onDelete }: GeneratedTaskCardProps) {
    const [errors, setErrors] = useState<Record<string, string>>({});
    // After an edition, the focus goes back to "Modifier" instead of being lost
    const [shouldRestoreFocus, setShouldRestoreFocus] = useState(false);

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        // No page reload: the form is handled here
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const title = getString(formData, "title");
        const description = getString(formData, "description");
        const priority = getString(formData, "priority");
        const dueDate = getString(formData, "dueDate");

        const newErrors = validateGeneratedTask(title, description, priority, dueDate);
        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0 || !isTaskPriority(priority)) {
            return;
        }

        setShouldRestoreFocus(true);
        onSave({ id: task.id, title, description, priority, dueDate });
    }

    function handleCancel() {
        setErrors({});
        setShouldRestoreFocus(true);
        onCancel();
    }

    if (isEditing) {
        return (
            <form
                onSubmit={handleSubmit}
                aria-label={`Modifier la tâche ${task.title}`}
                className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4"
            >
                {/* Uncontrolled fields: defaultValue fills them, FormData reads them on submit */}
                <FormField
                    id={`ai-${task.id}-title`}
                    name="title"
                    label="Titre"
                    required
                    defaultValue={task.title}
                    error={errors.title}
                    autoFocus
                />

                <TextAreaField
                    id={`ai-${task.id}-description`}
                    name="description"
                    label="Description"
                    required
                    rows={3}
                    defaultValue={task.description}
                    error={errors.description}
                />

                <div className="flex flex-col gap-2">
                    <label htmlFor={`ai-${task.id}-priority`} className="text-sm">Priorité</label>
                    <select
                        id={`ai-${task.id}-priority`}
                        name="priority"
                        defaultValue={task.priority}
                        className="min-h-11 rounded-btn border border-field-border bg-surface px-4 text-sm"
                    >
                        {TASK_PRIORITIES.map((priority) => (
                            <option key={priority} value={priority}>{PRIORITY_LABELS[priority]}</option>
                        ))}
                    </select>
                </div>

                <FormField
                    id={`ai-${task.id}-dueDate`}
                    name="dueDate"
                    type="date"
                    label="Échéance (facultative)"
                    defaultValue={task.dueDate}
                    error={errors.dueDate}
                />

                <div className="flex flex-wrap justify-end gap-2">
                    <button type="button" onClick={handleCancel} className={ACTION_CLASSES}>
                        Annuler
                    </button>
                    <button type="submit" className="min-h-11 rounded-btn bg-dark px-6 text-sm text-white">
                        Enregistrer
                    </button>
                </div>
            </form>
        );
    }

    return (
        <article className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4">
            <div className="flex flex-col gap-1">
                <h3 className="font-heading text-base font-semibold text-text">{task.title}</h3>
                <p className="text-sm text-text-muted">{task.description}</p>
            </div>

            <p className="text-xs text-text-muted">
                Priorité : <span className="text-text">{PRIORITY_LABELS[task.priority]}</span>
                {task.dueDate && (
                    <>
                        {" · Échéance : "}
                        <time dateTime={task.dueDate} className="text-text">{formatDueDate(task.dueDate)}</time>
                    </>
                )}
            </p>

            {/* The accessible names start with the visible word and say which task is concerned */}
            <div className="flex flex-wrap items-center gap-1">
                <button type="button" onClick={onDelete} aria-label={`Supprimer la tâche ${task.title}`} className={ACTION_CLASSES}>
                    Supprimer
                </button>
                <span aria-hidden="true" className="text-border">|</span>
                <button
                    type="button"
                    onClick={onEdit}
                    aria-label={`Modifier la tâche ${task.title}`}
                    autoFocus={shouldRestoreFocus}
                    className={ACTION_CLASSES}
                >
                    Modifier
                </button>
            </div>
        </article>
    );
}
