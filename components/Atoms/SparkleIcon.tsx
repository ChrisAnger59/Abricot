interface IconProps {
    className?: string;
}

/**
 * Four-pointed star, the mark of the AI features on the mockups.
 * Decorative: the text or the accessible name next to it carries the meaning.
 */
export default function SparkleIcon({ className }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={className}
        >
            <path d="M12 2c.9 5.6 4.4 9.1 10 10-5.6.9-9.1 4.4-10 10-.9-5.6-4.4-9.1-10-10C7.6 11.1 11.1 7.6 12 2Z" />
        </svg>
    );
}
