"use strict";

/** Fila estável em heap binário. Prioridades maiores saem primeiro. */
class PriorityQueue {
  #items = [];
  #nextOrder = 0;

  get size() {
    return this.#items.length;
  }

  peek() {
    return this.#items[0]?.value;
  }

  #before(a, b) {
    return a.priority > b.priority ||
      (a.priority === b.priority && a.order < b.order);
  }

  enqueue(value, priority = 0) {
    if (value === undefined) throw new TypeError("O valor deve ser definido.");
    if (!Number.isFinite(priority)) throw new TypeError("A prioridade deve ser um número finito.");
    const item = {value, priority, order: this.#nextOrder++};
    let index = this.size;
    this.#items.push(item);
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (!this.#before(item, this.#items[parent])) break;
      this.#items[index] = this.#items[parent];
      index = parent;
    }
    this.#items[index] = item;
    return this.size;
  }

  dequeue() {
    if (!this.size) return undefined;
    const first = this.#items[0];
    const tail = this.#items.pop();
    if (!this.size) {
      this.#nextOrder = 0;
      return first.value;
    }

    let index = 0;
    while (2 * index + 1 < this.size) {
      const left = 2 * index + 1;
      const right = left + 1;
      const next = right < this.size && this.#before(this.#items[right], this.#items[left])
        ? right : left;
      if (!this.#before(this.#items[next], tail)) break;
      this.#items[index] = this.#items[next];
      index = next;
    }
    this.#items[index] = tail;
    return first.value;
  }
}

module.exports = {PriorityQueue};
