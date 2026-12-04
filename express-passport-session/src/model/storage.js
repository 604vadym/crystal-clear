import { randomUUID } from "node:crypto";

export default class Storage {
    #map;

    constructor(map) {
        this.#map = map;
    }

    #getClone(id) {
        return {
            ...structuredClone(this.#map.get(id)),
            id,
        };
    }

    get() {
        const list = Array.from(this.#map.entries()).map(([id, item]) => ({
            ...item,
            id,
        }));

        return structuredClone(list);
    }

    post(item = {}) {
        const id = randomUUID();
        const { id: _, ...cleanData } = item;

        this.#map.set(id, structuredClone(cleanData));

        return this.#getClone(id);
    }

    getItem(id) {
        if (!this.#map.has(id)) return null;

        return this.#getClone(id);
    }

    put(id, item = {}) {
        if (!this.#map.has(id)) return null;

        const { id: _, ...cleanData } = item;

        this.#map.set(id, structuredClone(cleanData));

        return this.#getClone(id);
    }

    delete(id) {
        return this.#map.delete(id);
    }

    isExists(id) {
        return this.#map.has(id);
    }
}
