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

  static #validate(value, priority) {
    if (value === undefined) throw new TypeError("O valor deve ser definido.");
    if (!Number.isFinite(priority)) throw new TypeError("A prioridade deve ser um número finito.");
  }

  enqueue(value, priority = 0) {
    PriorityQueue.#validate(value,priority);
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
  static from(entries) {
    const queue = new PriorityQueue();
    queue.enqueueAll(entries);
    return queue;
  }

  // Valida o lote inteiro antes de alterar o heap.
  enqueueAll(entries) {
    const pending = [];
    for (const entry of entries) {
      if (!entry || typeof entry !== "object") throw new TypeError("Entrada inválida.");
      const {value, priority = 0} = entry;
      PriorityQueue.#validate(value, priority);
      pending.push({value, priority});
    }
    for (const {value, priority} of pending) this.enqueue(value, priority);
    return this.size;
  }

  clear() {
    const count = this.size;
    this.#items = [];
    this.#nextOrder = 0;
    return count;
  }

  // Consulta e remoção individual escolhem a primeira ocorrência a ser atendida.
  #first(value) {
    let best;
    for (const item of this.#items) {
      if (Object.is(item.value, value) && (!best || this.#before(item, best))) best = item;
    }
    return best;
  }

  has(value) {
    return this.#items.some(x => Object.is(x.value, value));
  }

  count(value) {
    return this.#items.reduce((n, x) => n + Number(Object.is(x.value, value)), 0);
  }

  priorityOf(value) {
    return this.#first(value)?.priority;
  }

  peekEntry() {
    if (this.size) {
      const {value, priority} = this.#items[0];
      return {value, priority};
    }
  }

  dequeueEntry() {
    const entry = this.peekEntry();
    if (entry) this.dequeue();
    return entry;
  }

  clone() {
    const queue = new PriorityQueue();
    queue.#items = this.#items.map(x => ({...x}));
    queue.#nextOrder = this.#nextOrder;
    return queue;
  }

  entries() {
    const copy = this.clone();
    const output = [];
    while (copy.size) output.push(copy.dequeueEntry());
    return output;
  }

  [Symbol.iterator]() {
    return this.entries().map(x => x.value)[Symbol.iterator]();
  }

  static #limit(n) {
    if (!Number.isSafeInteger(n) || n < 0) throw new RangeError("Use um limite inteiro não negativo.");
  }

  top(n) {
    return this.clone().drain(n);
  }

  drain(n = this.size) {
    PriorityQueue.#limit(n);
    const result = [];
    while (this.size && result.length < n) result.push(this.dequeue());
    return result;
  }

  takeAtLeast(priority) {
    PriorityQueue.#validate(null, priority);
    const result = [];
    while (this.size && this.#items[0].priority >= priority) result.push(this.dequeue());
    return result;
  }

  // Usar a ordem de chegada, e não a posição interna do heap, preserva o FIFO
  // inclusive quando uma mudança de prioridade cria um novo empate.
  #arrival() {
    return this.#items.slice().sort((a, b) => a.order - b.order);
  }

  #replace(items) {
    this.clear();
    this.enqueueAll(items);
  }

  remove(value) {
    const first = this.#first(value);
    if (!first) return false;
    this.#replace(this.#arrival().filter(x => x !== first));
    return true;
  }

  removeAll(value) {
    const keep = this.#arrival().filter(x => !Object.is(x.value, value));
    const count = this.size - keep.length;
    if (count) this.#replace(keep);
    return count;
  }

  changePriority(value, priority) {
    PriorityQueue.#validate(value, priority);
    const first = this.#first(value);
    if (!first) return false;
    this.#replace(this.#arrival().map(x => x === first ? {...x, priority} : x));
    return true;
  }

  merge(other) {
    if (!(other instanceof PriorityQueue)) throw new TypeError("Informe outra fila.");
    return this.enqueueAll(other.#arrival());
  }

  filter(accept) {
    if (typeof accept !== "function") throw new TypeError("Informe uma função.");
    return PriorityQueue.from(this.#arrival().filter(x => accept(x.value, x.priority)));
  }

  map(transform) {
    if (typeof transform !== "function") throw new TypeError("Informe uma função.");
    return PriorityQueue.from(this.#arrival().map(({value, priority}) => ({
      value: transform(value, priority), priority
    })));
  }
}

module.exports = {PriorityQueue};
