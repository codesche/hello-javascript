# JavaScript 풀스택 30분 완성 가이드

## 🎯 목표
백엔드(Java) 개발자가 JavaScript로 풀스택 기본기를 익히는 30분 프로젝트

---

## 📁 프로젝트 구조

```
todo-fullstack/
├── backend/
│   ├── server.js
│   └── package.json
└── frontend/
    └── index.html
```

---

## 🚀 시작하기

### 1. 프로젝트 폴더 생성

```bash
mkdir todo-fullstack
cd todo-fullstack
mkdir backend frontend
```

---

## 💻 백엔드 개발 (5분)

### Step 1: 백엔드 초기화

```bash
cd backend
npm init -y
npm install express cors
```

### Step 2: server.js 작성

```javascript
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
```

### Step 3: 서버 실행

```bash
node server.js
```

---

## 🎨 프론트엔드 개발 (25분)

### frontend/index.html 작성

```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>풀스택 Todo App</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }

        .container {
            background: white;
            border-radius: 15px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            padding: 30px;
            width: 100%;
            max-width: 500px;
        }

        h1 {
            color: #667eea;
            margin-bottom: 30px;
            text-align: center;
        }

        .input-group {
            display: flex;
            gap: 10px;
            margin-bottom: 25px;
        }

        input[type="text"] {
            flex: 1;
            padding: 12px 15px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 16px;
            transition: border-color 0.3s;
        }

        input[type="text"]:focus {
            outline: none;
            border-color: #667eea;
        }

        button {
            padding: 12px 25px;
            background: #667eea;
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            cursor: pointer;
            transition: background 0.3s;
        }

        button:hover {
            background: #5568d3;
        }

        .todo-list {
            list-style: none;
        }

        .todo-item {
            display: flex;
            align-items: center;
            padding: 15px;
            background: #f8f9fa;
            margin-bottom: 10px;
            border-radius: 8px;
            transition: all 0.3s;
        }

        .todo-item:hover {
            transform: translateX(5px);
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .todo-item.completed {
            opacity: 0.6;
        }

        .todo-item.completed .todo-text {
            text-decoration: line-through;
            color: #999;
        }

        .todo-text {
            flex: 1;
            margin: 0 15px;
            font-size: 16px;
        }

        .checkbox {
            width: 20px;
            height: 20px;
            cursor: pointer;
        }

        .delete-btn {
            background: #ff4757;
            padding: 8px 15px;
            font-size: 14px;
        }

        .delete-btn:hover {
            background: #ee5a6f;
        }

        .empty-state {
            text-align: center;
            color: #999;
            padding: 40px;
            font-size: 18px;
        }

        .stats {
            margin-top: 20px;
            padding-top: 20px;
            border-top: 2px solid #e0e0e0;
            text-align: center;
            color: #666;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎯 풀스택 Todo App</h1>
        
        <div class="input-group">
            <input type="text" id="todoInput" placeholder="할 일을 입력하세요..." />
            <button onclick="addTodo()">추가</button>
        </div>

        <ul id="todoList" class="todo-list"></ul>

        <div class="stats">
            <p>총 <strong id="totalCount">0</strong>개 | 완료 <strong id="completedCount">0</strong>개</p>
        </div>
    </div>

    <script>
        const API_URL = 'http://localhost:3000/api/todos';

        // 페이지 로드시 할일 목록 불러오기
        async function loadTodos() {
            try {
                const response = await fetch(API_URL);
                const todos = await response.json();
                renderTodos(todos);
            } catch (error) {
                console.error('할일 로드 실패:', error);
            }
        }

        // 할일 추가
        async function addTodo() {
            const input = document.getElementById('todoInput');
            const text = input.value.trim();

            if (!text) {
                alert('할 일을 입력해주세요!');
                return;
            }

            try {
                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ text })
                });

                if (response.ok) {
                    input.value = '';
                    loadTodos();
                }
            } catch (error) {
                console.error('할일 추가 실패:', error);
            }
        }

        // 할일 토글 (완료/미완료)
        async function toggleTodo(id) {
            try {
                await fetch(`${API_URL}/${id}`, {
                    method: 'PATCH'
                });
                loadTodos();
            } catch (error) {
                console.error('할일 토글 실패:', error);
            }
        }

        // 할일 삭제
        async function deleteTodo(id) {
            if (!confirm('정말 삭제하시겠습니까?')) return;

            try {
                await fetch(`${API_URL}/${id}`, {
                    method: 'DELETE'
                });
                loadTodos();
            } catch (error) {
                console.error('할일 삭제 실패:', error);
            }
        }

        // 할일 목록 렌더링
        function renderTodos(todos) {
            const todoList = document.getElementById('todoList');
            
            if (todos.length === 0) {
                todoList.innerHTML = '<div class="empty-state">할 일이 없습니다. 추가해보세요! 🎉</div>';
            } else {
                todoList.innerHTML = todos.map(todo => `
                    <li class="todo-item ${todo.completed ? 'completed' : ''}">
                        <input 
                            type="checkbox" 
                            class="checkbox" 
                            ${todo.completed ? 'checked' : ''} 
                            onchange="toggleTodo(${todo.id})"
                        />
                        <span class="todo-text">${todo.text}</span>
                        <button class="delete-btn" onclick="deleteTodo(${todo.id})">삭제</button>
                    </li>
                `).join('');
            }

            updateStats(todos);
        }

        // 통계 업데이트
        function updateStats(todos) {
            document.getElementById('totalCount').textContent = todos.length;
            document.getElementById('completedCount').textContent = 
                todos.filter(t => t.completed).length;
        }

        // Enter 키로 할일 추가
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addTodo();
            }
        });

        // 초기 로드
        loadTodos();
    </script>
</body>
</html>
```

