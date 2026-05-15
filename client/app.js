        const API_URL = '';

        function showResult(data) {
            const resultDiv = document.getElementById('result');
            if (typeof data === 'object') {
                resultDiv.textContent = JSON.stringify(data, null, 2);
            } else {
                resultDiv.textContent = data;
            }
        }

        function clearResult() {
            document.getElementById('result').textContent = 'Нажми на кнопку, чтобы увидеть результат';
        }

        async function searchHabits() {
            const query = document.getElementById('searchInput').value.trim();
            if (!query) {
                loadAllHabits();
                return;
            }
            try {
                const response = await fetch(`/habits?search=${encodeURIComponent(query)}`);
                const data = await response.json();

                let html = '<div style="font-weight: bold; margin-bottom: 15px;">Результаты поиска:</div>';
                if (data.length === 0) {
                    html += '<div style="color: #999;">Ничего не найдено</div>';
                } else {
                    data.forEach(habit => {
                        html += `
                            <div class="habit-item">
                                <strong>${habit.id}. ${habit.name}</strong>
                                <span class="tag">${habit.start_date || '—'}</span>
                                <div style="margin-top: 5px; color: #666;">${habit.description || '—'}</div>
                                <div class="habit-actions">
                                    <button onclick="document.getElementById('habitId').value='${habit.id}'; getHabitById();">🔎</button>
                                    <button onclick="if(confirm('Удалить привычку №${habit.id}?')) deleteHabitById(${habit.id});" class="danger">🗑️</button>
                                </div>
                            </div>
                        `;
                    });
                }
                document.getElementById('result').innerHTML = html;
            } catch (error) {
                showResult({error: 'Ошибка: ' + error.message});
            }
        }

        async function loadAllHabits() {
            try {
                const response = await fetch('/habits');
                const data = await response.json();

                let html = '<div style="font-weight: bold; margin-bottom: 15px;">Все привычки:</div>';

                if (data.length === 0) {
                    html += '<div style="color: #999;">Пока нет привычек. Создай первую!</div>';
                } else {
                    data.forEach(habit => {
                        html += `
                            <div class="habit-item">
                                <strong>${habit.id}. ${habit.name}</strong>
                                <span class="tag">${habit.start_date || '—'}</span>
                                <div style="margin-top: 5px; color: #666;">${habit.description || '—'}</div>
                                <div class="habit-actions">
                                    <button onclick="document.getElementById('habitId').value='${habit.id}'; getHabitById();">🔎</button>
                                    <button onclick="if(confirm('Удалить привычку №${habit.id}?')) deleteHabitById(${habit.id});" class="danger">🗑️</button>
                                </div>
                            </div>
                        `;
                    });
                }

                document.getElementById('result').innerHTML = html;
                updateHabitSelect(data);

            } catch (error) {
                showResult({error: 'Ошибка: ' + error.message});
            }
        }

        async function getHabitById() {
            const id = document.getElementById('habitId').value;
            if (!id) {
                alert('Введи ID');
                return;
            }
            try {
                const response = await fetch(`/habits/${id}`);
                const data = await response.json();
                showResult(data);
            } catch (error) {
                showResult({error: 'Ошибка: ' + error.message});
            }
        }

        async function createHabit() {
            const name = document.getElementById('newName').value.trim();
            const description = document.getElementById('newDesc').value.trim();
            const startDate = document.getElementById('newDate').value;

            if (!name) {
                alert('Название обязательно');
                return;
            }

            try {
                const response = await fetch('/habits', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({name, description, start_date: startDate})
                });
                const data = await response.json();
                showResult(data);
                document.getElementById('newName').value = '';
                document.getElementById('newDesc').value = '';
                await loadAllHabits();
                await loadHabitTable();
            } catch (error) {
                showResult({error: 'Ошибка: ' + error.message});
            }
        }

        async function deleteHabit() {
            const id = document.getElementById('habitId').value;
            if (!id) {
                alert('Введи ID');
                return;
            }
            await deleteHabitById(id);
        }

        async function deleteHabitById(id) {
            try {
                const response = await fetch(`/habits/${id}`, {method: 'DELETE'});
                const data = await response.json();
                showResult(data);
                if (response.ok) {
                    
                    await loadAllHabits();
                    await loadHabitTable();
                }
            } catch (error) {
                showResult({error: 'Ошибка: ' + error.message});
            }
        }

        async function updateHabit() {
            const id = document.getElementById('habitId').value;
            if (!id) {
                alert('Введи ID');
                return;
            }

            const updates = {};
            const name = document.getElementById('updateName').value.trim();
            const desc = document.getElementById('updateDesc').value.trim();

            if (name) updates.name = name;
            if (desc) updates.description = desc;

            if (Object.keys(updates).length === 0) {
                alert('Заполни хотя бы одно поле для обновления');
                return;
            }

            try {
                const response = await fetch(`/habits/${id}`, {
                    method: 'PUT',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(updates)
                });
                const data = await response.json();
                showResult(data);
                document.getElementById('updateName').value = '';
                document.getElementById('updateDesc').value = '';
                await loadAllHabits();
                await loadHabitTable();
            } catch (error) {
                showResult({error: 'Ошибка: ' + error.message});
            }
        }

        function updateHabitSelect(habits) {
            const select = document.getElementById('statsHabitId');
            select.innerHTML = '<option value="">-- Выберите привычку --</option>';
            habits.forEach(habit => {
                select.innerHTML += `<option value="${habit.id}">${habit.name}</option>`;
            });
        }

        async function loadStats() {
            const habitId = document.getElementById('statsHabitId').value;
            const month = document.getElementById('statsMonth').value;

            if (!habitId || !month) {
                alert('Выберите привычку и месяц');
                return;
            }

            try {
                const response = await fetch(`/habits/${habitId}/stats?month=${month}`);
                const stats = await response.json();

                if (response.status === 404) {
                    document.getElementById('statsResult').innerHTML = `<div style="color: #B57A5A;">❌ ${stats.error}</div>`;
                    return;
                }

                let html = `
                    <div style="margin-bottom: 15px;">
                        <strong>${stats.habit_name}</strong> — ${stats.month}<br>
                        Выполнено: ${stats.completed_days} из ${stats.total_days} (${stats.completion_percentage}%)<br>
                        Текущая серия: ${stats.current_streak} дн. | Макс. серия: ${stats.max_streak} дн.
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px;">
                `;

                const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
                weekdays.forEach(day => {
                    html += `<div style="text-align: center; font-weight: bold; padding: 5px;">${day}</div>`;
                });

                const firstDayOfMonth = new Date(stats.month + '-01');
                let startWeekday = firstDayOfMonth.getDay();
                startWeekday = startWeekday === 0 ? 6 : startWeekday - 1;

                for (let i = 0; i < startWeekday; i++) {
                    html += `<div style="padding: 5px; background: #FFFAF0;"></div>`;
                }

                stats.days.forEach(day => {
                    const bgColor = day.completed ? '#A7C5A3' : '#FFF0E0';
                    const textColor = day.completed ? '#fff' : '#6B4E3D';
                    html += `
                        <div style="background: ${bgColor}; color: ${textColor}; text-align: center; padding: 8px; border-radius: 10px;">
                            ${day.date.split('-')[2]}
                        </div>
                    `;
                });

                html += `</div>`;
                document.getElementById('statsResult').innerHTML = html;

            } catch (error) {
                document.getElementById('statsResult').innerHTML = `<div style="color: #B57A5A;"> Ошибка загрузки статистики</div>`;
            }
        }

        async function loadHabitTable() {
            try {
                const habitsResp = await fetch('/habits');
                const habits = await habitsResp.json();
                
                if (habits.length === 0) {
                    document.getElementById('habitTableContainer').innerHTML = '<div class="result-area" style="text-align: center;">Сначала создайте привычки ➕</div>';
                    return;
                }
                
                const now = new Date();
                const year = now.getFullYear();
                const month = now.getMonth() + 1;
                const daysInMonth = new Date(year, month, 0).getDate();
                
                const days = [];
                for (let i = 1; i <= daysInMonth; i++) {
                    days.push(`${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`);
                }
                
                const entriesMap = {};
                
                for (const habit of habits) {
                    const statsResp = await fetch(`/habits/${habit.id}/stats?month=${year}-${String(month).padStart(2, '0')}`);
                    const stats = await statsResp.json();
                    if (stats.days) {
                        stats.days.forEach(day => {
                            entriesMap[`${habit.id}_${day.date}`] = day.completed;
                        });
                    }
                }
                
                let html = '<table style="width: 100%; border-collapse: collapse;">';
                
                html += '<thead><tr>';
                html += '<th style="padding: 10px; border: 1px solid #FFDEAD; background: #F5DEB3;">Привычка</th>';
                for (let i = 1; i <= daysInMonth; i++) {
                    html += `<th style="padding: 10px; border: 1px solid #FFDEAD; background: #F5DEB3;">${i}</th>`;
                }
                html += '</tr></thead><tbody>';
                
                for (const habit of habits) {
                    html += `<tr>`;
                    html += `<td style="padding: 10px; border: 1px solid #FFDEAD; background: #FFF8F0; font-weight: bold;">${habit.name}</td>`;
                    
                    for (const date of days) {
                        const isCompleted = entriesMap[`${habit.id}_${date}`] || false;
                        const statusIcon = isCompleted ? '✅' : '◻️';
                        
                        html += `
                            <td style="padding: 8px; border: 1px solid #FFDEAD; text-align: center; cursor: pointer;" 
                                onclick="toggleHabitStatus(${habit.id}, '${date}', ${isCompleted})">
                                ${statusIcon}
                            </td>
                        `;
                    }
                    html += '</tr>';
                }
                
                html += '</tbody></table>';
                document.getElementById('habitTableContainer').innerHTML = html;
                
            } catch (error) {
                document.getElementById('habitTableContainer').innerHTML = `<div class="result-area" style="color: #B57A5A;"> Ошибка загрузки: ${error.message}</div>`;
            }
        }

        async function toggleHabitStatus(habitId, date, currentStatus) {
            try {
                if (!currentStatus) {
                    const response = await fetch(`/habits/${habitId}/entries`, {
                        method: 'POST',
                        headers: {'Content-Type': 'application/json'},
                        body: JSON.stringify({date: date})
                    });
                    if (response.ok) {
                        loadHabitTable();
                    } else {
                        alert('Не удалось отметить привычку');
                    }
                } else {
                    const response = await fetch(`/habits/${habitId}/entries?date=${date}`, {
                        method: 'DELETE'
                    });
                    if (response.ok) {
                        loadHabitTable();
                    } else {
                        alert('Не удалось снять отметку');
                    }
                }
            } catch (error) {
                alert('Ошибка: ' + error.message);
            }
        }

        window.onload = function() {
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            document.getElementById('newDate').value = `${year}-${month}-${day}`;
            loadAllHabits();
            loadHabitTable();
        };
