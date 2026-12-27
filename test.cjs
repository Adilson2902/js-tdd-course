const test = require("node:test");
const assert = require("node:assert/strict");
const {PriorityQueue} = require("./priority-queue.js");

function drain(queue) {
  return Array.from({length: queue.size}, () => queue.dequeue());
}

test("uma fila nova permanece vazia após consulta ou remoção", () => {
  const queue = new PriorityQueue();
  assert.equal(queue.peek(), undefined);
  assert.equal(queue.dequeue(), undefined);
  assert.equal(queue.size, 0);
});

test("consultar o próximo item preserva o valor e a posição", () => {
  const queue = new PriorityQueue();
  const job = {title: "Comprimir"};
  assert.equal(queue.enqueue(job), 1);
  assert.equal(queue.peek(), job);
  assert.equal(queue.size, 1);
  assert.equal(queue.dequeue(), job);
  assert.equal(queue.size, 0);
});

test("prioridades maiores saem antes e a padrão é zero", () => {
  const queue = new PriorityQueue();
  queue.enqueue("depois", -4);
  queue.enqueue("meio");
  queue.enqueue("primeiro", 0.1);
  assert.deepEqual(drain(queue), ["primeiro", "meio", "depois"]);
});

test("em empate prevalece a chegada, mesmo com remoções intercaladas", () => {
  const queue = new PriorityQueue();
  for (const name of ["A", "B", "C"]) queue.enqueue(name, 2);
  assert.equal(queue.dequeue(), "A");
  queue.enqueue("urgente", 3);
  queue.enqueue("D", 2);
  assert.deepEqual(drain(queue), ["urgente", "B", "C", "D"]);
});

test("prioridades inválidas e valor ausente não contaminam a fila", () => {
  const queue = new PriorityQueue();
  queue.enqueue("original", 1);
  for (const priority of [Infinity, -Infinity, NaN, "1", null]) {
    assert.throws(() => queue.enqueue("ruim", priority), TypeError);
  }
  assert.throws(() => queue.enqueue(undefined), TypeError);
  assert.deepEqual(drain(queue), ["original"]);
});

test("pode reutilizar a fila com valores falsos e repetidos", () => {
  const queue = new PriorityQueue();
  queue.enqueue("antes");
  queue.dequeue();
  for (const entry of [false, 0, "", null, false]) queue.enqueue(entry);
  assert.deepEqual(drain(queue), [false, 0, "", null, false]);
});

test("um lote com muitos empates produz a mesma ordem de uma ordenação estável", () => {
  const queue = new PriorityQueue();
  const jobs = Array.from({length: 1200}, (_, id) => ({id, priority: (id * 31) % 23 - 11}));
  for (const item of jobs) queue.enqueue(item, item.priority);
  assert.deepEqual(drain(queue), jobs.sort((a,b) => b.priority - a.priority));
});
