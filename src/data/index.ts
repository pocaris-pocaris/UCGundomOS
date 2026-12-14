// データ層: data/ のJSON分割ファイルを型付きで再公開する。
// JSONの実体は v21バンドルから scripts/extract-data.mjs で機械抽出したもの。
// 件数: 人物477 / 機体304 / 勢力82 / イベント192 / 拠点50 / 作品索引411。
import type { Person, MobileSuit, Faction, Base, GameEvent, WorkIndexEntry, WorkDetail, Tech, Scenario, Cutscene, RideEntry } from "../types";

import people01 from "../../data/people/people-01.json";
import people02 from "../../data/people/people-02.json";
import people03 from "../../data/people/people-03.json";
import people04 from "../../data/people/people-04.json";
import people05 from "../../data/people/people-05.json";
import people06 from "../../data/people/people-06.json";
import people07 from "../../data/people/people-07.json";
import people08 from "../../data/people/people-08.json";
import ms01 from "../../data/ms/ms-01.json";
import ms02 from "../../data/ms/ms-02.json";
import ms03 from "../../data/ms/ms-03.json";
import ms04 from "../../data/ms/ms-04.json";
import ms05 from "../../data/ms/ms-05.json";
import ms06 from "../../data/ms/ms-06.json";
import factionsJson from "../../data/factions.json";
import basesJson from "../../data/bases.json";
import events1 from "../../data/events/events-0079-0089.json";
import events2 from "../../data/events/events-0090-0109.json";
import events3 from "../../data/events/events-0110-plus.json";
import worksIndexJson from "../../data/works-index.json";
import worksJson from "../../data/works.json";
import techsJson from "../../data/techs.json";
import scenariosJson from "../../data/scenarios.json";
import cutscenesJson from "../../data/cutscenes.json";
import ridesJson from "../../data/rides.json";

export const PEOPLE: Person[] = [
  ...(people01 as Person[]), ...(people02 as Person[]), ...(people03 as Person[]), ...(people04 as Person[]),
  ...(people05 as Person[]), ...(people06 as Person[]), ...(people07 as Person[]), ...(people08 as Person[]),
];
export const MOBILE_SUITS: MobileSuit[] = [
  ...(ms01 as unknown as MobileSuit[]), ...(ms02 as unknown as MobileSuit[]), ...(ms03 as unknown as MobileSuit[]),
  ...(ms04 as unknown as MobileSuit[]), ...(ms05 as unknown as MobileSuit[]), ...(ms06 as unknown as MobileSuit[]),
];
export const FACTIONS: Faction[] = factionsJson as Faction[];
export const BASES: Base[] = basesJson as unknown as Base[];
export const EVENTS: GameEvent[] = [
  ...(events1 as GameEvent[]), ...(events2 as GameEvent[]), ...(events3 as GameEvent[]),
];
export const WORKS_INDEX: WorkIndexEntry[] = worksIndexJson as unknown as WorkIndexEntry[];
export const WORKS: WorkDetail[] = worksJson as WorkDetail[];
export const TECHS: Tech[] = techsJson as Tech[];
export const SCENARIOS: Scenario[] = scenariosJson as unknown as Scenario[];
export const CUTSCENES: Cutscene[] = cutscenesJson as unknown as Cutscene[];
export const RIDES: Record<string, RideEntry[]> = ridesJson as unknown as Record<string, RideEntry[]>;

export const personById = (id: string): Person | undefined => PEOPLE.find((p) => p.id === id);
export const msById = (id: string): MobileSuit | undefined => MOBILE_SUITS.find((m) => m.id === id);
export const factionById = (id: string): Faction | undefined => FACTIONS.find((f) => f.id === id);
export const eventById = (id: string): GameEvent | undefined => EVENTS.find((e) => e.id === id);
