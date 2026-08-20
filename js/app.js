// ==================== 1. TASKS LOGIC ====================
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const clearTasksBtn = document.getElementById('clearTasksBtn');

const confirmModal = document.getElementById('confirmModal');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

async function fetchTasks() {
    const { data, error } = await supabaseClient
        .from('tasks')
        .select('*')
        .order('id', { ascending: false });

    if (error) {
        console.error("Error fetching tasks:", error);
        return;
    }

    taskList.innerHTML = '';
    if (!data) return;

    // استبعاد التاسكات المحذوفة من الواجهة الرئيسية
    const activeTasks = data.filter(task => task.status !== 'deleted');

    activeTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = task.status === 'completed' ? 'task-item completed' : 'task-item';

        const span = document.createElement('span');
        span.textContent = task.title;

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'task-actions';

        // Done / Undo Button
        const doneBtn = document.createElement('button');
        doneBtn.className = 'action-btn done-btn';
        doneBtn.textContent = task.status === 'completed' ? 'Undo' : 'Done';
        doneBtn.onclick = async () => {
            const newStatus = task.status === 'completed' ? 'pending' : 'completed';
            await supabaseClient
                .from('tasks')
                .update({ status: newStatus })
                .eq('id', task.id);
            fetchTasks();
        };

        // Edit Task Button
        const editBtn = document.createElement('button');
        editBtn.className = 'action-btn edit-btn';
        editBtn.textContent = 'Edit';
        editBtn.onclick = async () => {
            const originalText = span.textContent;
            const input = document.createElement('input');
            input.type = 'text';
            input.value = originalText;
            input.className = 'input-group';
            input.style.flex = '1';
            input.style.padding = '0.3rem 0.5rem';
            input.style.marginRight = '0.5rem';
            
            li.replaceChild(input, span);
            input.focus();

            editBtn.textContent = 'Save';
            editBtn.onclick = async () => {
                if (input.value.trim() !== "") {
                    await supabaseClient
                        .from('tasks')
                        .update({ title: input.value.trim() })
                        .eq('id', task.id);
                    fetchTasks();
                }
            };
        };

        // Delete Single Task (Soft Delete - تحويل الحالة لـ deleted)
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'action-btn delete-btn';
        deleteBtn.textContent = 'Delete';
        deleteBtn.onclick = async () => {
            await supabaseClient
                .from('tasks')
                .update({ status: 'deleted' })
                .eq('id', task.id);
            fetchTasks();
        };

        actionsDiv.appendChild(doneBtn);
        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(deleteBtn);

        li.appendChild(span);
        li.appendChild(actionsDiv);
        taskList.appendChild(li);
    });
}

// Add New Task
addTaskBtn.addEventListener('click', async () => {
    const taskText = taskInput.value.trim();
    if (taskText === "") return;

    const { error } = await supabaseClient
        .from('tasks')
        .insert([{ title: taskText, status: 'pending' }]);

    if (error) {
        console.error("Error inserting task:", error);
    } else {
        taskInput.value = "";
        fetchTasks();
    }
});

// Clear All Tasks Modal
clearTasksBtn.addEventListener('click', () => {
    confirmModal.style.display = 'flex';
});

cancelDeleteBtn.addEventListener('click', () => {
    confirmModal.style.display = 'none';
});

// مسح الكل يحول كل التاسكات النشطة إلى deleted
confirmDeleteBtn.addEventListener('click', async () => {
    const { data } = await supabaseClient
        .from('tasks')
        .select('id')
        .neq('status', 'deleted');

    if (data && data.length > 0) {
        for (let task of data) {
            await supabaseClient
                .from('tasks')
                .update({ status: 'deleted' })
                .eq('id', task.id);
        }
    }
    fetchTasks();
    confirmModal.style.display = 'none';
});


// ==================== 2. NOTES LOGIC ====================
const journalInput = document.getElementById('journalInput');
const addJournalBtn = document.getElementById('addJournalBtn');
const journalList = document.getElementById('journalList');
const clearNotesBtn = document.getElementById('clearNotesBtn');

const confirmNotesModal = document.getElementById('confirmNotesModal');
const confirmNotesDeleteBtn = document.getElementById('confirmNotesDeleteBtn');
const cancelNotesDeleteBtn = document.getElementById('cancelNotesDeleteBtn');

async function fetchNotes() {
    const { data, error } = await supabaseClient
        .from('notes')
        .select('*')
        .order('id', { ascending: false });

    if (error) {
        console.error("Error fetching notes:", error);
        return;
    }

    journalList.innerHTML = '';
    if (!data) return;

    // استبعاد النوتات المحذوفة من الواجهة الرئيسية
    const activeNotes = data.filter(note => note.status !== 'deleted');

    activeNotes.forEach(note => {
        const li = document.createElement('li');
        li.className = 'task-item';

        const span = document.createElement('span');
        span.textContent = note.content || note.title;

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'task-actions';

        // Edit Note Button
        const editNoteBtn = document.createElement('button');
        editNoteBtn.className = 'action-btn edit-btn';
        editNoteBtn.textContent = 'Edit';
        editNoteBtn.onclick = async () => {
            const originalText = span.textContent;
            const input = document.createElement('input');
            input.type = 'text';
            input.value = originalText;
            input.style.flex = '1';
            input.style.padding = '0.3rem 0.5rem';
            input.style.marginRight = '0.5rem';

            li.replaceChild(input, span);
            input.focus();

            editNoteBtn.textContent = 'Save';
            editNoteBtn.onclick = async () => {
                if (input.value.trim() !== "") {
                    await supabaseClient
                        .from('notes')
                        .update({ content: input.value.trim() })
                        .eq('id', note.id);
                    fetchNotes();
                }
            };
        };

        // Delete Single Note (Soft Delete)
        const deleteNoteBtn = document.createElement('button');
        deleteNoteBtn.className = 'action-btn delete-btn';
        deleteNoteBtn.textContent = 'Delete';
        deleteNoteBtn.onclick = async () => {
            await supabaseClient
                .from('notes')
                .update({ status: 'deleted' })
                .eq('id', note.id);
            fetchNotes();
        };

        actionsDiv.appendChild(editNoteBtn);
        actionsDiv.appendChild(deleteNoteBtn);

        li.appendChild(span);
        li.appendChild(actionsDiv);
        journalList.appendChild(li);
    });
}

// Save New Note
addJournalBtn.addEventListener('click', async () => {
    const noteText = journalInput.value.trim();
    if (noteText === "") return;

    const { error } = await supabaseClient
        .from('notes')
        .insert([{ content: noteText, status: 'active' }]);

    if (error) {
        console.error("Error inserting note:", error);
    } else {
        journalInput.value = "";
        fetchNotes();
    }
});

// Clear All Notes Modal
clearNotesBtn.addEventListener('click', () => {
    confirmNotesModal.style.display = 'flex';
});

cancelNotesDeleteBtn.addEventListener('click', () => {
    confirmNotesModal.style.display = 'none';
});

// مسح كل النوتات النشطة
confirmNotesDeleteBtn.addEventListener('click', async () => {
    const { data } = await supabaseClient
        .from('notes')
        .select('id')
        .neq('status', 'deleted');

    if (data && data.length > 0) {
        for (let note of data) {
            await supabaseClient
                .from('notes')
                .update({ status: 'deleted' })
                .eq('id', note.id);
        }
    }
    fetchNotes();
    confirmNotesModal.style.display = 'none';
});

// Initial Fetch on Page Load
fetchTasks();
fetchNotes();