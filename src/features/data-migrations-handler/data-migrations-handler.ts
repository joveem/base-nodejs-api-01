import { EnvironmentHandler } from "../environment-handler/environment-handler";
import { GetDocData, SetDocData } from "../firebase-admin/firebase-admin";
import { DataMigrationsActions } from "./data-migrations-actions";

export class DataMigrationsHandler {
    static _orderedMigrationsActionsToRun: MigrationAction[] = [
        {
            Version: 1,
            ActionsList: [
                DataMigrationsActions.RegisterInitialAppConfigDocument,
                DataMigrationsActions.RegisterInitialFakeTimeConfig,
                DataMigrationsActions.EnsureSystemMetadataDocument
            ]
        }
    ];

    static GetMigrationData = async () => {
        let document: MigrationDataDocument | undefined =
            await GetDocData(
                EnvironmentHandler.GetEnvironmentCollectionPrefix() + "data-migrations",
                "migrations-data"
            ) as MigrationDataDocument | undefined;

        if (!document) {
            document = {
                CurrentVersion: 0,
                ExecutionsRegistersByVersion: {}
            };
        }

        return document;
    };

    static SetMigrationData = async (document: MigrationDataDocument) => {
        await SetDocData(
            EnvironmentHandler.GetEnvironmentCollectionPrefix() + "data-migrations",
            "migrations-data",
            document
        );
    };

    static HandleDataMigrations = async (onFinishCallback: () => void) => {
        console.log("> data migrations handling started...");

        const migrationDataDocument = await DataMigrationsHandler.GetMigrationData();
        const initialMigrationVersion = migrationDataDocument.CurrentVersion;
        let currentMigrationVersion = migrationDataDocument.CurrentVersion;

        for (const migrationAction of DataMigrationsHandler._orderedMigrationsActionsToRun) {
            if (migrationAction.Version > currentMigrationVersion) {
                for (const action of migrationAction.ActionsList) {
                    await action();
                }

                currentMigrationVersion = migrationAction.Version;

                const utcNow = new Date();
                const migrationExecutionRegister: MigrationExecutionRegister = {
                    Version: migrationAction.Version,
                    ExecutionUtcDate: utcNow.toISOString()
                };

                migrationDataDocument.ExecutionsRegistersByVersion[currentMigrationVersion] =
                    migrationExecutionRegister;
            }
        }

        migrationDataDocument.CurrentVersion = currentMigrationVersion;
        await DataMigrationsHandler.SetMigrationData(migrationDataDocument);

        console.log(
            "> data migrations handling finished!",
            "| initial =", initialMigrationVersion,
            "| current =", currentMigrationVersion
        );

        onFinishCallback();
    };
}

interface MigrationAction {
    Version: number;
    ActionsList: Array<() => Promise<void>>;
}

export interface MigrationDataDocument {
    CurrentVersion: number;
    ExecutionsRegistersByVersion: { [key: number]: MigrationExecutionRegister };
}

export interface MigrationExecutionRegister {
    Version: number;
    ExecutionUtcDate: string;
}

