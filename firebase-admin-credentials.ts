export const FirebaseAdminCredentialsKey = (() => {
    if (process.env.FIREBASE_ADMIN_CREDENTIALS) {
        return JSON.parse(process.env.FIREBASE_ADMIN_CREDENTIALS);
    }

    throw new Error(
        "Configure FIREBASE_ADMIN_CREDENTIALS (JSON string) ou FIREBASE_ADMIN_CREDENTIALS_FILE apontando para o JSON da service account."
    );
})();

