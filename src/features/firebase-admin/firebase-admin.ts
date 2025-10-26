import { existsSync, readFileSync } from "fs";
import { resolve } from "path";

import {
    DocumentData,
    DocumentReference,
    DocumentSnapshot,
    Firestore,
    Transaction,
    WriteResult,
    getFirestore
} from "firebase-admin/firestore";
import { DecodedIdToken, getAuth } from "firebase-admin/auth";
import { messaging } from "firebase-admin";

const admin = require("firebase-admin");

const resolveServiceAccount = () => {
    if (process.env.FIREBASE_ADMIN_CREDENTIALS) {
        return JSON.parse(process.env.FIREBASE_ADMIN_CREDENTIALS);
    }

    const credentialsFile =
        process.env.FIREBASE_ADMIN_CREDENTIALS_FILE ??
        resolve(process.cwd(), "firebase-admin-service-account.json");

    if (existsSync(credentialsFile)) {
        const fileContent = readFileSync(credentialsFile, "utf8");
        return JSON.parse(fileContent);
    }

    try {
        const imported = require("../../../firebase-admin-credentials");
        return imported.FirebaseAdminCredentialsKey ?? imported;
    } catch (error) {
        throw new Error(
            "Firebase credentials not found. Configure FIREBASE_ADMIN_CREDENTIALS (JSON string), " +
            "FIREBASE_ADMIN_CREDENTIALS_FILE (path), ou crie firebase-admin-credentials.ts exportando FirebaseAdminCredentialsKey."
        );
    }
};

const serviceAccount = resolveServiceAccount();

export const FirebaseApp =
    admin.apps.length ?
        admin.app() :
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });

export const Messaging = () => messaging(FirebaseApp);

let _defaultFirestore: Firestore | undefined;

export const GetDefaultFirestore = (): Firestore => {
    if (!_defaultFirestore) _defaultFirestore = getFirestore();
    return _defaultFirestore;
};

export const GetDocRef = (
    collection: string,
    document: string
) => {
    const db = GetDefaultFirestore();
    return db.collection(collection).doc(document);
};

export const GetDocData = async (
    collection: string,
    document: string,
    baseTransaction: Transaction | undefined = undefined,
    docRef: DocumentReference<DocumentData, DocumentData> | undefined = undefined
) => {
    const db = GetDefaultFirestore();
    let documentSnapshot: DocumentSnapshot<DocumentData, DocumentData>;

    if (!baseTransaction) {
        documentSnapshot = await db.collection(collection).doc(document).get();
    } else {
        const reference = docRef ?? db.collection(collection).doc(document);
        documentSnapshot = await baseTransaction.get(reference);
    }

    return documentSnapshot.data();
};

export const SetDocData = async (
    collection: string,
    document: string,
    data: any,
    baseTransaction: Transaction | undefined = undefined,
    docRef: DocumentReference<DocumentData, DocumentData> | undefined = undefined
): Promise<WriteResult | Transaction> => {
    const db = GetDefaultFirestore();

    if (!baseTransaction) {
        return db.collection(collection).doc(document).set(data);
    }

    const reference = docRef ?? db.collection(collection).doc(document);
    await baseTransaction.set(reference, data);
    return baseTransaction;
};

export async function GetUserIdByToken(baseIdToken: string): Promise<string | undefined> {
    const decodedToken: DecodedIdToken = await getAuth().verifyIdToken(baseIdToken);
    return decodedToken?.uid;
}

