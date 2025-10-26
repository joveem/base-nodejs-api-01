import dotenv from "dotenv";
import * as http from "http";
import express, { Express } from "express";
import cors from "cors";
import { Server, Socket } from "socket.io";
import { AddressInfo } from "net";

import * as HealthRoute from "./api/health/health-route";
import * as SystemRoute from "./api/system/system-route";
import { DataMigrationsHandler } from "./features/data-migrations-handler/data-migrations-handler";
import { _timeService } from "./features/time-service/time-service";
import { _appConfigService } from "./features/app-config-service/app-config-service";

dotenv.config();

const expressApp: Express = express();
const httpServer = http.createServer(expressApp);
const socketServer = new Server(httpServer, { cors: { origin: "*" } });

expressApp.use(express.json());
expressApp.use(cors());

HealthRoute.SetupRoute(expressApp);
SystemRoute.SetupRoute(expressApp, socketServer);

const onMigrationsFinished = () => {
    startHttpServer();
    startWebSocketServer();
};

DataMigrationsHandler.HandleDataMigrations(onMigrationsFinished);

function startHttpServer() {
    const server = httpServer.listen(process.env.API_PORT || 2829, () => {
        const address = server.address() as AddressInfo;

        console.log(
            "##### API running:",
            `${address.address}:${address.port}`,
            "| env =", process.env.ENVIRONMENT_NAME ?? "local"
        );

        _timeService.TryToSubscribeAllListeners();
        _appConfigService.TryToSubscribeAllListeners();
    });
}

function startWebSocketServer() {
    socketServer.on("connection", (socket: Socket) => {
        console.log("[socket] connected =>", socket.id);

        socket.on("disconnect", (reason) => {
            console.log("[socket] disconnected =>", socket.id, reason);
        });
    });
}

