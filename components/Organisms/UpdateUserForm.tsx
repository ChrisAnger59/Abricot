"use client";

import { useActionState } from "react";
import FormField from "@/components/Atoms/FormField";
import { updateUser } from "@/lib/actions/auth";
import Alert from "@/components/Atoms/Alert";
import type { FormState, User } from "@/types/api";

interface ProfileFormProps {
    user: User;
}

const initialState: FormState = {};

/**
 * Profile form: name, e-mail and, optionally, a new password.
 */

export default function UpdateUserForm({ user }: ProfileFormProps) {
    const [state, formAction, isPending] = useActionState(updateUser, initialState);

    return (
        <form action={formAction} className="flex flex-col gap-6">
            <div>
                <h1 className="font-heading text-lg font-bold">Mon compte</h1>
                {/* A paragraph: the name is not the title of a section */}
                <p className="text-text-muted">{user.name}</p>
            </div>
            <FormField
                id="name"
                label="Nom"
                type="text"
                name="name"
                autoComplete="name"
                defaultValue={state.values?.name ?? user.name}
                error={state.fieldErrors?.name}
                required
            />

            <FormField
                id="email"
                label="Email"
                type="email"
                name="email"
                autoComplete="email"
                defaultValue={state.values?.email ?? user.email}
                error={state.fieldErrors?.email}
                required
            />

            <FormField
                id="currentPassword"
                label="Mot de passe actuel"
                type="password"
                name="currentPassword"
                autoComplete="current-password"
                error={state.fieldErrors?.currentPassword}
            />

            <FormField
                id="newPassword"
                label="Nouveau mot de passe"
                type="password"
                name="newPassword"
                autoComplete="new-password"
                error={state.fieldErrors?.newPassword}
            />

            {state.message &&
                <Alert>{state.message}</Alert>
            }

            {state.success &&
                <Alert variant="success">{state.success}</Alert>
            }

            <button
                type="submit"
                disabled={isPending}
                className="self-start rounded-btn bg-dark px-6 py-3 text-sm text-white disabled:opacity-50"
            >
                {isPending ? "Enregistrement..." : "Modifier les informations"}
            </button>
        </form>
    );
}