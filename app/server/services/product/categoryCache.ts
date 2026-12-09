
import {
    collection,
    getDocs,
} from "firebase/firestore";

import { db } from "../../firebase/config";

const CATEGORY_COLLECTION = "categories";

let categoryCache: Map<string, string> | null = null;

let pendingRequest: Promise<Map<string, string>> | null = null;

export async function getCategoryMap(): Promise<Map<string, string>> {

    // Return cached categories
    if (categoryCache !== null) {
        return categoryCache;
    }

    // Prevent duplicate simultaneous requests
    if (pendingRequest) {
        return pendingRequest;
    }

    pendingRequest = (async () => {
        try {
            const snapshot = await getDocs(
                collection(db, CATEGORY_COLLECTION)
            );

            const categories = new Map<string, string>();

            snapshot.forEach((categoryDoc) => {
                const data = categoryDoc.data();

                categories.set(
                    categoryDoc.id,
                    data.name || "Uncategorized"
                );
            });

            categoryCache = categories;

            return categories;

        } finally {
            pendingRequest = null;
        }
    })();

    return pendingRequest;
}

// Clear cache when category changes
export function clearCategoryCache(): void {
    categoryCache = null;
}
