
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    limit,
    orderBy,
    query,
    serverTimestamp,
    startAfter,
    updateDoc,
    where,
    type DocumentData,
    type QueryDocumentSnapshot,
} from "firebase/firestore";

import type {
    ComboPack,
    ComboPackInput,
} from "./combopacktype";
import { auth, db } from "../../firebase/config";

const COMBO_PACK_COLLECTION = "comboPacks";

/**
 * Get currently authenticated user.
 */
const getCurrentUser = () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
        throw new Error("Please login before performing this action.");
    }

    return currentUser;
};

/**
 * Get creator name from Firebase Auth.
 */
const getCurrentUserName = () => {
    const currentUser = getCurrentUser();

    return (
        currentUser.displayName ||
        currentUser.email ||
        "Admin"
    );
};

/**
 * CREATE COMBO PACK
 */
export const createComboPack = async (
    comboData: ComboPackInput
): Promise<string> => {
    try {
        const currentUser = getCurrentUser();

        const payload = {
            ...comboData,

            // Creator information
            createdBy: currentUser.uid,

            // Timestamps
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        const docRef = await addDoc(
            collection(db, COMBO_PACK_COLLECTION),
            payload
        );

        return docRef.id;
    } catch (error) {
        console.error("CREATE COMBO PACK ERROR:", error);
        throw error;
    }
};

/**
 * UPDATE COMBO PACK
 */

/**
 * UPDATE COMBO PACK
 *
 * 1. Validate authenticated user.
 * 2. Validate combo ID.
 * 3. Check existing combo.
 * 4. Update combo information.
 * 5. Preserve original createdAt and createdBy.
 * 6. Save updatedBy and updatedAt.
 */
export const updateComboPack = async (
    comboId: string,
    comboData: Partial<ComboPackInput>
): Promise<void> => {
    try {
        // 1. Validate authentication
        const currentUser = auth.currentUser;

        if (!currentUser) {
            throw new Error(
                "Please login before updating a combo pack."
            );
        }

        // 2. Validate combo ID
        if (!comboId || !comboId.trim()) {
            throw new Error("Combo Pack ID is required.");
        }

        // 3. Validate combo data
        if (!comboData || Object.keys(comboData).length === 0) {
            throw new Error("No update data provided.");
        }

        // 4. Get existing combo reference
        const comboRef = doc(
            db,
            "comboPacks",
            comboId
        );

        // 5. Check existing combo
        const comboSnapshot = await getDoc(comboRef);

        if (!comboSnapshot.exists()) {
            throw new Error("Combo Pack not found.");
        }

        // 6. Prepare update payload
        const updatePayload = Object.fromEntries(
            Object.entries(comboData).filter(
                ([, value]) => value !== undefined
            )
        );

        // 7. Update Firestore
        await updateDoc(comboRef, {
            ...updatePayload,

            updatedBy: currentUser.uid,

            updatedByName:
                currentUser.displayName ||
                currentUser.email ||
                "Admin",

            updatedAt: serverTimestamp(),
        });

        console.log(
            "COMBO PACK UPDATED SUCCESSFULLY:",
            comboId
        );

    } catch (error) {
        console.error(
            "UPDATE COMBO PACK ERROR:",
            error
        );

        throw error;
    }
};


/**
 * GET SINGLE COMBO PACK
 */
export const getComboPackById = async (
    comboId: string
): Promise<ComboPack | null> => {
    try {
        if (!comboId) {
            throw new Error("Combo Pack ID is required.");
        }

        const comboRef = doc(
            db,
            COMBO_PACK_COLLECTION,
            comboId
        );

        const snapshot = await getDoc(comboRef);

        if (!snapshot.exists()) {
            return null;
        }

        return {
            id: snapshot.id,
            ...snapshot.data(),
        } as ComboPack;
    } catch (error) {
        console.error("GET COMBO PACK ERROR:", error);
        throw error;
    }
};

/**
 * GET ALL COMBO PACKS
 */
export const getAllComboPacks = async (): Promise<ComboPack[]> => {
    try {
        const comboQuery = query(
            collection(db, COMBO_PACK_COLLECTION),
            orderBy("createdAt", "desc")
        );

        const snapshot = await getDocs(comboQuery);

        return snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
        })) as ComboPack[];
    } catch (error) {
        console.error("GET ALL COMBO PACKS ERROR:", error);
        throw error;
    }
};

/**
 * GET COMBO PACKS WITH FILTERS
 */
interface ComboPackFilter {
    status?: string;
    categoryId?: string;
}

export const getFilteredComboPacks = async (
    filters: ComboPackFilter = {}
): Promise<ComboPack[]> => {
    try {
        const constraints = [];

        if (filters.status) {
            constraints.push(
                where("comboStatus", "==", filters.status)
            );
        }

        if (filters.categoryId) {
            constraints.push(
                where("categoryId", "==", filters.categoryId)
            );
        }

        constraints.push(orderBy("createdAt", "desc"));

        const comboQuery = query(
            collection(db, COMBO_PACK_COLLECTION),
            ...constraints
        );

        const snapshot = await getDocs(comboQuery);

        return snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
        })) as ComboPack[];
    } catch (error) {
        console.error("FILTER COMBO PACKS ERROR:", error);
        throw error;
    }
};

/**
 * PAGINATED COMBO PACKS
 *
 * cursor = previous response's nextCursor
 */
interface PaginatedComboPackOptions {
    pageSize?: number;
    cursor?: QueryDocumentSnapshot<DocumentData> | null;
    status?: string;
    categoryId?: string;
    web?: "" | "web";
}

export const getPaginatedComboPacks = async ({
    pageSize = 10,
    cursor = null,
    status,
    categoryId,
    web
}: PaginatedComboPackOptions = {}) => {
    try {
        const constraints = [];

        const today = new Date().toISOString().split("T")[0];

        if (status) {
            constraints.push(
                where("comboStatus", "==", status)
            );
        }

        if (web === "web") {
            constraints.push(
                where("availability.startDate", "<=", today)
            );
        }

        if (categoryId) {
            constraints.push(
                where("categoryId", "==", categoryId)
            );
        }

        constraints.push(orderBy("createdAt", "desc"));

        if (cursor) {
            constraints.push(startAfter(cursor));
        }

        constraints.push(limit(pageSize));

        const comboQuery = query(
            collection(db, COMBO_PACK_COLLECTION),
            ...constraints
        );

        const snapshot = await getDocs(comboQuery);

        let combos = snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
        })) as ComboPack[];

        // Only available combo packs for website
        if (web === "web") {
            combos = combos.filter(
                (item) => item.availability?.endDate >= today
            );
        }

        const nextCursor =
            snapshot.docs.length === pageSize
                ? snapshot.docs[snapshot.docs.length - 1]
                : null;

        return {
            combos,
            nextCursor,
            hasMore: nextCursor !== null,
        };
    } catch (error) {
        console.error("PAGINATED COMBO PACKS ERROR:", error);
        throw error;
    }
};
/**
 * DELETE COMBO PACK
 */
export const deleteComboPack = async (
    comboId: string
): Promise<void> => {
    try {
        if (!comboId) {
            throw new Error("Combo Pack ID is required.");
        }

        getCurrentUser();

        const comboRef = doc(
            db,
            COMBO_PACK_COLLECTION,
            comboId
        );

        const snapshot = await getDoc(comboRef);

        if (!snapshot.exists()) {
            throw new Error("Combo Pack not found.");
        }

        await deleteDoc(comboRef);
    } catch (error) {
        console.error("DELETE COMBO PACK ERROR:", error);
        throw error;
    }
};
