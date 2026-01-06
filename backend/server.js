const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 미들웨어
app.use(cors());
app.use(express.json());

// 메모리 DB (간단하게)
let todos = [
    { id: 1, text: 'JavaScript 배우기', completed: false },
    { id: 2, text: '풀스택 개발자 되기', completed: false }
];
let nextId = 3;

// Routes
// 모든 할일 조회
app.get('/api/todos', (req, res) => {
    res.json(todos);
});

// 할일 추가
app.post('/api/todos', (req, res) => {
    const { text } = req.body;
    const newTodo = {
        id: nextId++,
        text,
        completed: false
    };
    todos.push(newTodo);
    res.status(201).json(newTodo);
});

// 할일 완료/미완료 토글
app.patch('/api/todos/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const todo = todos.find(t => t.id === id);

    if (!todo) {
        return res.status(404).json({ error: 'Todo not found' });
    }

    todo.completed = !todo.completed;
    res.json(todo);
});

// 할일 삭제
app.delete('/api/todos/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = todos.findIndex(t => t.id === id);

    if (index === -1) {
        return res.status(404).json({ error: 'Todo not found' });
    }

    todos.splice(index, 1);
    res.status(204).send();
});

app.listen(PORT, () => {
    console.log(`🚀 서버가 http://localhost:${PORT} 에서 실행중입니다`);
});
