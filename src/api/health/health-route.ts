import { Express, Request, Response } from "express";

export const SetupRoute = (baseExpressApp: Express) => {
    baseExpressApp.get("/health", (_: Request, response: Response) => {
        response.status(200).send({ status: "ok" });
    });
};

