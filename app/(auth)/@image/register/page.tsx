import AuthIllustration from '@/components/Atoms/AuthIllustration';
import registerImage from '@/assets/images/register-bg.jpg';

/**
 * Picture of the sign-up page (parallel route @image).
 */
function RegisterImage() {
    return (
        <AuthIllustration src={registerImage} />
    );
}

export default RegisterImage;