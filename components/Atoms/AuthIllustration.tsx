import Image, { type StaticImageData } from 'next/image';

interface AuthIllustrationProps {
    src: StaticImageData;
}

/**
 * Picture of the sign-in and sign-up pages. Purely decorative: its alt text is empty, so screen
 * readers skip it.
 */
function AuthIllustration({ src }: AuthIllustrationProps) {
    return (
        <Image
            src={src}
            alt=""
            fill
            priority
            className='object-cover'
            sizes="(min-width: 1024px) 60vw, 100vw"
        />
    );
}

export default AuthIllustration;