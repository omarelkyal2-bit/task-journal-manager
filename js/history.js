// ==========================================
// ملف إدارة الهيستوري والأرشيف (History.js) - معدل وآمن
// ==========================================

let currentUser = null;

document.addEventListener("DOMContentLoaded", () => {
    // 1. التحقق من تسجيل الدخول أولاً
    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) {
        window.location.href = 'auth.html';
        return;
    }
    currentUser = JSON.parse(savedUser);

    if (document.getElementById('taskHistoryList')) {
        loadTaskHistory();
    }

    if (document.getElementById('notesHistoryList')) {
        loadNotesHistory();
    }
});

// جلب وتنسيق تاريخ التاسكات (المخصصة للمستخدم الحالي فقط)
async function loadTaskHistory() {
    if (!currentUser) return;
    
    const listEl = document.getElementById('taskHistoryList');
    if (!listEl) return;

    const { data, error } = await supabaseClient
        .from('tasks')
        .select('*')
        .eq('user_id', currentUser.id) // <--- التكة الأمنية الأساسية
        .order('id', { ascending: false });

    if (error) {
        console.error("Error loading task history:", error);
        listEl.innerHTML = `<p style="color: #ef4444; text-align: center;">خطأ في تحميل المهام: ${error.message}</p>`;
        return;
    }

    if (!data || data.length === 0) {
        listEl.innerHTML = `<p style="text-align: center; color: #94a3b8;">لا توجد مهام مسجلة بعد.</p>`;
        return;
    }

    listEl.innerHTML = '';
    data.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item';

        let formattedDate = "وقت غير متوفر";
        if (task.created_at) {
            const dateObj = new Date(task.created_at);
            formattedDate = dateObj.toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }

        let statusText = 'Pending';
        let statusColor = '#f59e0b'; // أصفر

        if (task.status === 'completed' || task.status === true) {
            statusText = 'Completed';
            statusColor = '#22c55e'; // أخضر
        } else if (task.status === 'deleted') {
            statusText = 'Deleted';
            statusColor = '#ef4444'; // أحمر للمحذوف
        }

        li.innerHTML = `
            <div style="display: flex; justify-content: space-between; width: 100%; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                <span style="font-weight: 500; ${task.status === 'deleted' ? 'text-decoration: line-through; opacity: 0.7;' : ''}">${task.title}</span>
                <div style="display: flex; gap: 1.2rem; align-items: center;">
                    <span style="font-size: 0.85rem; color: #38bdf8; background: rgba(56, 189, 248, 0.1); padding: 0.2rem 0.5rem; border-radius: 4px;">
                        📅 ${formattedDate}
                    </span>
                    <span style="color: ${statusColor}; font-size: 0.9rem; font-weight: bold;">
                        ${statusText}
                    </span>
                </div>
            </div>
        `;
        listEl.appendChild(li);
    });
}

// جلب وتنسيق تاريخ المذكرات (المخصصة للمستخدم الحالي فقط)
async function loadNotesHistory() {
    if (!currentUser) return;

    const listEl = document.getElementById('notesHistoryList');
    if (!listEl) return;

    const { data, error } = await supabaseClient
        .from('notes')
        .select('*')
        .eq('user_id', currentUser.id) // <--- التكة الأمنية الأساسية
        .order('id', { ascending: false });

    if (error) {
        console.error("Error loading notes history:", error);
        listEl.innerHTML = `<p style="color: #ef4444; text-align: center;">خطأ في تحميل المذكرات: ${error.message}</p>`;
        return;
    }

    if (!data || data.length === 0) {
        listEl.innerHTML = `<p style="text-align: center; color: #94a3b8;">لا توجد مذكرات مسجلة بعد.</p>`;
        return;
    }

    listEl.innerHTML = '';
    data.forEach(note => {
        const li = document.createElement('li');
        li.className = 'task-item';

        let formattedDate = "وقت غير متوفر";
        if (note.created_at) {
            const dateObj = new Date(note.created_at);
            formattedDate = dateObj.toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }

        let statusText = 'Active';
        let statusColor = '#38bdf8'; // أزرق

        if (note.status === 'deleted') {
            statusText = 'Deleted';
            statusColor = '#ef4444'; // أحمر للمحذوف
        }

        li.innerHTML = `
            <div style="display: flex; justify-content: space-between; width: 100%; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                <span style="font-weight: 500; ${note.status === 'deleted' ? 'text-decoration: line-through; opacity: 0.7;' : ''}">${note.content || note.title}</span>
                <div style="display: flex; gap: 1.2rem; align-items: center;">
                    <span style="font-size: 0.85rem; color: #38bdf8; background: rgba(56, 189, 248, 0.1); padding: 0.2rem 0.5rem; border-radius: 4px;">
                        📅 ${formattedDate}
                    </span>
                    <span style="color: ${statusColor}; font-size: 0.9rem; font-weight: bold;">
                        ${statusText}
                    </span>
                </div>
            </div>
        `;
        listEl.appendChild(li);
    });
}