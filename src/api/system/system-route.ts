import { Express, Request, Response } from "express";
import { Server } from "socket.io";

import { AppConfigService } from "../../features/app-config-service/app-config-service";
import { _timeService } from "../../features/time-service/time-service";
import { EnvironmentHandler } from "../../features/environment-handler/environment-handler";

export const SetupRoute = (
    baseExpressApp: Express,
    ioServer?: Server
) => {
    baseExpressApp.get("/system/ping", (_: Request, response: Response) => {
        response.status(200).send({
            status: "ok",
            environment: process.env.ENVIRONMENT_NAME ?? "local",
            utcNow: new Date().toISOString()
        });
    });

    baseExpressApp.get("/system/config", (_: Request, response: Response) => {
        response.status(200).send(AppConfigService.GetAppConfigDocument());
    });

    baseExpressApp.post("/system/fake-time", async (request: Request, response: Response) => {
        const fakeTimeRequest = request.body as FakeTimeRequest;

        if (!EnvironmentHandler.IsLocal()) {
            response.status(403).send({ message: "Fake time só pode ser alterado em ambiente local." });
            return;
        }

        if (!fakeTimeRequest?.FakeTimeDate) {
            response.status(400).send({ message: "Informe FakeTimeDate (ISO string)." });
            return;
        }

        const fakeUtcNotDate = new Date(fakeTimeRequest.FakeTimeDate).toISOString();
        await _timeService.SetTimeDocument({ FakeUtcNotDate: fakeUtcNotDate });

        response.status(201).send({ appliedFakeTime: fakeUtcNotDate });
    });

    baseExpressApp.post("/system/broadcast", (request: Request, response: Response) => {
        if (!ioServer) {
            response.status(503).send({ message: "Servidor WebSocket indisponível." });
            return;
        }

        ioServer.emit("system-broadcast", request.body ?? {});
        response.status(202).send({ delivered: true });
    });
};

interface FakeTimeRequest {
    FakeTimeDate: string;
}

