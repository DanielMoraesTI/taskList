const erro = document.getElementById("error") as HTMLDivElement;
const list = document.getElementById("taskList") as HTMLUListElement;
const mostrar = document.getElementById("pendencia") as HTMLDivElement;
const newTask = document.getElementById("newTask") as HTMLInputElement;
const btnNew = document.getElementById("btnNew") as HTMLButtonElement;
const btnSort = document.getElementById("btnSort") as HTMLButtonElement;
const categorySelect = document.getElementById("categorySelect") as HTMLSelectElement;
const subjectSelect = document.getElementById("subjectSelect") as HTMLSelectElement;
const btnClearCompleted = document.getElementById("btnClearCompleted") as HTMLButtonElement;
const searchTask = document.getElementById("searchTask") as HTMLInputElement;




type workCategoria = 'Audiência' | 'Atendimento' | 'Análise';
type subjectCategoria = 'Audiência' | 'Análise' | 'Atendimento';

interface Task {
    id: number;
    title: string;
    completed: boolean;
    category: workCategoria;
    subject: subjectCategoria;
    concludedAt?: Date;
}

class TaskClass implements Task {
    id: number;
    title: string;
    completed: boolean;
    category: workCategoria;
    subject: subjectCategoria;
    concludedAt?: Date;

    constructor (id: number, title: string, category: workCategoria, subject: subjectCategoria) {
        this.id = id;
        this.title = title;
        this.category = category;
        this.subject = subject;
        this.completed = false;
    }

}

let listTasks: Task[] = [];


btnNew.addEventListener("click", () => {
    const taskText = newTask.value.trim();

    const categoryValue = categorySelect.value as workCategoria;
    const subjectValue = subjectSelect.value as subjectCategoria;

    if (taskText === "") {
    exibir("ERROR: Digite uma tarefa antes de adicionar!");
    return;
    } if(taskText.length <= 3) {
        exibir("A tarefa para ser adicionada a lista deve conter mais de 3 dígitos!");
        newTask.value = "";
        return;
    }
    exibir("");

    const task = new TaskClass(Date.now(), taskText, categoryValue, subjectValue);
    listTasks.push(task);

    newTask.value = "";

    renderTasks();

});

btnSort.addEventListener("click", () => {
    listTasks.sort((a, b) => {
        return a.title.localeCompare(b.title, 'pt-PT');
    });

    renderTasks();
});

searchTask.addEventListener("input", () => {
    const termoPesquisa = searchTask.value.toLowerCase().trim();
    
    const tarefasFiltradas = listTasks.filter(task => 
        task.title.toLowerCase().includes(termoPesquisa)
    );

    renderTasks(tarefasFiltradas);
});

function renderTasks(tasks: Task[] = listTasks): void {
    list.innerHTML = "";

    tasks.forEach(task => {
        const li = document.createElement("li");

        const badgeCategory = document.createElement("small");
        badgeCategory.textContent = `[${task.category}] `;
        badgeCategory.style.marginRight = "8px";
        badgeCategory.style.fontWeight = "bold";

        const cores = {
            'Audiência': '#3498db',
            'Atendimento': '#e67e22',
            'Análise': '#2ecc71'
        };

        badgeCategory.style.color = cores[task.category];

        const badgeSubject = document.createElement("small");
        badgeSubject.textContent = `[${task.subject}] `;
        badgeSubject.style.marginRight = "8px";
        badgeSubject.style.fontWeight = "bold";


        const coresSubject = {
            'Civil': '#3498db',
            'Trabalhista': '#e67e22',
            'Penal': '#2ecc71'
        };

        badgeSubject.style.color = coresSubject[task.subject];

        const span = document.createElement("span");
        span.textContent = `${task.title}`;

        if (task.completed) {
            span.style.textDecoration = "line-through";

            if (task.concludedAt) {
                const data = task.concludedAt;
                const dia = String(data.getDate()).padStart(2, '0');
                const mes = String(data.getMonth() + 1).padStart(2, '0');
                const horas = String(data.getHours()).padStart(2, '0');
                const minutos = String(data.getMinutes()).padStart(2, '0');
                
                const dataFormatada = ` (Concluída em: ${dia}/${mes} ${horas}:${minutos})`;
                span.textContent += dataFormatada;
                span.style.color = "gray";
                span.style.fontSize = "0.8em";
            }
        }

        const btnToggle = document.createElement("button");
        btnToggle.textContent = task.completed ? "Reavaliar" : "Concluída";
        btnToggle.style.marginLeft = "10px";
        btnToggle.addEventListener("click", () => toggleTask(task.id));

        const btnEdit = document.createElement("button");
        btnEdit.textContent = "Editar";
        btnEdit.style.marginLeft = "10px";
        btnEdit.addEventListener("click", () => editTask(task.id));

        const btnRemove = document.createElement("button");
        btnRemove.textContent = "Remover";
        btnRemove.style.marginLeft = "10px";
        btnRemove.style.color = "red";
        btnRemove.addEventListener("click", () => removeTask(task.id));

        li.appendChild(badgeCategory);
        li.appendChild(badgeSubject);
        li.appendChild(span);
        li.appendChild(btnToggle);
        li.appendChild(btnEdit);
        li.appendChild(btnRemove);
        list.appendChild(li);
    });

    atualizarPendencias();
}

function editTask(id: number): void {
    const task = listTasks.find(t => t.id === id);

    if (task) {
        const novoTitulo = prompt("Edite o novo nome da tarefa:", task.title);

        if (novoTitulo !== null) {
            const textoLimpo = novoTitulo.trim();
            
            if (textoLimpo.length > 3) {
                task.title = textoLimpo;
                renderTasks();
            } else {
                alert("O novo título deve ter mais de 3 caracteres!");
            }
        }
    }
}

function removeTask(id: number): void {
    listTasks = listTasks.filter(task => task.id !== id);

    renderTasks();
}

function toggleTask(id: number): void {
    const task = listTasks.find(task => task.id === id);

    if (task) {
        task.completed = !task.completed;

        task.concludedAt = task.completed ? new Date() : undefined;

        renderTasks();
    }
}

btnClearCompleted.addEventListener("click", () => {
    const temConcluidas = listTasks.some(t => t.completed);

    if (!temConcluidas) {
        alert("Não existem tarefas concluídas para remover!");
        return;
    }

    if (confirm("Tem certeza que deseja remover todas as tarefas concluídas?")) {
        listTasks = listTasks.filter(task => !task.completed);
        
        renderTasks();
    }
});

function atualizarPendencias(): void {
    const pendentes = listTasks.filter(t => !t.completed).length;
    mostrar.innerHTML = pendentes === 0 
        ? "Você não tem tarefas pendentes!" 
        : `Você tem ${pendentes} tarefa(s) pendente(s)!`;
}

function exibir(mensagem: string) {
    erro.innerHTML = mensagem;
}



