import { getCurrentUser } from "@/lib/user";
import AvatarLink from "@/components/Molecules/AvatarLink";

/**
 * Avatar of the signed-in user in the header. Server component: reads the user, then lets
 * AvatarLink handle the active state.
 */
export default async function UserAvatar() {
    const user = await getCurrentUser();
    const name = user ? user.name : "";

    return (
        <AvatarLink name={name} />
    );
}