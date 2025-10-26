export const ProductionEnvironmentName = "prod";
export const DevelopmentEnvironmentName = "dev";
export const LocalEnvironmentName = "local";

export class EnvironmentHandler {
    static GetEnvironmentCollectionPrefix = () => {
        const envName = process.env.ENVIRONMENT_NAME ?? LocalEnvironmentName;
        return `${envName}-`;
    };

    static IsProd = () => process.env.ENVIRONMENT_NAME === ProductionEnvironmentName;

    static IsDevelopment = () => process.env.ENVIRONMENT_NAME === DevelopmentEnvironmentName;

    static IsLocal = () => process.env.ENVIRONMENT_NAME === LocalEnvironmentName;

    static DoIfIsProd = (callback: () => void) => {
        if (EnvironmentHandler.IsProd()) callback();
    };

    static DoIfIsLocal = (callback: () => void) => {
        if (EnvironmentHandler.IsLocal()) callback();
    };

    static DoIfIsDevelopment = (callback: () => void) => {
        if (EnvironmentHandler.IsDevelopment()) callback();
    };
}

