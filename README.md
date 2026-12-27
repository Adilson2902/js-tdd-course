# Fila de prioridades com TDD

Exercício de JavaScript para praticar desenvolvimento guiado por testes. Uma fila em memória atende primeiro as tarefas com prioridade maior. Empates preservam a ordem de chegada.

## Executar

Use Node.js 18 ou mais recente. O projeto usa apenas módulos nativos.

```sh
node --test test.cjs
node example.cjs
```

O exemplo simula uma fila de processamento de fotos. A saída esperada é

```text
Processar foto da capa
Corrigir orientação da foto
Gerar miniaturas
Arquivar originais
```

## Contrato

| Operação | Comportamento | Custo |
| --- | --- | --- |
| `enqueue(valor, prioridade = 0)` | Adiciona uma tarefa e devolve o novo tamanho | O(log n) |
| `peek()` | Consulta a próxima tarefa sem remover | O(1) |
| `dequeue()` | Remove e devolve a próxima tarefa | O(log n) |
| `size` | Informa a quantidade de tarefas | O(1) |

As prioridades aceitam números finitos, inclusive negativos ou fracionários. A fila vazia devolve `undefined` em consultas e remoções, então esse valor fica reservado. Os testes tratam `false`, `null`, zero e strings vazias como entradas válidas.

## Prática em três ciclos

1. **Vermelho**. Trabalhe numa cópia. Substitua a classe por uma implementação vazia e rode `node --test --test-name-pattern="uma fila nova" test.cjs`. Observe a primeira falha.
2. **Verde**. Implemente o mínimo que satisfaz esse comportamento. Acrescente os demais casos um de cada vez, em ordem. Um array ordenado já permite exercitar o contrato inteiro.
3. **Refatoração**. Com a suíte verde, substitua a ordenação repetida por um heap binário. Use um contador de chegada como desempate e confira a suíte toda após cada alteração. Compare com a implementação de referência em `priority-queue.js`.

Como extensão, escreva primeiro um teste que exija `clear()` para esvaziar uma fila e reutilizá-la.

## Limites

Os itens são guardados por referência e ocupam O(n) de memória. O contador de chegada usa números inteiros de JavaScript e reinicia quando a fila esvazia. A fila é síncrona, sem persistência, concorrência ou cancelamento.
