const {test} = require("node:test");
const assert = require("node:assert/strict");
const {PriorityQueue: Q} = require("./priority-queue.js");
const make = () => Q.from([{value:"A"}, {value:"B", priority:2}, {value:"C", priority:2}]);

test("erros de validação e do iterador não inserem um lote parcial", () => {
  const q=make();
  assert.throws(()=>q.enqueueAll([{value:"D"}, {value:"E", priority:null}]), TypeError);
  function* broken() { yield {value:"D"}; throw Error("fim"); }
  assert.throws(()=>q.enqueueAll(broken()), /fim/);
  assert.deepEqual([...q], ["B","C","A"]);
});

test("consultas, cópias e iteradores preservam a estrutura", () => {
  const q=make(), copy=q.clone(), iter=q[Symbol.iterator]();
  q.peekEntry().priority=99;
  assert.deepEqual(q.dequeueEntry(), {value:"B", priority:2});
  assert.equal(q.clear(),2);
  assert.deepEqual([...iter],["B","C","A"]);
  assert.equal(q.peekEntry(),undefined);
  assert.deepEqual(copy.entries().map(x=>x.value),["B","C","A"]);
  assert.equal(copy.size,3);
});

test("atendimento parcial com limites e limiares", () => {
  const q=make();
  assert.throws(()=>q.drain(-1), RangeError);
  assert.throws(()=>q.takeAtLeast(NaN), TypeError);
  assert.deepEqual(q.top(2),["B","C"]);
  assert.deepEqual(q.takeAtLeast(2),["B","C"]);
  assert.deepEqual(q.drain(0),[]);
  assert.deepEqual(q.drain(10),["A"]);
});

test("cancelamento escolhe o próximo repetido e reconhece NaN", () => {
  const q=make();
  q.enqueue("A",-3);
  q.enqueue(NaN,7);
  assert.ok(q.has(NaN));
  assert.equal(q.count("A"),2);
  assert.ok(q.remove("A"));
  assert.equal(q.priorityOf("A"),-3);
  assert.equal(q.removeAll("A"),1);
  assert.equal(q.remove("A"),false);
  assert.ok(q.remove(NaN));
  assert.deepEqual(q.drain(),["B","C"]);
});

test("repriorização, transformação e mesclagem preservam desempates", () => {
  const q=make(), other=q.filter((_,p)=>p===2).map(x=>x.toLowerCase());
  assert.equal(q.merge(other),5);
  assert.ok(q.changePriority("A",2));
  assert.deepEqual(q.drain(),["A","B","C","b","c"]);
  assert.deepEqual([...other],["b","c"]);
  assert.throws(()=>other.map(()=>undefined),TypeError);
  assert.throws(()=>other.changePriority("b",Infinity),TypeError);
  assert.equal(other.changePriority("missing",1),false);
});

test("operações intercaladas contra um modelo com desempate por chegada", () => {
  const q=new Q();
  let model=[];
  for(let i=0;i<400;i++) {
    const value=(17*i)%13, priority=(i%9)-4;
    model.sort((a,b)=>b.priority-a.priority||a.i-b.i);
    const index=model.findIndex(x=>x.value===value);
    if(i%11===0) {
      assert.equal(q.dequeue(),model.shift()?.value);
    } else if(i%7===0) {
      assert.equal(q.remove(value),index!==-1);
      if(index!==-1) model.splice(index,1);
    } else if(i%5===0) {
      assert.equal(q.changePriority(value,priority),index!==-1);
      if(index!==-1) model[index].priority=priority;
    } else {
      q.enqueue(value,priority);model.push({i,value,priority});
    }
    model.sort((a,b)=>b.priority-a.priority||a.i-b.i);
    assert.deepEqual([...q],model.map(x=>x.value));
  }
});
