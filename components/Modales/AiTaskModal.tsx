"use client";

import { useState } from "react";
import SparkleIcon from "@/components/Atoms/SparkleIcon";
import AiTaskGenerator from "@/components/Organisms/AiTaskGenerator";

interface AiTaskModalProps {
    projectId: string;
}

/**
 * "IA" button of the project page and the AI task generation modal.
 * Owns the open/closed state; the content of the modal is in AiTaskGenerator.
 */
export default function AiTaskModal({ projectId }: AiTaskModalProps) {
    const [isOpen, setIsOpen] = useState(false);
    // Changes at each opening: React then creates a new generator, with an empty list
    const [openingCount, setOpeningCount] = useState(0);

    function openModal() {
        setOpeningCount((count) => count + 1);
        setIsOpen(true);
    }

    return (
        <div>
            <button
                type="button"
                onClick={openModal}
                aria-label="IA : générer des tâches"
                className="flex min-h-11 items-center gap-2 rounded-btn bg-primary-strong px-5 py-3 text-sm text-white"
            >
                <SparkleIcon className="size-4" />
                IA
            </button>

            <AiTaskGenerator
                key={openingCount}
                projectId={projectId}
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
            />
        </div>
    );
}
