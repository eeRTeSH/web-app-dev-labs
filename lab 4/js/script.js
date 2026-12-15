'use strict';

document.addEventListener('DOMContentLoaded', () => {

    /* пользовательский тип */
    function Task(text) {
        this.text = text;
        this.createdAt = new Date();
    }
    Task.prototype.toString = function () { return this.text; };

    /* хранилище: ключ "YYYY-MM-DD" */
    const tasks = {};

    const key = (y, m, d) =>
        y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');

    // расширение стандартного объекта Date
    Date.prototype.toDateKey = function () {
        return key(this.getFullYear(), this.getMonth(), this.getDate());
    };

    const MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь',
                    'Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
    const WEEKDAYS = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];

    const today = new Date();
    let year = today.getFullYear();
    let month = today.getMonth();
    let selected = null;

    const $ = id => document.getElementById(id);
    const grid = $('calendar-grid');
    const title = $('month-title');
    const tasksTitle = $('tasks-title');
    const tasksList = $('tasks-list');
    const addBlock = $('add-task-block');
    const input = $('new-task');

    /* отрисовка календаря */
    function renderCalendar() {
        title.textContent = MONTHS[month] + ' ' + year;
        grid.innerHTML = '';

        WEEKDAYS.forEach(w => {
            const el = document.createElement('div');
            el.className = 'weekday';
            el.textContent = w;
            grid.appendChild(el);
        });

        const first = new Date(year, month, 1);
        let offset = first.getDay() - 1;
        if (offset < 0) offset = 6;
        const days = new Date(year, month + 1, 0).getDate();

        for (let i = 0; i < offset; i++) {
            const e = document.createElement('div');
            e.className = 'day-cell empty';
            grid.appendChild(e);
        }

        for (let d = 1; d <= days; d++) {
            const cell = document.createElement('div');
            cell.className = 'day-cell';
            cell.style.cursor = 'pointer';
            const k = key(year, month, d);
            const list = tasks[k] || [];

            const num = document.createElement('span');
            num.className = 'day-number';
            num.textContent = d;
            cell.appendChild(num);

            if (list.length) {
                cell.classList.add('has-tasks');
                const c = document.createElement('span');
                c.className = 'day-tasks-count';
                c.textContent = list.length + ' дел';
                cell.appendChild(c);
            }

            cell.title = 'Дел: ' + Math.round(list.length);

            if (year === today.getFullYear() &&
                month === today.getMonth() &&
                d === today.getDate()) {
                cell.classList.add('today');
            }

            if (selected === k) cell.classList.add('selected');

            cell.addEventListener('click', () => selectDate(k, d));
            grid.appendChild(cell);
        }

        const t = document.querySelector('.day-cell.today');
        if (t) console.log('Фон текущей даты:',
            getComputedStyle(t).backgroundColor);
    }

    /* ---------- выбор даты ---------- */
    function selectDate(k, d) {
        selected = k;
        renderCalendar();

        const [y, m] = k.split('-');
        tasksTitle.textContent =
            'Дела на ' + d + ' ' + MONTHS[+m - 1].toLowerCase() + ' ' + y + ' г.';

        renderTasks(k);
        addBlock.classList.remove('hidden');
    }

    /* ---------- список дел ---------- */
    function renderTasks(k) {
        tasksList.innerHTML = '';
        const list = tasks[k] || [];

        if (!list.length) {
            const p = document.createElement('p');
            p.className = 'no-tasks';
            p.textContent = 'Планов нет';
            tasksList.appendChild(p);
            return;
        }

        list.forEach((task, i) => {
            const item = document.createElement('div');
            item.className = 'task-item';

            const span = document.createElement('span');
            span.className = 'task-text';
            span.textContent = task.text;

            const btn = document.createElement('button');
            btn.className = 'task-delete';
            btn.textContent = 'Удалить';
            btn.onclick = () => {
                tasks[k].splice(i, 1);
                if (!tasks[k].length) delete tasks[k];
                renderTasks(k);
                renderCalendar();
            };

            item.append(span, btn);
            tasksList.appendChild(item);
        });
    }

    /* ---------- добавление дела ---------- */
    function addTask() {
        if (!selected) return;
        const text = input.value.trim();
        if (!text) { alert('Введите текст дела!'); return; }

        (tasks[selected] = tasks[selected] || []).push(new Task(text));
        input.value = '';
        renderTasks(selected);
        renderCalendar();
    }

    /* ---------- события ---------- */
    $('prev-month').onclick = () => {
        if (--month < 0) { month = 11; year--; }
        renderCalendar();
    };
    $('next-month').onclick = () => {
        if (++month > 11) { month = 0; year++; }
        renderCalendar();
    };
    $('add-task-btn').onclick = addTask;
    input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addTask(); } };

    renderCalendar();
});