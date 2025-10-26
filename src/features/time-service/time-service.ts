import { DocumentSnapshot, DocumentData } from "firebase-admin/firestore";

import { EnvironmentHandler } from "../environment-handler/environment-handler";
import { GetDefaultFirestore, SetDocData } from "../firebase-admin/firebase-admin";

export class TimeService {
    OnFakeTimeUpdateCallback: (() => void) | undefined = undefined;

    private _hasToForceFakeTime: boolean;
    private _fakeTimeDate: Date;

    constructor() {
        this._hasToForceFakeTime =
            (process.env.FORCE_FAKE_TIME ?? "false").toLowerCase() === "true";

        const defaultFake = process.env.FAKE_TIME_DEFAULT ?? new Date().toISOString();
        this._fakeTimeDate = new Date(defaultFake);
    }

    GetUtcNow = () => {
        return this._hasToForceFakeTime ? this._fakeTimeDate : new Date();
    };

    TryToSubscribeAllListeners = () => {
        if (!this._hasToForceFakeTime) return;

        const db = GetDefaultFirestore();
        db.collection(EnvironmentHandler.GetEnvironmentCollectionPrefix() + "DEBUG-public-fake-time")
            .doc("fake-time")
            .onSnapshot(this.OnFakeTimeDocumentUpdate);
    };

    private OnFakeTimeDocumentUpdate = (doc: DocumentSnapshot<DocumentData, DocumentData>) => {
        const fakeTimeDocument = doc.data() as FakeTimeDocument | undefined;

        if (fakeTimeDocument?.FakeUtcNotDate) {
            this.UpdateFakeTime(fakeTimeDocument.FakeUtcNotDate);
            console.log("[time-service] fake time synced =>", fakeTimeDocument.FakeUtcNotDate);
        }
    };

    UpdateFakeTime = (isoDate: string) => {
        this._fakeTimeDate = new Date(isoDate);

        if (this.OnFakeTimeUpdateCallback) {
            this.OnFakeTimeUpdateCallback();
        }
    };

    SetTimeDocument = async (fakeTimeDocument: FakeTimeDocument) => {
        await SetDocData(
            EnvironmentHandler.GetEnvironmentCollectionPrefix() + "DEBUG-public-fake-time",
            "fake-time",
            fakeTimeDocument
        );

        this.UpdateFakeTime(fakeTimeDocument.FakeUtcNotDate);
    };
}

export const _timeService = new TimeService();

export interface FakeTimeDocument {
    FakeUtcNotDate: string;
}

