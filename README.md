# Calendar of Habits

Приложение для отслеживания ежедневных привычек и ведения календаря задач. Проект позволяет фиксировать выполненные действия, анализировать прогресс и формировать полезные рутины.

## Стек технологий

*   Backend: Python (Flask)
*   Frontend: HTML/CSS/JavaScript
*   Хранение данных: JSON-файлы (entries.json, habits.json)

## Как запустить проект локально

1. Клонируйте репозиторий:
   ```
   git clone https://github.com/GiG890/caledar_of_habits.git
   cd calendar-of-habits
   ```

2. Настройте серверную часть:
   ```
   cd server
   python -m venv venv
   ```

   Активация виртуального окружения:

   Windows:
   ```
   venv\Scripts\activate
   ```

   Mac/Linux:
   ```
   source venv/bin/activate
   ```

   Установка зависимостей:
   ```
   pip install -r requirements.txt
   ```

3. Запустите сервер:
   ```
   python app.py
   ```

4. Откройте клиентскую часть (файл `index.html` из папки `client`) в браузере или запустите локальный сервер для фронтенда.
