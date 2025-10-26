import { AppConfigService } from "../app-config-service/app-config-service";
import { EnvironmentHandler } from "../environment-handler/environment-handler";
import { SetDocData } from "../firebase-admin/firebase-admin";
import { _timeService, FakeTimeDocument } from "../time-service/time-service";

export class DataMigrationsActions {
    static RegisterInitialAppConfigDocument = async () => {
        const document = AppConfigService.GetDefaultAppConfigDocument();
        await AppConfigService.SetAppConfigDocument(document);
    };

    static RegisterInitialFakeTimeConfig = async () => {
        const fakeTimeDocument: FakeTimeDocument = {
            FakeUtcNotDate: new Date().toISOString()
        };

        await _timeService.SetTimeDocument(fakeTimeDocument);
    };

    static EnsureSystemMetadataDocument = async () => {
        const utcNow = new Date().toISOString();

        const document = {
            CreatedAt: utcNow,
            UpdatedAt: utcNow,
            Version: "1.0.0"
        };

        await SetDocData(
            EnvironmentHandler.GetEnvironmentCollectionPrefix() + "system-private",
            "metadata",
            document
        );
    };
}