---

## ▶️ 실행 방법

### 1. 백엔드 서버 실행 (터미널 1)

```bash
cd backend
node server.js
```

### 2. 프론트엔드 실행 (터미널 2)

**방법 1: VSCode Live Server 사용**
- VSCode에서 `index.html` 파일 열기
- 우클릭 → "Open with Live Server"

**방법 2: Python 간단 서버**
```bash
cd frontend
python -m http.server 8000
```

**방법 3: Node.js http-server**
```bash
npm install -g http-server
cd frontend
http-server -p 8000
```

### 3. 브라우저 접속

```
http://localhost:8000
```

---

## 🎓 핵심 학습 포인트

### 백엔드 (Node.js + Express)

| 개념          | 설명          | Java 비교          |
| ------------- | ------------- | ------------------ |
| `express`     | 웹 프레임워크 | Spring Boot        |
| `app.use()`   | 미들웨어 등록 | Filter/Interceptor |
| `app.get()`   | GET 라우팅    | @GetMapping        |
| `app.post()`  | POST 라우팅   | @PostMapping       |
| `res.json()`  | JSON 응답     | ResponseEntity     |
| `async/await` | 비동기 처리   | CompletableFuture  |

### 프론트엔드 (Vanilla JavaScript)

| 개념            | 설명                        |
| --------------- | --------------------------- |
| `fetch()`       | HTTP 요청 API               |
| `async/await`   | 비동기 처리                 |
| `DOM 조작`      | getElementById, innerHTML   |
| `이벤트 핸들링` | onclick, onchange, keypress |
| `템플릿 리터럴` | 백틱(\`) 사용한 문자열      |

### REST API 엔드포인트

| Method | Endpoint         | 기능      |
| ------ | ---------------- | --------- |
| GET    | `/api/todos`     | 전체 조회 |
| POST   | `/api/todos`     | 추가      |
| PATCH  | `/api/todos/:id` | 완료 토글 |
| DELETE | `/api/todos/:id` | 삭제      |

---

## 🔥 다음 단계 학습 추천

1. **데이터베이스 연동**: MongoDB, PostgreSQL
2. **프론트엔드 프레임워크**: React, Vue.js
3. **인증/인가**: JWT, OAuth
4. **배포**: Vercel, Heroku, AWS

---

## 💡 팁

- Chrome DevTools의 Network 탭으로 API 호출 확인
- Console 탭으로 JavaScript 에러 디버깅
- `nodemon`을 설치하면 코드 변경 시 자동 재시작
  ```bash
  npm install -g nodemon
  nodemon server.js
  ```

---

## 📝 체크리스트

- [ ] 백엔드 서버 정상 실행 확인
- [ ] 프론트엔드 화면 정상 표시 확인
- [ ] 할일 추가 기능 테스트
- [ ] 할일 완료 토글 테스트
- [ ] 할일 삭제 기능 테스트
- [ ] Network 탭에서 API 호출 확인