from flask import Flask, jsonify, request, send_from_directory
from habits import HabitStorage
from entries import add_entry, delete_entry, get_entries_by_habit
from datetime import datetime
import calendar
import os

app = Flask(__name__)
app.config['JSON_AS_ASCII'] = False

storage = HabitStorage()

@app.route('/habits', methods=['GET'])
def get_habits():
    search = request.args.get('search', '')
    habits_list = storage.get_all()
    if search:
        filtered = [h for h in habits_list if search.lower() in h.get('name', '').lower()]
        return jsonify(filtered)
    return jsonify(habits_list)

@app.route('/habits/<int:id>', methods=['GET'])
def get_habit(id):
    habit = storage.get_by_id(id)
    if habit:
        return jsonify(habit)
    return jsonify({"error": "Привычка не найдена"}), 404

@app.route('/habits', methods=['POST'])
def create_habit():
    data = request.get_json()
    new_habit = storage.add(data)
    return jsonify(new_habit), 201

@app.route('/habits/<int:id>', methods=['DELETE'])
def delete_habit(id):
    if storage.delete(id):
        return jsonify({"message": "Привычка удалена"}), 200
    return jsonify({"error": "Привычка не найдена"}), 404

@app.route('/habits/<int:id>', methods=['PUT'])
def update_habit(id):
    data = request.get_json()
    updated = storage.update(id, data)
    if updated:
        return jsonify(updated), 200
    return jsonify({"error": "Привычка не найдена"}), 404

@app.route('/habits/<int:id>/entries', methods=['POST'])
def mark_habit(id):
    data = request.get_json()
    date = data.get('date')
    if not date:
        return jsonify({"error": "Не указана дата"}), 400
    habit = storage.get_by_id(id)
    if not habit:
        return jsonify({"error": "Привычка не найдена"}), 404
    add_entry(id, date)
    return jsonify({"message": f"Привычка '{habit['name']}' отмечена за {date}"}), 201

@app.route('/habits/<int:id>/entries', methods=['DELETE'])
def unmark_habit(id):
    date = request.args.get('date')
    if not date:
        return jsonify({"error": "Не указана дата"}), 400
    habit = storage.get_by_id(id)
    if not habit:
        return jsonify({"error": "Привычка не найдена"}), 404
    delete_entry(id, date)
    return jsonify({"message": f"Отметка за {date} удалена"}), 200

@app.route('/habits/<int:id>/stats', methods=['GET'])
def habit_stats(id):
    habit = storage.get_by_id(id)
    if not habit:
        return jsonify({"error": "Привычка не найдена"}), 404
    month_str = request.args.get('month')
    if not month_str:
        return jsonify({"error": "Укажите месяц в формате ГГГГ-ММ"}), 400
    try:
        year, month = map(int, month_str.split('-'))
    except:
        return jsonify({"error": "Неверный формат месяца"}), 400
    num_days = calendar.monthrange(year, month)[1]
    days_in_month = [f"{year}-{month:02d}-{day:02d}" for day in range(1, num_days + 1)]
    entries = get_entries_by_habit(id)
    completed_dates = {e['date'] for e in entries}
    completed_days = 0
    streak = 0
    max_streak = 0
    days_data = []
    today = datetime.now().date()
    for date_str in days_in_month:
        is_completed = date_str in completed_dates
        if is_completed:
            completed_days += 1
        days_data.append({"date": date_str, "completed": is_completed})
        date_obj = datetime.strptime(date_str, "%Y-%m-%d").date()
        if date_obj <= today:
            if is_completed:
                streak += 1
                max_streak = max(max_streak, streak)
            else:
                streak = 0
    percentage = (completed_days / num_days) * 100 if num_days > 0 else 0
    result = {
        "habit_id": id,
        "habit_name": habit['name'],
        "month": month_str,
        "total_days": num_days,
        "completed_days": completed_days,
        "completion_percentage": round(percentage, 1),
        "current_streak": streak,
        "max_streak": max_streak,
        "days": days_data
    }
    return jsonify(result)

@app.route('/')
def index():
    return send_from_directory('../client', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('../client', path)

if __name__ == '__main__':
    app.run(debug=True)