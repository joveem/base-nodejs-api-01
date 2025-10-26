export const ConvertUtcDateToBrazilianDayDateStart = (baseUtcDate: Date) => {
    const fakeDate = new Date(baseUtcDate.getTime() - 3 * 60 * 60 * 1000);
    return new Date(fakeDate.toISOString().split("T")[0] + " GMT-0300");
};

export const HandleAnyDateFormat = (baseUtcDateText: string) => {
    let value = baseUtcDateText;

    switch (baseUtcDateText.length) {
        case 10:
            value = `${baseUtcDateText}T00:00:00.000Z`;
            break;
        case 24:
        case 25:
            value = baseUtcDateText;
            break;
        default:
            break;
    }

    value = value.substring(0, 10) + "T" + value.substring(11);
    return new Date(value);
};

export const ConvertUtcDateToBrazilianDayKey = (baseUtcDate: Date) => {
    const dayStartDate = ConvertUtcDateToBrazilianDayDateStart(baseUtcDate);
    return dayStartDate.toISOString().split("T")[0];
};

export const Delay = (waitSeconds: number) => new Promise((resolve) => {
    setTimeout(resolve, waitSeconds * 1000);
});

