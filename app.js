// Множество для хранения ID раскрытых вопросов
let expandedQuestions = new Set();

// Слушатель для строки поиска
document.getElementById('searchInput').addEventListener('input', (e) => {
    render(e.target.value);
});

// Главная функция отрисовки
function render(searchQuery = '') {
    const container = document.getElementById('content');
    const noResults = document.getElementById('noResults');
    container.innerHTML = '';
    
    let query = searchQuery.trim().toLowerCase();
    let totalFound = 0;

    EXAM_DATA.forEach((subjectData) => {
        // Ищем совпадения в вопросе ИЛИ в ответе
        const filteredQuestions = subjectData.questions.filter(q => {
            return q.text.toLowerCase().includes(query) || q.answer.toLowerCase().includes(query);
        });

        if (filteredQuestions.length > 0) {
            totalFound += filteredQuestions.length;

            const section = document.createElement('section');
            section.className = 'subject-section';

            const title = document.createElement('h2');
            title.className = 'subject-title';
            title.textContent = subjectData.subject;
            section.appendChild(title);

            filteredQuestions.forEach(q => {
                const isExpanded = expandedQuestions.has(q.id);
                const card = document.createElement('div');
                card.className = 'question-card';
                
                // Формируем HTML карточки вопроса
                card.innerHTML = `
                    <div class="question-header" onclick="toggleQuestion('${q.id}')">
                        <div class="question-info">
                            <span class="question-num">Вопрос ${q.num}</span>
                            <h3 class="question-text">${highlightText(q.text, query)}</h3>
                        </div>
                        <button class="toggle-btn">${isExpanded ? 'Скрыть' : 'Раскрыть'}</button>
                    </div>
                    <div class="answer-block ${isExpanded ? 'expanded' : ''}">
                        <div class="answer-content">
                            ${highlightText(q.answer, query)}
                        </div>
                    </div>
                `;
                section.appendChild(card);
            });

            container.appendChild(section);
        }
    });

    // Показываем/скрываем заглушку "Ничего не найдено"
    if (totalFound === 0) {
        noResults.classList.remove('hidden');
    } else {
        noResults.classList.add('hidden');
    }
}

// Функция переключения видимости ответа
function toggleQuestion(id) {
    if (expandedQuestions.has(id)) {
        expandedQuestions.delete(id);
    } else {
        expandedQuestions.add(id);
    }
    // После изменения состояния перерисовываем с учетом текущего поиска
    const query = document.getElementById('searchInput').value;
    render(query);
}

// Функция для подсветки найденного текста желтым маркером
function highlightText(text, query) {
    if (!query) return text;
    // Экранируем спецсимволы в запросе
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
}

// Запускаем первичную отрисовку при загрузке
render();