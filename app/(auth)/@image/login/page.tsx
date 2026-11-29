import AuthIllustration from '@/components/Atoms/AuthIllustration';
import loginImage from '@/assets/images/login-bg.jpg';

/**
 * Picture of the sign-in page (parallel route @image).
 */
function LoginImage() {
    return (
        <AuthIllustration src={loginImage} />
    );
}

export default LoginImage;