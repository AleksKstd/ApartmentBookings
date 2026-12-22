import { describe, expect, it } from "vitest";
import { addressLines, doorSigns, latinName } from "@/lib/address";

describe("the signs at the door", () => {
  it("come from the address", () => {
    expect(doorSigns("ул. „Лермонтов“ 29, 8000 Бургас, България")).toEqual({ kind: "улица", name: "Лермонтов", number: "29", latin: "Lermontov Street" });
    expect(doorSigns("бул. Сан Стефано № 62А, Бургас")).toMatchObject({ kind: "булевард", name: "Сан Стефано", number: "62А", latin: "San Stefano Boulevard" });
  });

  it("are left out when the address is written in another way", () => {
    for (const address of ["", "Бургас", "ул. Лермонтов", "к/с Възраждане, бл. 5", "29 Lermontov St, Burgas"]) expect(doorSigns(address), address).toBeNull();
  });

  it("transliterate by the official rules", () => {
    expect(latinName("Княгиня Мария Луиза")).toBe("Knyaginya Maria Luiza");
    expect(latinName("Щърково гнездо")).toBe("Shtarkovo gnezdo");
  });

  it("split the address into two lines", () => {
    expect(addressLines("ул. „Лермонтов“ 29, 8000 Бургас, България")).toEqual(["ул. „Лермонтов“ 29", "8000 Бургас, България"]);
    expect(addressLines("Бургас")).toEqual(["Бургас", ""]);
  });
});
