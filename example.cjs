const {PriorityQueue} = require("./priority-queue.js");

const queue = new PriorityQueue();
queue.enqueue("Gerar miniaturas");
queue.enqueue("Processar foto da capa", 3);
queue.enqueue("Corrigir orientação da foto", 3);
queue.enqueue("Arquivar originais", -1);

while (queue.size) console.log(queue.dequeue());
