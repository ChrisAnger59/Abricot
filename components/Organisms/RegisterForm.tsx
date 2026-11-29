"use client";

import { useActionState } from "react";
import { register } from "@/lib/actions/auth";
import FormField from "@/components/Atoms/FormField";
import Alert from "@/components/Atoms/Alert"
import type { FormState } from "@/types/api";

const initialState: FormState = {};

/**
 * Sign-up form. `autoComplete` tells the browser the purpose of each field (WCAG 1.3.5).
 */

export default function RegisterForm() {
  const [state, formAction, isPending] = useActionState(register, initialState);

  return (
    

    <form className="flex flex-col gap-5" action={formAction}>
        <h1 className="text-center text-primary text-[xx-large] font-semibold">Inscription</h1>

        <FormField
            id="email"
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            defaultValue={state.values?.email}
            error={state.fieldErrors?.email}
            required
        />

        <FormField
            id="password"
            label="Mot de passe"
            type="password"
            name="password"
            autoComplete="new-password"
            error={state.fieldErrors?.password}
            required
        />

        <FormField
            id="name"
            label="Nom et Prénom"
            type="text"
            name="name"
            autoComplete="name"
            defaultValue={state.values?.name}
            error={state.fieldErrors?.name}
            required
        />

        {state.message &&
            <Alert>{state.message}</Alert>
        }

        <button className="rounded-btn bg-dark text-surface p-4" disabled={isPending}>
            {isPending ? "Inscription…" : "S'Inscrire"}
        </button>
    </form>
  );
}