import { DocumentData, DocumentSnapshot } from "firebase-admin/firestore";

import { GetDefaultFirestore, SetDocData } from "../firebase-admin/firebase-admin";
import { EnvironmentHandler } from "../environment-handler/environment-handler";

export class AppConfigService {
    static AppConfigDocument: AppConfigDocument;

    TryToSubscribeAllListeners = () => {
        const db = GetDefaultFirestore();

        db.collection(EnvironmentHandler.GetEnvironmentCollectionPrefix() + "app-config-public")
            .doc("app-config")
            .onSnapshot(this.OnAppConfigUpdate);
    };

    OnAppConfigUpdate = (doc: DocumentSnapshot<DocumentData, DocumentData>) => {
        AppConfigService.AppConfigDocument = doc.data() as AppConfigDocument;
    };

    static GetAppConfigDocument = () => {
        if (!AppConfigService.AppConfigDocument) {
            AppConfigService.AppConfigDocument = AppConfigService.GetDefaultAppConfigDocument();
        }

        return AppConfigService.AppConfigDocument;
    };

    static SetAppConfigDocument = async (document: AppConfigDocument) => {
        await SetDocData(
            EnvironmentHandler.GetEnvironmentCollectionPrefix() + "app-config-public",
            "app-config",
            document
        );
    };

    static GetDefaultAppConfigDocument = (): AppConfigDocument => ({
        ApiName: process.env.APP_NAME ?? "base-api-project",
        ApiVersion: "1.0.0",
        FeatureFlags: {},
        Metadata: {
            CreatedAt: new Date().toISOString(),
            UpdatedAt: new Date().toISOString()
        }
    });
}

export const _appConfigService = new AppConfigService();

export interface AppConfigDocument {
    ApiName: string;
    ApiVersion: string;
    FeatureFlags: { [key: string]: boolean };
    Metadata: {
        CreatedAt: string;
        UpdatedAt: string;
    };
}

