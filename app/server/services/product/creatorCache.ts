
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase/config";

const creatorCache = new Map<string, string>();

const pendingRequests = new Map<string, Promise<string>>();

export async function getCreatorName(uid: string): Promise<string> {
    if (!uid) return "Unknown";

    // Check cache
    const cachedName = creatorCache.get(uid);

    if (cachedName !== undefined) {
        return cachedName;
    }

    // Check pending request
    const pending = pendingRequests.get(uid);

    if (pending) {
        return pending;
    }

    const request = (async (): Promise<string> => {
        try {
            const userRef = doc(db, "users", uid);

            const userSnapshot = await getDoc(userRef);

            if (!userSnapshot.exists()) {
                creatorCache.set(uid, "Unknown");
                return "Unknown";
            }

            const userData = userSnapshot.data();

            const name =
                userData.name ||
                userData.displayName ||
                userData.fullName ||
                "Unknown";

            creatorCache.set(uid, name);

            return name;

        } finally {
            pendingRequests.delete(uid);
        }
    })();

    pendingRequests.set(uid, request);

    return request;
}

// Optional: clear cache when user profile is updated.
export function clearCreatorCache(uid?: string): void {
    if (uid) {
        creatorCache.delete(uid);
        return;
    }

    creatorCache.clear();
}
